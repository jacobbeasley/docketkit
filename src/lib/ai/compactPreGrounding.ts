import { getPlaybookById } from '../kb';
import { getCachedFederalRules, searchFederalRulesInMemory } from '../kb/federalRules';
import { stripNegatedClauses } from '../kb/riskFlags/negation';
import { searchLegalKB } from '../kb/search';
import { getCachedStateLawDataset } from '../kb/stateLaw';
import { getCachedTemplatesClauses, searchTemplatesAndClausesInMemory } from '../kb/templatesAndClauses';
import { searchProjectVaultDocuments } from '../kb/vaultSearch';
import type {
  LegalPlaybook,
  LegalProject,
  LegalRiskAlert,
  ProjectDocument,
  StateLawProfile
} from '../types/legal';

export interface CompactLegalPreGroundingResult {
  block: string;
  matchedPlaybookIds: string[];
  matchedRuleIds: string[];
  matchedStateCodes: string[];
  matchedClauseIds: string[];
  matchedDocIds: string[];
}

function detectMentionedStates(
  text: string,
  project: LegalProject | null,
  includeProject: boolean
): StateLawProfile[] {
  const ds = getCachedStateLawDataset();
  if (!ds) return [];
  const hits: StateLawProfile[] = [];
  const seen = new Set<string>();

  if (includeProject && project?.jurisdictionStateCode) {
    const pSt = ds.states.find(
      (s) => s.stateCode.toUpperCase() === project.jurisdictionStateCode?.toUpperCase()
    );
    if (pSt) {
      seen.add(pSt.stateCode);
      hits.push(pSt);
    }
  }

  const low = text.toLowerCase();
  for (const st of ds.states) {
    if (hits.length >= 2) break;
    if (seen.has(st.stateCode)) continue;
    const nameRx = new RegExp(`\\b${st.stateName.toLowerCase().replace(/\./g, '\\.')}\\b`, 'i');
    if (nameRx.test(low)) {
      seen.add(st.stateCode);
      hits.push(st);
    }
  }

  return hits;
}

/**
 * Deterministic (<5 ms) code-first legal pre-grounding for compact/local models
 * (WebLLM Qwen3.5-4B & Chrome Built-in AI). Injects active matter summary,
 * matched 50-state profile, top Tier 1 legal playbook, matched federal rules,
 * contract clause cues, and top Project Vault excerpts.
 */
