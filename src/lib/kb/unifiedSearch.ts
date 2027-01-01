/**
 * Unified Multi-Tier Legal Knowledge Base (KB) + Library & Primary-Authority (LB)
 * Research Engine.
 *
 * Searches ALL 6 local knowledge sources in <10 ms:
 *   1. Tier 1: 44 Curated Legal Playbooks + 11 Progressive Legal Skills
 *   2. Tier 2: 64 Federal Rules & Statutory Anchors (FRCP, FRE, FRAP, U.S.C., Constitution, UCC)
 *   3. Tier 3: 46 Personal & Business Contract Templates + 12 Commercial Clause Playbooks
 *   4. Tier 4: 54 Legal Glossary & Indigo Book Citation Rules
 *   5. Tier 5: 51 U.S. State & D.C. Statutory Directories
 *   6. Active Project Discovery Vault (Bates-numbered PDFs, .docx, .eml, Audio Transcripts)
 *
 * Plus live public-domain Primary Authority search via CourtListener REST API v4
 * (Published Case Law Opinions + Federal RECAP Dockets) and official .gov deep-links.
 */

import type { ChatSession } from '../types/ai';
import type { ProjectDocument, StateLawProfile } from '../types/legal';
import { searchCourtListenerRecapDockets, type RecapDocketHit } from '../utils/recapSearch';
import { loadFederalRulesDataset, searchFederalRulesInMemory } from './federalRules';
import { loadLegalGlossaryDataset, searchLegalGlossaryInMemory } from './legalGlossary';
import { searchLegalKB } from './search';
import { LEGAL_SKILLS } from './skills';
import {
  buildDuckDuckGoStateSearchUrl,
  loadStateLawDataset,
  searchStateLawInMemory
} from './stateLaw';
import {
  loadTemplatesClausesDataset,
  searchTemplatesAndClausesInMemory
} from './templatesAndClauses';
import { searchProjectVaultDocuments } from './vaultSearch';

export type UnifiedSourceKind =
  | 'playbook'
  | 'state_law'
  | 'federal_rule'
  | 'template'
  | 'clause'
  | 'glossary'
  | 'skill'
  | 'vault_doc'
  | 'chat_message'
  | 'case_law'
  | 'recap_docket';

export interface UnifiedSearchHit {
  id: string;
  kind: UnifiedSourceKind;
  badgeLabel: string;
  title: string;
  subtitle?: string;
  snippet: string;
  score: number;
  citationToken?: string;
  externalUrl?: string;
  /** Target navigation metadata */
  navTarget?: {
    playbookId?: string;
    stateCode?: string;
    ruleId?: string;
    templateId?: string;
    glossaryId?: string;
    docId?: string;
    pageNumber?: number;
    sessionId?: string;
    messageId?: string;
  };
}

export interface LiveCaseOpinionHit {
  id: string;
  caseName: string;
  citation: string;
  court: string;
  dateFiled?: string;
  snippet: string;
  url: string;
}

export interface OfficialResearchLink {
  label: string;
  source: string;
  url: string;
}

export interface UnifiedLegalSearchResult {
  query: string;
  durationMs: number;
  totalLocalHits: number;
  countsByKind: Partial<Record<UnifiedSourceKind, number>>;
  hits: UnifiedSearchHit[];
  officialLinks: OfficialResearchLink[];
}

/**
 * Strips simple boolean exclusions (`-term`) and extracts exact quoted phrases (`"..."`)
 * for cleaner legal search queries.
 */
