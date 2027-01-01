/**
 * Live + Offline Primary-Authority Citation Verifier.
 * Combines DocketKit's local 5-Tier KB + out-of-range Federal Rules sanity guard
 * with optional live CourtListener Public REST API v4 case-law lookup so users can
 * verify cited cases & statutes in any draft or AI reply with 1 click.
 */

import { getCachedFederalRules } from '../kb/federalRules';
import { getCachedStateLawDataset } from '../kb/stateLaw';
import { LEGAL_PLAYBOOKS } from '../kb';
import { auditLegalCitations } from './citationAudit';

export interface VerifiedCitationItem {
  citation: string;
  kind: 'case' | 'statute' | 'rule';
  status:
    | 'verified_courtlistener'
    | 'grounded_kb'
    | 'grounded_vault'
    | 'invalid_rule_range'
    | 'unverified';
  court?: string;
  dateFiled?: string;
  url?: string;
  detail: string;
}

export interface CitationVerificationSummary {
  totalChecked: number;
  verifiedCount: number;
  invalidCount: number;
  unverifiedCount: number;
  items: VerifiedCitationItem[];
}

function checkFederalRuleRange(citation: string): string | null {
  const frcp = citation.match(/\b(?:FRCP|Fed\.?\s*R\.?\s*Civ\.?\s*P\.?)\s*(?:Rule\s*)?(\d+)/i);
  if (frcp && Number(frcp[1]) > 86) {
    return `INVALID RULE: Federal Rules of Civil Procedure span Rules 1–86 only (Rule ${frcp[1]} does not exist).`;
  }
  const fre = citation.match(/\b(?:FRE|Fed\.?\s*R\.?\s*Evid\.?)\s*(?:Rule\s*)?(\d+)/i);
  if (fre && (Number(fre[1]) < 101 || Number(fre[1]) > 1103)) {
    return `INVALID RULE: Federal Rules of Evidence span Rules 101–1103 only (Rule ${fre[1]} does not exist).`;
  }
  const frap = citation.match(/\b(?:FRAP|Fed\.?\s*R\.?\s*App\.?\s*P\.?)\s*(?:Rule\s*)?(\d+)/i);
  if (frap && Number(frap[1]) > 48) {
    return `INVALID RULE: Federal Rules of Appellate Procedure span Rules 1–48 only (Rule ${frap[1]} does not exist).`;
  }
  return null;
}

function buildLocalKbCorpus(): string {
  const parts: string[] = [];
  for (const pb of LEGAL_PLAYBOOKS) {
    parts.push(pb.title, ...pb.keyAuthorities, ...pb.references);
  }
  const rules = getCachedFederalRules();
  if (rules) {
    for (const r of rules.rules) {
      parts.push(r.ruleNumber, r.title, ...r.aliases, ...r.keyProvisions);
    }
  }
  const states = getCachedStateLawDataset();
  if (states) {
    for (const st of states.states) {
      parts.push(
        st.stateName,
        ...st.statutesOfLimitations.citations,
        st.contractsAndEmployment.nonCompeteSummary,
        st.civilProcedure.antiSlappSummary
      );
    }
  }
  return parts.join('\n');
}

