/**
 * Deterministic (<5 ms) Legal Quality Linters & Helpers:
 * 1. Contract Draft Linter: undefined capitalized defined terms, broken Section cross-refs,
 *    leftover template placeholders ({{...}}, [INSERT ...], TBD), and missing boilerplate.
 * 2. Table of Authorities (TOA) Generator: extracts & sorts Cases, Statutes, Federal Rules,
 *    and Constitutional / UCC provisions from any brief or research memo.
 * 3. Cross-Project Conflict-of-Interest Checker: scans all stored projects, parties,
 *    aliases, and opposing counsel for potential adverse-party overlaps.
 */

import type { LegalProject } from '../types/legal';

export interface ContractLintIssue {
  severity: 'error' | 'warning' | 'info';
  code:
    | 'unreplaced_placeholder'
    | 'broken_section_ref'
    | 'undefined_term'
    | 'missing_guardrail';
  message: string;
  snippet?: string;
}

export interface ContractLintReport {
  score: number; // 0..100 readiness score
  issues: ContractLintIssue[];
  definedTermsFound: string[];
  sectionNumbersFound: string[];
}

const COMMON_CAPITALIZED_EXCLUSIONS = new Set([
  'Agreement',
  'Section',
  'Article',
  'Exhibit',
  'Schedule',
  'Appendix',
  'State',
  'United States',
  'Federal',
  'Court',
  'Delaware',
  'California',
  'New York',
  'Texas',
  'Florida',
  'Illinois',
  'Colorado',
  'Washington',
  'Massachusetts',
  'Virginia',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'Effective Date',
  'Notice',
  'Drafting Notice',
  'Not Legal Advice',
  'Witness Whereof',
  'In Witness Whereof',
  'Signature',
  'Date',
  'Title',
  'Name',
  'Party',
  'Parties'
]);

const NON_LEGAL_TERM_PATTERN =
  /\b(?:Code|Stat|Act|Law|Rev|Art|Title|Rule|Chapter|Regulation|Amendment|Constitution|Circuit|Court|Department|Agency|Bureau|Board|Commission|Office|Council|District|County|Parish|City|Town|State|Commonwealth|Public|Notary|Uniform|Commercial|Internal|Revenue|Federal|National|American|United|North|South|East|West|New|Rhode|District|Santa|San|Los|Las|Fort|Mount|Saint|St|Inc|Corp|LLC|LLP|LP|Ltd|Holdings|Properties|Management|Realty|Group|Partners|Trust|Systems|Analytics|Solutions|Enterprises|Rentals|Lane|Street|Ave|Road|Blvd|Drive|Suite|Floor|Survey)\b/;

export interface ContractLintOptions {
  isNonContractDoc?: boolean;
  ignoredTerms?: string[];
}