export function parseLegalSearchQuery(rawQuery: string): {
  cleanQuery: string;
  exactPhrases: string[];
  excludedTerms: string[];
  stateFilterFromQuery?: string;
} {
  let working = rawQuery.trim();
  let stateFilterFromQuery: string | undefined;

  const stMatch = working.match(/\bstate:([a-z]{2})\b/i);
  if (stMatch) {
    stateFilterFromQuery = stMatch[1].toUpperCase();
    working = working.replace(stMatch[0], ' ');
  }

  const exactPhrases: string[] = [];
  working = working.replace(/"([^"]{2,80})"/g, (_, phrase: string) => {
    exactPhrases.push(phrase.trim().toLowerCase());
    return ` ${phrase} `;
  });

  const excludedTerms: string[] = [];
  working = working.replace(/(?:^|\s)-([a-z0-9]{2,32})\b/gi, (_, term: string) => {
    excludedTerms.push(term.toLowerCase());
    return ' ';
  });

  return {
    cleanQuery: working.replace(/\s+/g, ' ').trim(),
    exactPhrases,
    excludedTerms,
    stateFilterFromQuery
  };
}

/**
 * Builds 1-click official primary-authority search links (Cornell LII, Google Scholar,
 * GovInfo U.S.C., CourtListener, and optional State `.gov` portal).
 */
export function buildOfficialResearchLinks(
  query: string,
  stateProfile?: StateLawProfile | null
): OfficialResearchLink[] {
  const q = query.trim();
  if (!q) return [];
  const enc = encodeURIComponent(q);
  const links: OfficialResearchLink[] = [
    {
      label: `CourtListener Case Law: "${q}"`,
      source: 'Free Law Project',
      url: `https://www.courtlistener.com/?q=${enc}&type=o`
    },
    {
      label: `Google Scholar Case Law`,
      source: 'Google Scholar',
      url: `https://scholar.google.com/scholar?hl=en&as_sdt=2006&q=${enc}`
    },
    {
      label: `Cornell LII (U.S. Code / CFR / Rules)`,
      source: 'Cornell LII',
      url: `https://www.law.cornell.edu/search/site/${enc}`
    },
    {
      label: `GovInfo Official Federal Statutes`,
      source: 'U.S. GPO (.gov)',
      url: `https://www.govinfo.gov/app/search/%7B%22query%22%3A%22${enc}%22%7D`
    }
  ];

  if (stateProfile) {
    links.unshift({
      label: `${stateProfile.stateName} Official .gov Statutes & Courts`,
      source: `${stateProfile.stateCode} .gov`,
      url: buildDuckDuckGoStateSearchUrl(stateProfile, q)
    });
  }

  return links;
}

/**
 * Instant client-side omnisearch across ALL 5 Legal KB Tiers + Active Project Vault.
 */
