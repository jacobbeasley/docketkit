import type { CitationAuditFinding } from '../types/legal';

// Well-known foundational Supreme Court / procedural authorities bundled in DocketKit Tier 1/2 KB
const BUNDLED_CANONICAL_CASES = [
  'twombly', 'iqbal', 'celotex', 'liberty lobby', 'matsushita', 'strawbridge',
  'hertz', 'carden', 'winter', 'hadley', 'daubert', 'kumho', 'crawford',
  'upjohn', 'hickman', 'miranda', 'edwards', 'riley', 'carpenter', 'terry',
  'brandenburg', 'mathews', 'sullivan', 'gertz', 'warhol', 'campbell',
  'concepcion', 'atlantic marine', 'sundance', 'muldrow', 'dynamex', 'reid',
  'roche', 'jack daniel', 'mclaren macomb', 'rotkiske', 'zubulake', 'braswell',
  'burlington northern', 'grafton partners', 'mata v. avianca'
];

function normalizeForMatch(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9§]+/g, ' ').trim();
}

export interface CitationGroundingCorpus {
  kbText: string;
  vaultText: string;
  mcpText: string;
}

/**
 * Deterministic Post-Turn Anti-Hallucination Citation Auditor.
 * Extracts Bluebook-style case citations, U.S.C. statutory citations, and Federal Rule
 * citations from the assistant's response and verifies whether each authority actually
 * appeared in retrieved KB/State/Rule outputs, Project Vault exhibits, or MCP search results.
 */
export function auditLegalCitations(
  assistantText: string,
  corpus: CitationGroundingCorpus
): CitationAuditFinding[] {
  if (!assistantText.trim()) return [];

  const kbNorm = normalizeForMatch(corpus.kbText);
  const vaultNorm = normalizeForMatch(corpus.vaultText);
  const mcpNorm = normalizeForMatch(corpus.mcpText);

  const findings: CitationAuditFinding[] = [];
  const seen = new Set<string>();

  const addFinding = (rawCite: string, kind: CitationAuditFinding['kind']) => {
    const clean = rawCite.replace(/\s+/g, ' ').trim();
    const key = `${kind}:${clean.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);

    const norm = normalizeForMatch(clean);
    let status: CitationAuditFinding['status'] = 'unverified';
    let detail = 'Not found in tool/KB/Vault/MCP outputs this turn — independently verify primary source!';

    if (kbNorm.includes(norm)) {
      status = 'grounded_kb';
      detail = 'Matched DocketKit Legal KB / Rules / State Law output.';
    } else if (vaultNorm.includes(norm)) {
      status = 'grounded_vault';
      detail = 'Matched uploaded Project Vault exhibit.';
    } else if (mcpNorm.includes(norm)) {
      status = 'grounded_mcp';
      detail = 'Matched live external MCP search result.';
    } else if (kind === 'case') {
      // Check reporter number (e.g. "550 u s 544") or canonical landmark name in KB/MCP
      const reporterMatch = clean.match(/\b(\d+\s+(?:U\.S\.|S\.\s*Ct\.|F\.(?:2d|3d|4th|Supp\.(?:\s*(?:2d|3d))?))\s+\d+)\b/i);
      const repNorm = reporterMatch ? normalizeForMatch(reporterMatch[1]) : '';
      if (repNorm && kbNorm.includes(repNorm)) {
        status = 'grounded_kb';
        detail = 'Reporter citation matched DocketKit KB.';
      } else if (repNorm && mcpNorm.includes(repNorm)) {
        status = 'grounded_mcp';
        detail = 'Reporter citation matched MCP search output.';
      } else if (repNorm && vaultNorm.includes(repNorm)) {
        status = 'grounded_vault';
        detail = 'Reporter citation matched Project Vault document.';
      } else if (
        !reporterMatch &&
        BUNDLED_CANONICAL_CASES.some((c) => norm.includes(c) && kbNorm.includes(c))
      ) {
        status = 'grounded_kb';
        detail = 'Landmark authority matched DocketKit KB.';
      }
    }

    findings.push({ citation: clean, kind, status, detail });
  };

  // 1. Bluebook reporter case citations: "Party v. Party, 550 U.S. 544" or "Smith v. MegaCorp (2024)"
  const fullCaseRegex =
    /\b([A-Z][A-Za-z0-9.&'-]{1,28}(?:\s+[A-Z][A-Za-z0-9.&'-]{1,24}){0,3}\s+v\.\s+[A-Z][A-Za-z0-9.&'-]{1,28}(?:\s+[A-Z][A-Za-z0-9.&'-]{1,24}){0,3}(?:,\s*\d+\s+(?:U\.S\.|S\.\s*Ct\.|F\.(?:2d|3d|4th|Supp\.(?:\s*(?:2d|3d))?))\s+\d+)?(?:\s*\(\d{4}\))?)/g;
  for (const m of assistantText.matchAll(fullCaseRegex)) {
    const candidate = m[1]
      .trim()
      .replace(/^(?:See(?:\s+also|\s+generally)?|Accord|Contra|Under|In|Per|Compare|E\.g\.|Cf\.)\s+/i, '');
    if (candidate.length >= 9 && !/^(?:Plaintiff|Defendant)\s+v\./i.test(candidate)) {
      addFinding(candidate, 'case');
    }
  }

  // 2. Federal statutory citations: "28 U.S.C. § 1332"
  const uscRegex = /\b(\d+\s+U\.S\.C\.\s*§+\s*\d+[a-z0-9()-]*)/gi;
  for (const m of assistantText.matchAll(uscRegex)) {
    addFinding(m[1], 'statute');
  }

  // 3. Federal rules: "FRCP 12(b)(6)", "Fed. R. Civ. P. 56", "FRE 803(6)"
  const ruleRegex =
    /\b((?:Fed\.\s*R\.\s*(?:Civ\.|Evid\.|App\.)\s*P\.|FRCP|FRE|FRAP)\s*(?:Rule\s+)?\d+[a-z0-9()]*)/gi;
  for (const m of assistantText.matchAll(ruleRegex)) {
    addFinding(m[1], 'rule');
  }

  return findings;
}