export function lintContractDraft(
  markdown: string,
  options?: ContractLintOptions
): ContractLintReport {
  const issues: ContractLintIssue[] = [];
  const text = markdown || '';

  // 1. Unreplaced placeholders ({{var}}, [INSERT ...], [TBD])
  const mustacheMatches = Array.from(text.matchAll(/\{\{([^}]+)\}\}/g)).map((m) => m[0]);
  for (const ph of Array.from(new Set(mustacheMatches)).slice(0, 10)) {
    issues.push({
      severity: 'error',
      code: 'unreplaced_placeholder',
      message: `Unreplaced template variable ${ph} remains in draft.`,
      snippet: ph
    });
  }

  const bracketPlaceholders = Array.from(
    text.matchAll(/\[(?:INSERT|TBD|TODO|COUNTY|DISTRICT|ENTER|FILL|YOUR)[^\]]{0,60}\]/gi)
  ).map((m) => m[0]);
  for (const ph of Array.from(new Set(bracketPlaceholders)).slice(0, 10)) {
    issues.push({
      severity: 'warning',
      code: 'unreplaced_placeholder',
      message: `Drafting placeholder ${ph} must be filled in before execution.`,
      snippet: ph
    });
  }

  // 2. Collect defined section numbers (e.g., "## 1. Purpose", "Section 4.2", "4.1 ...")
  const sectionNums = new Set<string>();
  const headingMatches = text.matchAll(/(?:^|\n)\s*(?:#{1,4}\s+|Section\s+|Article\s+)?(\d+(?:\.\d+)?)\s*[.)—–:-]\s+[A-Z]/g);
  for (const m of headingMatches) {
    sectionNums.add(m[1]);
    sectionNums.add(m[1].split('.')[0]); // Parent section exists
  }

  // Check cross-references ("Section 12", "Section 4.3")
  if (sectionNums.size > 0) {
    const refMatches = text.matchAll(/\bSection\s+(\d+(?:\.\d+)?)\b/g);
    const reportedRefs = new Set<string>();
    for (const m of refMatches) {
      const ref = m[1];
      const major = ref.split('.')[0];
      const majorNum = Number(major);
      const before = text.slice(Math.max(0, (m.index ?? 0) - 24), m.index ?? 0);
      // Skip statutory citations like "Civil Code Section 1542", "U.S.C. Section 1983", "IRC Section 83"
      if (majorNum >= 100 || /(?:Code|Stat\.?|Act|U\.S\.C\.?|C\.F\.R\.?|IRC|Title)\s+$/i.test(before)) {
        continue;
      }
      if (!sectionNums.has(ref) && !sectionNums.has(major) && !reportedRefs.has(ref)) {
        reportedRefs.add(ref);
        issues.push({
          severity: 'error',
          code: 'broken_section_ref',
          message: `Cross-reference to "Section ${ref}" does not match any numbered section heading in this draft.`,
          snippet: `Section ${ref}`
        });
      }
    }
  }

  // 3. Collect explicitly defined terms ("Term" means / ("Term") / ("**Term**"))
  const definedTerms = new Set<string>();
  const defPatterns = [
    /[“"](?:\*\*)?([A-Z][A-Za-z0-9\s-]{2,36}?)(?:\*\*)?[”"]\s*(?:means|shall\s+mean|refers\s+to|has\s+the\s+meaning)/g,
    /\(\s*(?:the\s+|this\s+|my\s+|a\s+|an\s+|each\s+a\s+|collectively,?\s+the\s+|hereinafter\s+(?:referred\s+to\s+as\s+)?)?[“"](?:\*\*)?([A-Z][A-Za-z0-9\s-]{2,36}?)(?:\*\*)?[”"]\s*\)/g
  ];
  for (const rx of defPatterns) {
    for (const m of text.matchAll(rx)) {
      const clean = m[1].trim();
      definedTerms.add(clean);
      if (clean.endsWith('s')) definedTerms.add(clean.slice(0, -1));
      else definedTerms.add(`${clean}s`);
    }
  }

  // Detect capitalized multi-word legal terms used >= 2 times mid-sentence but never defined
  const ignoredLower = (options?.ignoredTerms ?? [])
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 2);
  const candidateCounts = new Map<string, number>();
  const bodyLines = text
    .split('\n')
    .filter((l) => !l.trim().startsWith('#') && !l.trim().startsWith('|') && !l.trim().startsWith('>'));
  for (const line of bodyLines) {
    for (const m of line.matchAll(/(?<=[a-z,;]\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\b/g)) {
      const phrase = m[1].trim();
      if (COMMON_CAPITALIZED_EXCLUSIONS.has(phrase)) continue;
      if (definedTerms.has(phrase)) continue;
      if (NON_LEGAL_TERM_PATTERN.test(phrase)) continue;
      const pLow = phrase.toLowerCase();
      if (ignoredLower.some((ig) => ig.includes(pLow))) continue;
      candidateCounts.set(phrase, (candidateCounts.get(phrase) ?? 0) + 1);
    }
  }
  for (const [term, count] of candidateCounts.entries()) {
    if (count >= 2) {
      issues.push({
        severity: 'warning',
        code: 'undefined_term',
        message: `Capitalized term "${term}" appears ${count} times mid-sentence without a formal definition.`,
        snippet: term
      });
    }
  }

  // 4. Standard commercial guardrail presence check (for contract-length drafts > 400 chars)
  if (
    !options?.isNonContractDoc &&
    text.length > 400 &&
    /\b(agreement|contract|party|parties|vendor|customer)\b/i.test(text)
  ) {
    const checks: Array<{ label: string; rx: RegExp }> = [
      { label: 'Governing Law clause', rx: /\bgoverning\s+law|governed\s+by\s+the\s+laws\b/i },
      { label: 'Amendment / Entire Agreement clause', rx: /\bamend(?:ed|ment)|entire\s+agreement|integration\b/i },
      { label: 'Signature / Execution block', rx: /\bsignature|witness\s+whereof|executed\s+this\b/i }
    ];
    for (const chk of checks) {
      if (!chk.rx.test(text)) {
        issues.push({
          severity: 'info',
          code: 'missing_guardrail',
          message: `Missing standard ${chk.label} — verify if required for this instrument.`
        });
      }
    }
  }

  const penalty = issues.reduce(
    (s, it) => s + (it.severity === 'error' ? 18 : it.severity === 'warning' ? 8 : 3),
    0
  );
  return {
    score: Math.max(0, 100 - penalty),
    issues,
    definedTermsFound: Array.from(definedTerms).sort(),
    sectionNumbersFound: Array.from(sectionNums).sort((a, b) => Number(a) - Number(b))
  };
}

export interface TableOfAuthorities {
  cases: string[];
  statutes: string[];
  rules: string[];
  constitutionalAndUniform: string[];
  markdown: string;
}

/**
 * Deterministically extracts and sorts all legal authorities from a brief or memo
 * into a ready-to-paste Markdown Table of Authorities (TOA).
 */
export function generateTableOfAuthorities(markdown: string): TableOfAuthorities {
  const text = markdown || '';
  const cases = new Set<string>();
  const statutes = new Set<string>();
  const rules = new Set<string>();
  const constUniform = new Set<string>();

  // Cases: Party v. Party, Vol Rep Page (Court Year)
  for (const m of text.matchAll(
    /\b([A-Z][A-Za-z0-9.&'’-]+(?:\s+[A-Z][A-Za-z0-9.&'’-]+){0,4}\s+v\.\s+[A-Z][A-Za-z0-9.&'’-]+(?:\s+[A-Z][A-Za-z0-9.&'’-]+){0,4})(?:,\s*\d+\s+(?:U\.S\.|S\.\s*Ct\.|F\.\d[a-z]*|F\.\s*Supp\.\s*\d?[a-z]*|P\.\d[a-z]*|N\.E\.\d[a-z]*|N\.W\.\d[a-z]*|S\.E\.\d[a-z]*|S\.W\.\d[a-z]*|So\.\s*\d[a-z]*|A\.\d[a-z]*|Cal\.\s*\d?[a-z]*)\s+\d+(?:,\s*\d+)?(?:\s*\([^)]+\))?)?/g
  )) {
    const clean = m[0].trim().replace(/[.;]+$/, '');
    if (clean.length >= 6) cases.add(clean);
  }

  // Federal & state statutes
  for (const m of text.matchAll(
    /\b(?:\d+\s+U\.S\.C\.?\s*§+\s*[\da-zA-Z.-]+(?:\([a-z0-9]+\))*|(?:Cal\.\s+(?:Bus\.\s*&\s*Prof\.|Civ\.|Lab\.|Code\s+Civ\.\s+Proc\.|Penal)|C\.R\.S\.|RCW|N\.J\.S\.A\.|Tex\.\s+[A-Za-z.]+\s+Code|Fla\.\s+Stat\.|CPLR|M\.G\.L\.|O\.C\.G\.A\.|N\.C\.G\.S\.|A\.R\.S\.|Wis\.\s+Stat\.|ORS|NRS|Ind\.\s+Code|La\.\s+C\.C\.)\s*(?:§+|art\.|c\.)?\s*[\da-zA-Z.:-]+(?:\([a-z0-9]+\))*)/gi
  )) {
    statutes.add(m[0].trim().replace(/[.;,]+$/, ''));
  }

  // Federal Rules (FRCP, FRE, FRAP, Fed. R. Civ. P., etc.)
  for (const m of text.matchAll(
    /\b(?:Fed\.\s*R\.\s*(?:Civ|Evid|App|Crim|Bankr)\.\s*P\.|FRCP|FRE|FRAP|TRCP)\s*(?:Rule\s*)?\d+(?:\([a-z0-9]+\))*/gi
  )) {
    rules.add(m[0].trim().replace(/[.;,]+$/, ''));
  }

  // Constitution & UCC
  for (const m of text.matchAll(
    /\b(?:U\.S\.\s*Const\.\s*Amend\.\s*[IVX]+|(?:First|Fourth|Fifth|Sixth|Fourteenth)\s+Amendment|UCC\s*§+\s*[\d-]+(?:\([a-z0-9]+\))*)\b/gi
  )) {
    constUniform.add(m[0].trim().replace(/[.;,]+$/, ''));
  }

  const sortAlpha = (s: Set<string>) => Array.from(s).sort((a, b) => a.localeCompare(b));
  const cList = sortAlpha(cases);
  const sList = sortAlpha(statutes);
  const rList = sortAlpha(rules);
  const uList = sortAlpha(constUniform);

  const lines: string[] = ['## TABLE OF AUTHORITIES', ''];
  if (cList.length) {
    lines.push('### Cases', ...cList.map((c) => `- *${c}*`), '');
  }
  if (sList.length) {
    lines.push('### Statutes', ...sList.map((s) => `- ${s}`), '');
  }
  if (rList.length) {
    lines.push('### Procedural & Evidentiary Rules', ...rList.map((r) => `- ${r}`), '');
  }
  if (uList.length) {
    lines.push('### Constitutional & Uniform Code Provisions', ...uList.map((u) => `- ${u}`), '');
  }
  if (cList.length + sList.length + rList.length + uList.length === 0) {
    lines.push('_No formal legal authorities detected in this draft yet._');
  }

  return {
    cases: cList,
    statutes: sList,
    rules: rList,
    constitutionalAndUniform: uList,
    markdown: lines.join('\n').trim()
  };
}