export async function searchAllLocalLegalSources(params: {
  query: string;
  stateCode?: string;
  kinds?: UnifiedSourceKind[];
  vaultDocuments?: ProjectDocument[];
  chatSessions?: ChatSession[];
  limitPerKind?: number;
}): Promise<UnifiedLegalSearchResult> {
  const started = performance.now();
  const parsed = parseLegalSearchQuery(params.query);
  const q = parsed.cleanQuery;
  const effectiveStateCode = (params.stateCode || parsed.stateFilterFromQuery || '').toUpperCase();
  const allowed = params.kinds?.length ? new Set<UnifiedSourceKind>(params.kinds) : null;
  const perKind = params.limitPerKind ?? 6;

  const [rulesDs, tplDs, glossDs, statesDs] = await Promise.all([
    loadFederalRulesDataset().catch(() => null),
    loadTemplatesClausesDataset().catch(() => null),
    loadLegalGlossaryDataset().catch(() => null),
    loadStateLawDataset().catch(() => null)
  ]);

  const activeStateProfile =
    effectiveStateCode && statesDs
      ? statesDs.states.find((s) => s.stateCode === effectiveStateCode) ?? null
      : null;

  if (!q) {
    return {
      query: '',
      durationMs: Math.round(performance.now() - started),
      totalLocalHits: 0,
      countsByKind: {},
      hits: [],
      officialLinks: []
    };
  }

  const hits: UnifiedSearchHit[] = [];

  // 1. Tier 1 Playbooks
  if (!allowed || allowed.has('playbook')) {
    const pbHits = searchLegalKB(q, { limit: perKind });
    for (const m of pbHits) {
      hits.push({
        id: `pb:${m.playbook.id}`,
        kind: 'playbook',
        badgeLabel: 'Tier 1 · Playbook',
        title: m.playbook.title,
        subtitle: `${m.playbook.category.replace(/_/g, ' ')} · ${m.playbook.riskRange}`,
        snippet: m.playbook.summary,
        score: m.score + 4,
        citationToken: `[[kb:${m.playbook.id}]]`,
        navTarget: { playbookId: m.playbook.id }
      });
    }
  }

  // 2. Tier 5 State Law (50 States + D.C.)
  if ((!allowed || allowed.has('state_law')) && statesDs) {
    const stateQuery = effectiveStateCode ? `${effectiveStateCode} ${q}` : q;
    const stHits = searchStateLawInMemory(statesDs, stateQuery, perKind);
    for (const st of stHits) {
      if (effectiveStateCode && st.stateCode !== effectiveStateCode) continue;
      hits.push({
        id: `state:${st.stateCode}`,
        kind: 'state_law',
        badgeLabel: `State Law · ${st.stateCode}`,
        title: `${st.stateName} (${st.federalCircuit})`,
        subtitle: `Contract SOL: ${st.statutesOfLimitations.writtenContract} · Fault: ${st.civilProcedure.comparativeFaultRule} · Non-Compete: ${st.contractsAndEmployment.nonCompeteStatus}`,
        snippet: `${st.contractsAndEmployment.nonCompeteSummary} | ${st.realEstateAndLandlordTenant.securityDepositCap}`,
        score: effectiveStateCode === st.stateCode ? 28 : 16,
        citationToken: `[[state:${st.stateCode.toLowerCase()}]]`,
        externalUrl: st.officialResources[0]?.url,
        navTarget: { stateCode: st.stateCode }
      });
    }
  }

  // 3. Tier 2 Federal Rules & Statutes
  if ((!allowed || allowed.has('federal_rule')) && rulesDs) {
    const rHits = searchFederalRulesInMemory(rulesDs, q, { limit: perKind });
    for (const r of rHits) {
      hits.push({
        id: `rule:${r.id}`,
        kind: 'federal_rule',
        badgeLabel: `Federal Rule · ${r.ruleSet}`,
        title: `${r.ruleNumber} — ${r.title}`,
        subtitle: r.deadlineTriggers?.length ? `Deadlines: ${r.deadlineTriggers.join(' · ')}` : r.ruleSet,
        snippet: r.summary,
        score: 20,
        citationToken: `[[rule:${r.id}]]`,
        externalUrl: r.officialUrl,
        navTarget: { ruleId: r.id }
      });
    }
  }

  // 4. Tier 3 Contract Templates & Clause Playbooks
  if ((!allowed || allowed.has('template') || allowed.has('clause')) && tplDs) {
    const tcHits = searchTemplatesAndClausesInMemory(tplDs, q, { kind: 'all', limit: perKind + 2 });
    for (const item of tcHits) {
      if (item.kind === 'template' && (!allowed || allowed.has('template'))) {
        hits.push({
          id: `tpl:${item.id}`,
          kind: 'template',
          badgeLabel: item.audience === 'personal' ? 'Template · Personal' : 'Template · Business',
          title: item.title,
          subtitle: `${item.variables.length} template fields · 51-State Ready`,
          snippet: item.summary,
          score: 15,
          citationToken: `[[tpl:${item.id}]]`,
          navTarget: { templateId: item.id }
        });
      } else if (item.kind === 'clause' && (!allowed || allowed.has('clause'))) {
        hits.push({
          id: `clause:${item.id}`,
          kind: 'clause',
          badgeLabel: 'Clause Playbook',
          title: item.title,
          subtitle: item.pillar.replace(/_/g, ' '),
          snippet: `${item.summary} Risk signals: ${item.riskSignals.slice(0, 2).join('; ')}`,
          score: 14,
          citationToken: `[[clause:${item.id}]]`,
          navTarget: { templateId: item.id }
        });
      }
    }
  }

  // 5. Tier 4 Glossary & Indigo Book
  if ((!allowed || allowed.has('glossary')) && glossDs) {
    const gHits = searchLegalGlossaryInMemory(glossDs, q, perKind);
    for (const g of gHits) {
      hits.push({
        id: `gloss:${g.id}`,
        kind: 'glossary',
        badgeLabel: `Glossary · ${g.category}`,
        title: g.term,
        subtitle: g.exampleOrFormat || undefined,
        snippet: g.definition,
        score: 13,
        externalUrl: g.sourceUrl,
        navTarget: { glossaryId: g.id }
      });
    }
  }

  // 6. Legal Skills (11)
  if (!allowed || allowed.has('skill')) {
    const qLow = q.toLowerCase();
    for (const sk of LEGAL_SKILLS) {
      const hay = `${sk.id} ${sk.title} ${sk.summary} ${sk.whenToLoad}`.toLowerCase();
      if (hay.includes(qLow) || qLow.split(/\s+/).filter((t) => t.length >= 3).some((t) => hay.includes(t))) {
        hits.push({
          id: `skill:${sk.id}`,
          kind: 'skill',
          badgeLabel: `Skill · ${sk.phase.toUpperCase()}`,
          title: sk.title,
          subtitle: sk.standardRef,
          snippet: sk.summary,
          score: 11
        });
      }
    }
  }

  // 7. Active Project Discovery Vault Exhibits
  if ((!allowed || allowed.has('vault_doc')) && params.vaultDocuments && params.vaultDocuments.length > 0) {
    const vHits = searchProjectVaultDocuments(params.vaultDocuments, q, { limit: perKind });
    for (const v of vHits) {
      hits.push({
        id: `doc:${v.docId}:p${v.pageNumber}`,
        kind: 'vault_doc',
        badgeLabel: `Vault Exhibit · ${v.batesNumber}`,
        title: `${v.docName} (Page ${v.pageNumber})`,
        subtitle: `Bates ${v.batesNumber}`,
        snippet: v.excerpt,
        score: 24 + v.score,
        citationToken: v.citationToken,
        navTarget: { docId: v.docId, pageNumber: v.pageNumber }
      });
    }
  }

  // 8. Active Project Chat Threads & Messages
  if ((!allowed || allowed.has('chat_message')) && params.chatSessions && params.chatSessions.length > 0) {
    const qLow = q.toLowerCase();
    const terms = qLow.split(/\s+/).filter((t) => t.length >= 2);
    const chatMatches: UnifiedSearchHit[] = [];

    for (const sess of params.chatSessions) {
      const titleLow = sess.title.toLowerCase();
      for (const msg of sess.messages) {
        if (msg.role !== 'user' && msg.role !== 'assistant') continue;
        const body = msg.content || '';
        const bodyLow = body.toLowerCase();
        const combined = `${titleLow} ${bodyLow}`;

        const exactMatch = bodyLow.includes(qLow) || titleLow.includes(qLow);
        const matchedTerms = terms.filter((t) => combined.includes(t));
        if (!exactMatch && matchedTerms.length === 0) continue;

        let score = matchedTerms.length * 6;
        if (exactMatch) score += 22;
        if (titleLow.includes(qLow)) score += 10;

        // Build centered snippet around first matching term or exact query
        const needle = exactMatch && bodyLow.includes(qLow) ? qLow : (matchedTerms[0] ?? qLow);
        const pos = bodyLow.indexOf(needle);
        let snippet = body.replace(/\s+/g, ' ').trim();
        if (pos >= 0 && snippet.length > 260) {
          const start = Math.max(0, pos - 90);
          const end = Math.min(body.length, pos + 190);
          snippet = `${start > 0 ? '…' : ''}${body.slice(start, end).replace(/\s+/g, ' ').trim()}${end < body.length ? '…' : ''}`;
        }

        const roleLabel = msg.role === 'user' ? 'You' : 'AI';
        const dateLabel = msg.createdAt ? msg.createdAt.slice(0, 10) : '';
        chatMatches.push({
          id: `chat:${sess.id}:${msg.id}`,
          kind: 'chat_message',
          badgeLabel: `Project Chat · ${roleLabel}`,
          title: sess.title,
          subtitle: `${roleLabel} message${dateLabel ? ` · ${dateLabel}` : ''}`,
          snippet,
          score: 20 + score,
          navTarget: { sessionId: sess.id, messageId: msg.id }
        });
      }
    }

    chatMatches.sort((a, b) => b.score - a.score);
    hits.push(...chatMatches.slice(0, perKind * 2));
  }

  // Apply boolean exclusions & exact phrase boosts
  const filtered = hits
    .filter((h) => {
      const full = `${h.title} ${h.subtitle || ''} ${h.snippet}`.toLowerCase();
      if (parsed.excludedTerms.some((ex) => full.includes(ex))) return false;
      return true;
    })
    .map((h) => {
      const full = `${h.title} ${h.subtitle || ''} ${h.snippet}`.toLowerCase();
      let boost = 0;
      for (const ph of parsed.exactPhrases) {
        if (full.includes(ph)) boost += 14;
      }
      if (h.title.toLowerCase().includes(q.toLowerCase())) boost += 10;
      return { ...h, score: h.score + boost };
    })
    .sort((a, b) => b.score - a.score);

  const countsByKind: Partial<Record<UnifiedSourceKind, number>> = {};
  for (const h of filtered) {
    countsByKind[h.kind] = (countsByKind[h.kind] ?? 0) + 1;
  }

  return {
    query: params.query.trim(),
    durationMs: Math.max(1, Math.round(performance.now() - started)),
    totalLocalHits: filtered.length,
    countsByKind,
    hits: filtered.slice(0, 40),
    officialLinks: buildOfficialResearchLinks(q, activeStateProfile)
  };
}

