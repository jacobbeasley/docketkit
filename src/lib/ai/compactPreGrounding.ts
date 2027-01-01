import { getPlaybookById } from '../kb';
import { runLegalCalculator } from '../kb/calculators';
import { getCachedFederalRules, searchFederalRulesInMemory } from '../kb/federalRules';
import { stripNegatedClauses } from '../kb/riskFlags/negation';
import { searchLegalKB } from '../kb/search';
import { getCachedStateLawDataset } from '../kb/stateLaw';
import { getCachedTemplatesClauses, searchTemplatesAndClausesInMemory } from '../kb/templatesAndClauses';
import { searchProjectVaultDocuments } from '../kb/vaultSearch';
import { detectVaultContradictions } from '../utils/legalMatrix';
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

const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12'
};

function extractFirstDateIso(text: string): string | null {
  const iso = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const eng = text.match(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(20\d{2})\b/i
  );
  if (eng) {
    const mm = MONTH_MAP[eng[1].toLowerCase()];
    const dd = String(Number(eng[2])).padStart(2, '0');
    if (mm) return `${eng[3]}-${mm}-${dd}`;
  }
  return null;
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
      return `- ${st.stateName} [[state:${st.stateCode.toLowerCase()}]] (${st.federalCircuit}): Answer=${st.civilProcedure.standardAnswerDeadline} | Fault=${st.civilProcedure.comparativeFaultRule} (${st.civilProcedure.comparativeFaultSummary.slice(0, 140)}) | Non-Compete=${st.contractsAndEmployment.nonCompeteStatus} (${st.contractsAndEmployment.nonCompeteSummary.slice(0, 140)}) | Worker=${st.contractsAndEmployment.workerClassificationStandard} | Recording=${st.privacyEvidenceAndConsumer.recordingConsent} | Written Contract SOL=${st.statutesOfLimitations.writtenContract} | PI SOL=${st.statutesOfLimitations.personalInjury} | Deposit Return=${st.realEstateAndLandlordTenant.securityDepositReturnDays}`;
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
      `- Core Elements: ${primary.elementsOrTest.slice(0, 3).join(' | ')}`,
      `- Deadlines & Traps: ${primary.criticalDeadlinesAndTraps.slice(0, 3).join(' | ')}`,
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
      limit: 3
    });
    // Ensure FRE 805 double hearsay is included when business records / bystander statements appear
    if (
      /\b(?:803\(6\)|business\s+record|bystander|double\s+hearsay|hearsay\s+within\s+hearsay|police\s+report)\b/i.test(
        options.combinedText
      ) &&
      !ruleHits.some((r) => r.id === 'fre-805')
    ) {
      const r805 = rulesDs.rules.find((r) => r.id === 'fre-805');
      if (r805) ruleHits.push(r805);
    }
    if (ruleHits.length > 0 && /\b(frcp|fre|frap|rule\s+\d+|u\.s\.c\.|1332|1446|ucc|hearsay|summary\s+judgment|motion\s+to\s+dismiss|subpoena|spoliation|fair\s+use|miranda|fourth\s+amendment|double\s+hearsay|business\s+record)\b/i.test(options.combinedText)) {
      const rLines = ruleHits.map((r) => {
        matchedRuleIds.push(r.id);
        const kp = r.keyProvisions?.join(' | ');
        return `- ${r.ruleNumber} (${r.title}) [[rule:${r.id}]]: ${r.summary.slice(0, 440)}${kp ? ` | Key: ${kp.slice(0, 380)}` : ''}`;
      });
      parts.push(`[FEDERAL RULES]:\n${rLines.join('\n')}`);
    }
  }

  // 5. Cached Tier 3 Contract Clause & Template Cues
  const tplDs = getCachedTemplatesClauses();
  if (
    tplDs &&
    /\b(contract|nda|non[- ]?disclosure|msa|saas|indemnif|liability\s+cap|consequential|auto[- ]?renew|redline|non[- ]?compete|arbitration|background\s+ip)\b/i.test(
      options.combinedText
    )
  ) {
    const clHits = searchTemplatesAndClausesInMemory(tplDs, options.combinedText, {
      kind: 'all',
      limit: 4
    });
    if (clHits.length > 0) {
      const cLines = clHits.map((c) => {
        matchedClauseIds.push(c.id);
        return c.kind === 'clause'
          ? `- ${c.title} [[clause:${c.id}]]: Risk signals: ${c.riskSignals.slice(0, 2).join('; ')}`
          : `- ${c.title} [[tpl:${c.id}]]: ${c.summary.slice(0, 420)}`;
      });
      parts.push(`[CONTRACT CLAUSES & TEMPLATES]:\n${cLines.join('\n')}`);
    }
  }

  // 5b. Deterministic <1 ms Calculator Pre-Computation (eliminates 4B mental math/calendar errors)
  const calcHints: string[] = [];
  const isoDate = extractFirstDateIso(options.combinedText);
  if (isoDate) {
    const txt = options.combinedText;
    const isMail = /\b(?:u\.?s\.?\s*mail|mailed|by\s+mail|rule\s*6\(d\)|frcp\s*6\(d\)|5[- ]?(?:calendar[- ]?)?day\s+mail)\b/i.test(txt);
    if (/\b(?:ccp\s*§?\s*1005|16\s*court\s*days|california\s+superior\s+court)\b/i.test(txt)) {
      const cRes = runLegalCalculator('state_court_deadline_calculator', {
        state_code: 'CA',
        trigger_date: isoDate,
        action_type: 'motion_notice_16_court',
        service_method: isMail ? 'mail_in_state' : 'personal'
      });
      calcHints.push(`CA CCP § 1005 Exact Deadline: ${cRes.score} — ${cRes.interpretation} (${cRes.breakdown.slice(1, 6).join(' | ')})`);
    } else if (/\b(?:trcp\s*99|texas\s+state[- ]court|monday\s+next\s+after)\b/i.test(txt)) {
      const cRes = runLegalCalculator('state_court_deadline_calculator', {
        state_code: 'TX',
        trigger_date: isoDate,
        action_type: 'answer',
        service_method: 'personal'
      });
      calcHints.push(`TX TRCP 99(b) Exact Deadline: ${cRes.score} — ${cRes.interpretation}`);
    } else if (/\b(?:frcp|federal\s+(?:district\s+)?court|rule\s*12\(a\)|rule\s*6\(a\)|rule\s*6\(d\)|answer|response|motion|served)\b/i.test(txt)) {
      const daysMatch = txt.match(/\b(\d{1,2})[- ]?day\b/i);
      const explicitDays = daysMatch ? Number(daysMatch[1]) : undefined;
      const preset =
        explicitDays === 14
          ? 'custom'
          : /\b(?:removal|1446)\b/i.test(txt)
            ? 'removal_30'
            : /\b(?:appeal|frap)\b/i.test(txt)
              ? 'appeal_30'
              : /\b(?:discovery|interrogator|rfp)\b/i.test(txt)
                ? 'discovery_30'
                : 'answer_21';
      const cRes = runLegalCalculator('frcp_deadline_calculator', {
        trigger_date: isoDate,
        rule_preset: preset,
        ...(explicitDays ? { days: explicitDays } : {}),
        service_method: isMail ? 'mail' : 'personal_or_ecf'
      });
      calcHints.push(`FRCP Rule 6(a)/(d) Exact Deadline: ${cRes.score} — ${cRes.interpretation} (${cRes.breakdown.slice(1, 6).join(' | ')})`);
    }
  }
  if (/\b(?:1332|diversity\s+jurisdiction|amount\s+in\s+controversy)\b/i.test(options.combinedText)) {
    calcHints.push(
      '28 U.S.C. § 1332 Deterministic Rule: Amount in controversy must STRICTLY EXCEED $75,000 ($75,000.01+ — an exact $75,000.00 claim FAILS diversity!). Complete diversity required; an LLC/partnership takes the citizenship of EVERY member/partner (not state of formation).'
    );
  }
  if (calcHints.length > 0) {
    parts.push(
      `[PRE-COMPUTED DETERMINISTIC FACTS — STATE THESE EXACT DATES (YYYY-MM-DD AND MONTH DAY, YEAR) & RULES VERBATIM]:\n- ${calcHints.join('\n- ')}`
    );
  }

  // 5c. Explicit Draft-Save Intent Hint for Compact Models
  if (
    options.includeProject &&
    /\b(?:save_work_product_draft|save\s+(?:it|this|the|a|an)?\s*(?:concise\s+|draft\s+)?(?:outline|draft|memo|motion|brief|contract|letter|redline|report)\b|work\s+product\s+studio)\b/i.test(
      options.combinedText
    )
  ) {
    parts.push(
      '[ACTION REQUIRED — ROUND 1]: The user explicitly requested saving a draft. Call `save_work_product_draft` IMMEDIATELY as your FIRST tool call (do NOT call search_project_documents first) with kind, title, and complete content_markdown.'
    );
  }

  // 6. Top Project Vault Excerpts & Cross-Doc Contradictions (if uploaded discovery exhibits exist)
  if (options.includeProject && options.vaultDocuments && options.vaultDocuments.length > 0) {
    const dLines: string[] = [];
    if (options.vaultDocuments.length <= 4) {
      for (const doc of options.vaultDocuments) {
        if (!matchedDocIds.includes(doc.id)) matchedDocIds.push(doc.id);
        const firstPg = doc.pages[0];
        dLines.push(
          `- ${doc.name} (${doc.batesStart}..${doc.batesEnd}) [[doc:${doc.id}:p1]]: "${(firstPg?.text || doc.extractedText).replace(/\s+/g, ' ').slice(0, 320)}"`
        );
      }
      const contras = detectVaultContradictions(options.vaultDocuments);
      for (const c of contras.slice(0, 2)) {
        dLines.push(`- [CONTRADICTION DETECTED]: ${c.summary}`);
      }
    }
    const docHits = searchProjectVaultDocuments(options.vaultDocuments, options.combinedText, {
      limit: 2
    });
    for (const h of docHits) {
      if (!matchedDocIds.includes(h.docId)) matchedDocIds.push(h.docId);
      dLines.push(`- Search Hit: ${h.docName} (${h.batesNumber}) ${h.citationToken}: "${h.excerpt.slice(0, 240)}"`);
    }
    if (dLines.length > 0) {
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