export interface ConflictMatch {
  queryTerm: string;
  projectId: string;
  projectName: string;
  matchedField: 'project_name' | 'party' | 'party_alias' | 'opposing_counsel';
  matchedValue: string;
  role?: string;
}

/**
 * Deterministically scans EVERY stored LegalProject (parties, aliases, counsel, titles)
 * for potential conflict-of-interest overlaps before opening or accepting a matter.
 */
export function checkCrossProjectConflicts(
  projects: LegalProject[],
  candidateNames: string[],
  excludeProjectId?: string
): ConflictMatch[] {
  const queries = candidateNames
    .map((q) => q.trim())
    .filter((q) => q.length >= 3);
  if (queries.length === 0) return [];

  const matches: ConflictMatch[] = [];
  const seen = new Set<string>();

  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/\b(?:inc|llc|llp|corp|corporation|ltd|co|company|plc|esq)\b\.?/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const addHit = (hit: ConflictMatch) => {
    const key = `${hit.projectId}|${hit.matchedField}|${hit.matchedValue.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      matches.push(hit);
    }
  };

  for (const proj of projects) {
    if (excludeProjectId && proj.id === excludeProjectId) continue;
    const projNorm = norm(proj.name);

    for (const q of queries) {
      const qNorm = norm(q);
      if (qNorm.length < 3) continue;

      if (projNorm.includes(qNorm) || qNorm.includes(projNorm)) {
        if (projNorm.length >= 3) {
          addHit({
            queryTerm: q,
            projectId: proj.id,
            projectName: proj.name,
            matchedField: 'project_name',
            matchedValue: proj.name
          });
        }
      }

      for (const p of proj.parties) {
        const pNorm = norm(p.name);
        if (pNorm.length >= 3 && (pNorm.includes(qNorm) || qNorm.includes(pNorm))) {
          addHit({
            queryTerm: q,
            projectId: proj.id,
            projectName: proj.name,
            matchedField: 'party',
            matchedValue: p.name,
            role: p.role
          });
        }
        for (const al of p.aliases ?? []) {
          const aNorm = norm(al);
          if (aNorm.length >= 3 && (aNorm.includes(qNorm) || qNorm.includes(aNorm))) {
            addHit({
              queryTerm: q,
              projectId: proj.id,
              projectName: proj.name,
              matchedField: 'party_alias',
              matchedValue: `${p.name} (alias: ${al})`,
              role: p.role
            });
          }
        }
        if (p.counsel) {
          const cNorm = norm(p.counsel);
          if (cNorm.length >= 3 && (cNorm.includes(qNorm) || qNorm.includes(cNorm))) {
            addHit({
              queryTerm: q,
              projectId: proj.id,
              projectName: proj.name,
              matchedField: 'opposing_counsel',
              matchedValue: p.counsel,
              role: `Counsel for ${p.name}`
            });
          }
        }
      }
    }
  }

  return matches;
}