/**
 * Live Public-Domain Case Law Search via CourtListener REST API v4 (`type=o`).
 * Zero API key required; returns published federal & state judicial opinions.
 */
export async function searchCourtListenerOpinions(params: {
  query: string;
  court?: string;
  limit?: number;
  apiToken?: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<LiveCaseOpinionHit[]> {
  const q = params.query.trim();
  if (!q) return [];
  const fetchFn = params.fetchImpl ?? fetch;
  const sp = new URLSearchParams({ q, type: 'o' });
  if (params.court?.trim()) sp.set('court', params.court.trim().toLowerCase());

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (params.apiToken?.trim()) {
    headers.Authorization = `Token ${params.apiToken.trim()}`;
  }
  const res = await fetchFn(`https://www.courtlistener.com/api/rest/v4/search/?${sp.toString()}`, {
    method: 'GET',
    headers,
    signal: params.signal
  });
  if (!res.ok) {
    throw new Error(`CourtListener Case Law API returned HTTP ${res.status}.`);
  }
  const json = (await res.json()) as {
    results?: Array<{
      cluster_id?: number | string;
      caseName?: string;
      citation?: string[];
      court?: string;
      dateFiled?: string;
      snippet?: string;
      absolute_url?: string;
    }>;
  };
  const limit = Math.max(1, Math.min(15, params.limit ?? 8));
  return (json.results ?? []).slice(0, limit).map((r, idx) => {
    const cleanSnippet = String(r.snippet || '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const rel = r.absolute_url || '';
    const url = rel
      ? rel.startsWith('http')
        ? rel
        : `https://www.courtlistener.com${rel}`
      : `https://www.courtlistener.com/?q=${encodeURIComponent(r.caseName || q)}&type=o`;
    return {
      id: String(r.cluster_id ?? `cl-${idx}`),
      caseName: r.caseName || 'Published Opinion',
      citation: (r.citation && r.citation[0]) || 'CourtListener Opinion',
      court: r.court || 'U.S. Court',
      dateFiled: r.dateFiled,
      snippet: cleanSnippet || 'View full judicial opinion text and subsequent history on CourtListener.',
      url
    };
  });
}

export { searchCourtListenerRecapDockets, type RecapDocketHit };