export function buildCompactLegalPreGroundingBlock(options: {
  combinedText: string;
  includeProject: boolean;
  project: LegalProject | null;
  vaultDocuments?: ProjectDocument[];
  preScreenAlerts: LegalRiskAlert[];
}): CompactLegalPreGroundingResult {
  const parts: string[] = [];
  const matchedPlaybookIds: string[] = [];
  const matchedRuleIds: string[] = [];
  const matchedStateCodes: string[] = [];
  const matchedClauseIds: string[] = [];
  const matchedDocIds: string[] = [];

  // 1. Project Summary
  if (options.includeProject && options.project) {
    const p = options.project;
    const bits = [
      `Matter: ${p.name} (${p.matterType})`,
      `Jurisdiction: ${p.jurisdiction}`,
      `Client Role: ${p.clientRole}`
    ];
    if (p.deadlines.length > 0) {
      bits.push(
        `Deadlines: ${p.deadlines
          .slice(0, 3)
          .map((d) => `${d.label} (${d.date})`)
          .join('; ')}`
      );
    }
    parts.push(`[ACTIVE PROJECT SUMMARY]: ${bits.join(' | ')}`);
  }

  // 2. State Law Reference (Tier 5)
  const states = detectMentionedStates(options.combinedText, options.project, options.includeProject);
  if (states.length > 0) {
    const lines = states.map((st) => {
      matchedStateCodes.push(st.stateCode);
      return `- ${st.stateName} [[state:${st.stateCode.toLowerCase()}]] (${st.federalCircuit}): Answer=${st.civilProcedure.standardAnswerDeadline} | Fault=${st.civilProcedure.comparativeFaultRule} | Non-Compete=${st.contractsAndEmployment.nonCompeteStatus} (${st.contractsAndEmployment.nonCompeteSummary.slice(0, 140)}) | Worker=${st.contractsAndEmployment.workerClassificationStandard} | Recording=${st.privacyEvidenceAndConsumer.recordingConsent} | Written Contract SOL=${st.statutesOfLimitations.writtenContract} | PI SOL=${st.statutesOfLimitations.personalInjury} | Deposit Return=${st.realEstateAndLandlordTenant.securityDepositReturnDays}`;
    });
    parts.push(`[STATE LAW REFERENCE]:\n${lines.join('\n')}`);
  }

  // 3. Tier 1 Legal Playbook (Pinned from pre-screener first, then negation-stripped BM25)
  const positiveText = stripNegatedClauses(options.combinedText);
  const topPlaybooks: LegalPlaybook[] = [];
  const seenPb = new Set<string>();
  for (const a of options.preScreenAlerts) {
    if (a.kbArticleId && !seenPb.has(a.kbArticleId)) {
      const pb = getPlaybookById(a.kbArticleId);
      if (pb) {
        seenPb.add(pb.id);
        topPlaybooks.push(pb);
      }
    }
  }
  const kbHits = searchLegalKB(positiveText || options.combinedText, { limit: 3 }).filter(
    (m) => m.score >= 6
  );
  for (const h of kbHits) {
    if (topPlaybooks.length >= 2) break;
    if (!seenPb.has(h.playbook.id)) {
      seenPb.add(h.playbook.id);
      topPlaybooks.push(h.playbook);
    }
  }
  if (topPlaybooks.length > 0) {
    const primary = topPlaybooks[0];
    for (const pb of topPlaybooks) matchedPlaybookIds.push(pb.id);
    const kbLines = [
      `Primary Playbook: ${primary.title} [[kb:${primary.id}]] (${primary.riskRange})`,
      `- Core Elements: ${primary.elementsOrTest.slice(0, 2).join(' | ')}`,
      `- Deadlines & Traps: ${primary.criticalDeadlinesAndTraps.slice(0, 2).join(' | ')}`,
      `- Authorities: ${primary.keyAuthorities.slice(0, 3).join('; ')}`
    ];
    if (topPlaybooks[1]) {
      kbLines.push(`Secondary Playbook: ${topPlaybooks[1].title} [[kb:${topPlaybooks[1].id}]]`);
    }
    parts.push(`[GROUNDED LEGAL KB]:\n${kbLines.join('\n')}`);
  }

  // 4. Cached Tier 2 Federal Rules
  const rulesDs = getCachedFederalRules();
  if (rulesDs) {
    const ruleHits = searchFederalRulesInMemory(rulesDs, positiveText || options.combinedText, {
      limit: 2
    });
    if (ruleHits.length > 0 && /\b(frcp|fre|frap|rule\s+\d+|u\.s\.c\.|1332|1446|ucc|hearsay|summary\s+judgment|motion\s+to\s+dismiss|subpoena|spoliation|fair\s+use|miranda|fourth\s+amendment)\b/i.test(options.combinedText)) {
      const rLines = ruleHits.map((r) => {
        matchedRuleIds.push(r.id);
        return `- ${r.ruleNumber} (${r.title}) [[rule:${r.id}]]: ${r.summary.slice(0, 210)}`;
      });
      parts.push(`[FEDERAL RULES]:\n${rLines.join('\n')}`);
    }
  }

  // 5. Cached Tier 3 Contract Clause Cues
  const tplDs = getCachedTemplatesClauses();
  if (
    tplDs &&
    /\b(contract|nda|msa|saas|indemnif|liability\s+cap|consequential|auto[- ]?renew|redline|non[- ]?compete|arbitration|background\s+ip)\b/i.test(
      options.combinedText
    )
  ) {
    const clHits = searchTemplatesAndClausesInMemory(tplDs, options.combinedText, {
      kind: 'clause',
      limit: 2
    });
    if (clHits.length > 0) {
      const cLines = clHits.map((c) => {
        matchedClauseIds.push(c.id);
        return c.kind === 'clause'
          ? `- ${c.title} [[clause:${c.id}]]: Risk signals: ${c.riskSignals.slice(0, 2).join('; ')}`
          : `- ${c.title} [[tpl:${c.id}]]: ${c.summary.slice(0, 140)}`;
      });
      parts.push(`[CONTRACT CLAUSES]:\n${cLines.join('\n')}`);
    }
  }

  // 6. Top Project Vault Excerpts (if uploaded discovery exhibits exist)
  if (options.includeProject && options.vaultDocuments && options.vaultDocuments.length > 0) {
    const docHits = searchProjectVaultDocuments(options.vaultDocuments, options.combinedText, {
      limit: 2
    });
    if (docHits.length > 0) {
      const dLines = docHits.map((h) => {
        if (!matchedDocIds.includes(h.docId)) matchedDocIds.push(h.docId);
        return `- ${h.docName} (${h.batesNumber}) ${h.citationToken}: "${h.excerpt.slice(0, 240)}"`;
      });
      parts.push(`[PROJECT VAULT EXCERPTS]:\n${dLines.join('\n')}`);
    }
  }

  return {
    block: parts.length > 0 ? `\n\n${parts.join('\n\n')}` : '',
    matchedPlaybookIds,
    matchedRuleIds,
    matchedStateCodes,
    matchedClauseIds,
    matchedDocIds
  };
}