async function queryCourtListenerCase(
  citation: string,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
  apiToken?: string
): Promise<{ matched: boolean; court?: string; dateFiled?: string; url?: string; caseName?: string } | null> {
  try {
    const url = `https://www.courtlistener.com/api/rest/v4/search/?q=${encodeURIComponent(citation)}&type=o`;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (apiToken?.trim()) {
      headers.Authorization = `Token ${apiToken.trim()}`;
    }
    const res = await fetchImpl(url, {
      method: 'GET',
      headers,
      signal
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      results?: Array<{
        caseName?: string;
        court?: string;
        dateFiled?: string;
        absolute_url?: string;
        citation?: string[];
      }>;
    };
    const top = json.results?.[0];
    if (!top) return { matched: false };

    const normCite = citation.toLowerCase().replace(/[^a-z0-9]/g, '');
    const hitText = `${top.caseName || ''} ${(top.citation || []).join(' ')}`.toLowerCase().replace(/[^a-z0-9]/g, '');
    const caseTitlePrefix = citation.split(',')[0].toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);
    const matched =
      (caseTitlePrefix.length >= 6 && hitText.includes(caseTitlePrefix)) ||
      (normCite.length >= 8 && hitText.includes(normCite.slice(0, 14)));

    if (!matched) return { matched: false };
    return {
      matched: true,
      caseName: top.caseName,
      court: top.court,
      dateFiled: top.dateFiled,
      url: top.absolute_url
        ? top.absolute_url.startsWith('http')
          ? top.absolute_url
          : `https://www.courtlistener.com${top.absolute_url}`
        : undefined
    };
  } catch {
    return null;
  }
}

export async function verifyCitationsInText(
  text: string,
  options?: {
    vaultText?: string;
    liveCourtListener?: boolean;
    courtListenerToken?: string;
    fetchImpl?: typeof fetch;
    signal?: AbortSignal;
  }
): Promise<CitationVerificationSummary> {
  const kbCorpus = buildLocalKbCorpus();
  const baseAudit = auditLegalCitations(text, {
    kbText: kbCorpus,
    vaultText: options?.vaultText ?? '',
    mcpText: ''
  });

  const items: VerifiedCitationItem[] = [];
  let liveLookups = 0;

  for (const f of baseAudit) {
    // 1. Out-of-range rule check first
    if (f.kind === 'rule') {
      const rangeErr = checkFederalRuleRange(f.citation);
      if (rangeErr) {
        items.push({
          citation: f.citation,
          kind: f.kind,
          status: 'invalid_rule_range',
          detail: rangeErr
        });
        continue;
      }
    }

    if (f.status === 'grounded_kb') {
      items.push({
        citation: f.citation,
        kind: f.kind,
        status: 'grounded_kb',
        detail: 'Matched in DocketKit 5-Tier Legal KB (still Shepardize/verify current amendments).'
      });
      continue;
    }

    if (f.status === 'grounded_vault') {
      items.push({
        citation: f.citation,
        kind: f.kind,
        status: 'grounded_vault',
        detail: 'Grounded directly in an uploaded Project Discovery Vault exhibit.'
      });
      continue;
    }

    // 2. Optional live CourtListener lookup for unverified cases (capped at 6 per click)
    if (options?.liveCourtListener && f.kind === 'case' && liveLookups < 6) {
      liveLookups++;
      const cl = await queryCourtListenerCase(
        f.citation,
        options.fetchImpl ?? fetch,
        options.signal,
        options.courtListenerToken
      );
      if (cl?.matched) {
        items.push({
          citation: f.citation,
          kind: f.kind,
          status: 'verified_courtlistener',
          court: cl.court,
          dateFiled: cl.dateFiled,
          url: cl.url,
          detail: `Verified on CourtListener (${cl.caseName || f.citation}${cl.dateFiled ? `, ${cl.dateFiled}` : ''}). Still check subsequent negative treatment.`
        });
        continue;
      }
    }

    items.push({
      citation: f.citation,
      kind: f.kind,
      status: 'unverified',
      detail:
        f.kind === 'case'
          ? 'Not found in local KB or CourtListener — independently Shepardize/KeyCite before relying or filing.'
          : 'Not matched in local KB — verify current codified text on official .gov portal.'
    });
  }

  return {
    totalChecked: items.length,
    verifiedCount: items.filter(
      (i) =>
        i.status === 'verified_courtlistener' ||
        i.status === 'grounded_kb' ||
        i.status === 'grounded_vault'
    ).length,
    invalidCount: items.filter((i) => i.status === 'invalid_rule_range').length,
    unverifiedCount: items.filter((i) => i.status === 'unverified').length,
    items
  };
}
