/**
 * Multi-Document Structured Extraction Matrix ("Legal Tables") & Cross-Document Contradiction
 * Detector for M&A Due Diligence and Litigation Discovery Vaults.
 * Every extracted cell is pinned to exact Bates & page citations (`[[doc:docId:pN]]`).
 */

import type { ProjectDocument } from '../types/legal';

export type MatrixPresetId = 'ma_diligence' | 'litigation_discovery';

export interface MatrixColumnDef {
  id: string;
  label: string;
}

export interface MatrixCell {
  columnId: string;
  value: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical' | 'none';
  docId: string;
  pageNumber?: number;
  batesNumber?: string;
  citationToken?: string;
}

export interface MatrixRow {
  docId: string;
  docName: string;
  docType: string;
  batesRange: string;
  pageCount: number;
  cells: Record<string, MatrixCell>;
}

export interface VaultExtractionMatrix {
  preset: MatrixPresetId;
  columns: MatrixColumnDef[];
  rows: MatrixRow[];
}

export interface PotentialContradiction {
  kind: 'dollar_discrepancy' | 'date_conflict' | 'cap_or_term_override';
  summary: string;
  docA: { docId: string; docName: string; batesNumber: string; snippet: string };
  docB: { docId: string; docName: string; batesNumber: string; snippet: string };
}

export const MATRIX_PRESETS: Record<MatrixPresetId, { label: string; columns: MatrixColumnDef[] }> = {
  ma_diligence: {
    label: 'M&A & Commercial Contract Diligence',
    columns: [
      { id: 'governing_law', label: 'Governing Law / Venue' },
      { id: 'liability_cap', label: 'Liability Cap' },
      { id: 'indemnification', label: 'Indemnification' },
      { id: 'change_of_control', label: 'Assignment / Change of Control' },
      { id: 'auto_renewal', label: 'Term / Auto-Renewal' },
      { id: 'ip_ownership', label: 'IP / Work-Made-for-Hire' },
      { id: 'data_privacy', label: 'Data / Breach / AI' },
      { id: 'privilege_pii', label: 'Privilege / PII Risk' }
    ]
  },
  litigation_discovery: {
    label: 'Litigation Discovery & Evidence Audit',
    columns: [
      { id: 'key_dates', label: 'Key Dates' },
      { id: 'monetary_amounts', label: 'Dollar Amounts' },
      { id: 'citations_rules', label: 'Legal Citations / Rules' },
      { id: 'detected_clauses', label: 'Detected Clauses' },
      { id: 'privilege_pii', label: 'Privilege / PII Flags' },
      { id: 'summary_snippet', label: 'Lead Page Excerpt' }
    ]
  }
};

function findPageHit(
  doc: ProjectDocument,
  rx: RegExp
): { pageNumber: number; batesNumber: string; match: RegExpMatchArray; snippet: string } | null {
  for (const pg of doc.pages) {
    const m = pg.text.match(rx);
    if (m) {
      const idx = m.index ?? 0;
      const start = Math.max(0, idx - 35);
      const end = Math.min(pg.text.length, idx + 115);
      const snippet = pg.text.slice(start, end).replace(/\s+/g, ' ').trim();
      return { pageNumber: pg.pageNumber, batesNumber: pg.batesNumber, match: m, snippet };
    }
  }
  return null;
}

function makeCell(
  docId: string,
  columnId: string,
  value: string,
  riskLevel: MatrixCell['riskLevel'],
  hit?: { pageNumber: number; batesNumber: string } | null
): MatrixCell {
  return {
    columnId,
    value,
    riskLevel,
    docId,
    ...(hit
      ? {
          pageNumber: hit.pageNumber,
          batesNumber: hit.batesNumber,
          citationToken: `[[doc:${docId}:p${hit.pageNumber}]]`
        }
      : {})
  };
}

export function buildVaultExtractionMatrix(
  documents: ProjectDocument[],
  preset: MatrixPresetId = 'ma_diligence'
): VaultExtractionMatrix {
  const columns = MATRIX_PRESETS[preset].columns;
  const rows: MatrixRow[] = [];

  for (const doc of documents) {
    const cells: Record<string, MatrixCell> = {};

    if (preset === 'ma_diligence') {
      // 1. Governing Law
      const govHit = findPageHit(
        doc,
        /(?:governed\s+by|governing\s+law|laws\s+of\s+the\s+state\s+of)\s*[:\s]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i
      );
      cells.governing_law = govHit
        ? makeCell(doc.id, 'governing_law', govHit.match[1] || govHit.snippet.slice(0, 60), 'low', govHit)
        : makeCell(doc.id, 'governing_law', 'Not stated', 'moderate');

      // 2. Liability Cap
      const uncapped = findPageHit(doc, /\b(unlimited\s+liability|no\s+liability\s+cap|without\s+limit|uncapped)\b/i);
      const capHit =
        uncapped ??
        findPageHit(
          doc,
          /(?:liability\s+(?:shall\s+not\s+exceed|is\s+capped\s+at|cap)|super-?cap)[^.\n]{0,80}/i
        );
      cells.liability_cap = uncapped
        ? makeCell(doc.id, 'liability_cap', `UNCAPPED: ${uncapped.snippet.slice(0, 85)}`, 'critical', uncapped)
        : capHit
          ? makeCell(
              doc.id,
              'liability_cap',
              capHit.match[0].slice(0, 85),
              /\b(?:1\s*month|one\s*month|\$1,000)\b/i.test(capHit.match[0]) ? 'high' : 'low',
              capHit
            )
          : makeCell(doc.id, 'liability_cap', 'No cap found', 'high');

      // 3. Indemnification
      const indHit = findPageHit(doc, /\bindemnif(?:y|ication)[^.\n]{0,85}/i);
      cells.indemnification = indHit
        ? makeCell(
            doc.id,
            'indemnification',
            indHit.match[0].slice(0, 85),
            /\b(unlimited|uncapped|own\s+negligence|solely)\b/i.test(indHit.snippet) ? 'critical' : 'moderate',
            indHit
          )
        : makeCell(doc.id, 'indemnification', 'Not detected', 'none');

      // 4. Assignment / Change of Control
      const cocHit = findPageHit(
        doc,
        /(?:change\s+of\s+control|anti-?assignment|may\s+not\s+assign|prior\s+written\s+consent[^.\n]{0,40}assign)[^.\n]{0,80}/i
      );
      cells.change_of_control = cocHit
        ? makeCell(
            doc.id,
            'change_of_control',
            cocHit.snippet.slice(0, 88),
            /change\s+of\s+control|operation\s+of\s+law|without\s+prior\s+written\s+consent/i.test(cocHit.snippet)
              ? 'high'
              : 'moderate',
            cocHit
          )
        : makeCell(doc.id, 'change_of_control', 'No restriction found', 'low');

      // 5. Auto-Renewal / Term
      const renHit = findPageHit(
        doc,
        /(?:auto(?:matically)?[- ]?renew|renewal\s+term|notice\s+prior\s+to\s+renewal|early\s+termination[^.\n]{0,60}penalty)[^.\n]{0,75}/i
      );
      cells.auto_renewal = renHit
        ? makeCell(
            doc.id,
            'auto_renewal',
            renHit.snippet.slice(0, 85),
            /\b(?:90|120|180)\s*days|penalty|3-year|5-year/i.test(renHit.snippet) ? 'high' : 'moderate',
            renHit
          )
        : makeCell(doc.id, 'auto_renewal', 'Standard / none', 'low');

      // 6. IP Ownership / WMFH
      const ipHit = findPageHit(
        doc,
        /(?:background\s+(?:ip|patents)|work\s+made\s+for\s+hire|hereby\s+assigns|intellectual\s+property[^.\n]{0,70})/i
      );
      cells.ip_ownership = ipHit
        ? makeCell(
            doc.id,
            'ip_ownership',
            ipHit.snippet.slice(0, 85),
            /background\s+(?:ip|patents)|irrevocably\s+assigns\s+all\s+pre-?existing/i.test(ipHit.snippet)
              ? 'critical'
              : 'moderate',
            ipHit
          )
        : makeCell(doc.id, 'ip_ownership', 'Not detected', 'none');

      // 7. Data / Breach / AI
      const dpHit = findPageHit(
        doc,
        /(?:breach\s+notif|security\s+incident|train\s+ai|ai\s+models|ccpa|cpra|personal\s+data)[^.\n]{0,70}/i
      );
      cells.data_privacy = dpHit
        ? makeCell(
            doc.id,
            'data_privacy',
            dpHit.snippet.slice(0, 85),
            /train\s+ai|sell\s+personal/i.test(dpHit.snippet) ? 'high' : 'low',
            dpHit
          )
        : makeCell(doc.id, 'data_privacy', 'Not detected', 'none');

      // 8. Privilege / PII
      const privFlags = [...doc.legalExtract.privilegeIndicators, ...doc.legalExtract.piiIndicators];
      const privHit = findPageHit(doc, /attorney[- ]client\s+privileged|work\s+product|\b\d{3}-\d{2}-\d{4}\b/i);
      cells.privilege_pii =
        privFlags.length > 0 || privHit
          ? makeCell(
              doc.id,
              'privilege_pii',
              privFlags.slice(0, 3).join('; ') || 'Privilege / PII Marker',
              'critical',
              privHit
            )
          : makeCell(doc.id, 'privilege_pii', 'Clear', 'low');
    } else {
      // Litigation Discovery Audit preset
      const firstPg = doc.pages[0] ? { pageNumber: doc.pages[0].pageNumber, batesNumber: doc.pages[0].batesNumber } : null;
      const datesList = doc.legalExtract.detectedDates ?? [];
      const moneyList = doc.legalExtract.monetaryAmounts ?? [];
      cells.key_dates = makeCell(
        doc.id,
        'key_dates',
        datesList.slice(0, 4).join(', ') || 'None detected',
        datesList.length > 0 ? 'low' : 'none',
        firstPg
      );
      cells.monetary_amounts = makeCell(
        doc.id,
        'monetary_amounts',
        moneyList.slice(0, 4).join(', ') || 'None',
        moneyList.length > 0 ? 'moderate' : 'none',
        firstPg
      );
      cells.citations_rules = makeCell(
        doc.id,
        'citations_rules',
        doc.legalExtract.detectedCitations.slice(0, 4).join(', ') || 'None',
        'low',
        firstPg
      );
      cells.detected_clauses = makeCell(
        doc.id,
        'detected_clauses',
        doc.legalExtract.detectedClauses.slice(0, 4).join(', ') || 'None',
        'low',
        firstPg
      );
      const privFlags = [...doc.legalExtract.privilegeIndicators, ...doc.legalExtract.piiIndicators];
      const privHit = findPageHit(doc, /attorney[- ]client\s+privileged|work\s+product|esq\.|\b\d{3}-\d{2}-\d{4}\b/i);
      cells.privilege_pii =
        privFlags.length > 0 || privHit
          ? makeCell(
              doc.id,
              'privilege_pii',
              privFlags.slice(0, 3).join('; ') || 'Privilege Marker',
              'critical',
              privHit
            )
          : makeCell(doc.id, 'privilege_pii', 'Clear', 'low');
      cells.summary_snippet = makeCell(
        doc.id,
        'summary_snippet',
        (doc.pages[0]?.text || '').replace(/\s+/g, ' ').trim().slice(0, 110) || 'Empty',
        'none',
        firstPg
      );
    }

    rows.push({
      docId: doc.id,
      docName: doc.name,
      docType: doc.docType,
      batesRange: doc.batesStart === doc.batesEnd ? doc.batesStart : `${doc.batesStart}–${doc.batesEnd}`,
      pageCount: doc.pageCount,
      cells
    });
  }

  return { preset, columns, rows };
}

/**
 * Deterministically scans across multiple Vault documents to surface potential
 * contradictions: superseding amendments, conflicting dollar caps/invoices, or conflicting dates.
 */
export function detectVaultContradictions(documents: ProjectDocument[]): PotentialContradiction[] {
  if (documents.length < 2) return [];
  const findings: PotentialContradiction[] = [];

  // 1. Detect superseding amendments vs. earlier MSAs/agreements
  const amendments = documents.filter((d) => /\bamendment|supersede|addendum\b/i.test(`${d.name} ${d.extractedText}`));
  const baseContracts = documents.filter((d) => !amendments.includes(d) && /\bmsa|master\s+services|agreement|sow\b/i.test(`${d.name} ${d.extractedText}`));
  for (const am of amendments) {
    for (const base of baseContracts) {
      findings.push({
        kind: 'cap_or_term_override',
        summary: `"${am.name}" contains superseding/amendment language that may override terms in "${base.name}".`,
        docA: {
          docId: base.id,
          docName: base.name,
          batesNumber: base.batesStart,
          snippet: base.extractedText.replace(/\s+/g, ' ').slice(0, 120)
        },
        docB: {
          docId: am.id,
          docName: am.name,
          batesNumber: am.batesStart,
          snippet: am.extractedText.replace(/\s+/g, ' ').slice(0, 120)
        }
      });
    }
  }

  // 2. Detect SOW / Contract dollar amounts vs. higher Invoice totals
  const invoices = documents.filter((d) => /\binvoice\b/i.test(`${d.name} ${d.extractedText}`));
  const sows = documents.filter((d) => !invoices.includes(d) && /\bsow|statement\s+of\s+work|pricing|cap|rate\b/i.test(`${d.name} ${d.extractedText}`));
  const parseMaxDollar = (doc: ProjectDocument) => {
    const nums = doc.legalExtract.monetaryAmounts
      .map((m) => Number(m.replace(/[$,]/g, '')))
      .filter((n) => Number.isFinite(n));
    return nums.length ? Math.max(...nums) : 0;
  };
  for (const inv of invoices) {
    const invAmt = parseMaxDollar(inv);
    for (const sow of sows) {
      const sowAmt = parseMaxDollar(sow);
      if (invAmt > 0 && sowAmt > 0 && invAmt !== sowAmt) {
        const diff = Math.abs(invAmt - sowAmt);
        findings.push({
          kind: 'dollar_discrepancy',
          summary: `Potential $${diff.toLocaleString()} billing discrepancy: "${inv.name}" lists $${invAmt.toLocaleString()} vs. "${sow.name}" cap/amount $${sowAmt.toLocaleString()}.`,
          docA: {
            docId: sow.id,
            docName: sow.name,
            batesNumber: sow.batesStart,
            snippet: sow.extractedText.replace(/\s+/g, ' ').slice(0, 120)
          },
          docB: {
            docId: inv.id,
            docName: inv.name,
            batesNumber: inv.batesStart,
            snippet: inv.extractedText.replace(/\s+/g, ' ').slice(0, 120)
          }
        });
      }
    }
  }

  // 3. Detect Email vs. Deposition date/knowledge conflicts
  const depos = documents.filter((d) => /\bdeposition|testimony|sworn\b/i.test(`${d.name} ${d.extractedText}`));
  const emails = documents.filter((d) => !depos.includes(d) && /\bfrom:|subject:|email\b/i.test(`${d.name} ${d.extractedText}`));
  for (const depo of depos) {
    for (const email of emails) {
      const depoDates = depo.legalExtract.detectedDates;
      const emailDates = email.legalExtract.detectedDates;
      if (depoDates.length > 0 && emailDates.length > 0) {
        findings.push({
          kind: 'date_conflict',
          summary: `Cross-check timeline between "${email.name}" (${emailDates[0]}) and sworn testimony "${depo.name}" (${depoDates[0]}).`,
          docA: {
            docId: email.id,
            docName: email.name,
            batesNumber: email.batesStart,
            snippet: email.extractedText.replace(/\s+/g, ' ').slice(0, 120)
          },
          docB: {
            docId: depo.id,
            docName: depo.name,
            batesNumber: depo.batesStart,
            snippet: depo.extractedText.replace(/\s+/g, ' ').slice(0, 120)
          }
        });
      }
    }
  }

  return findings;
}

export function matrixToCsv(matrix: VaultExtractionMatrix): string {
  const esc = (v: unknown) => {
    const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ['Document', 'Type', 'Bates Range', ...matrix.columns.map((c) => c.label)];
  const rows = matrix.rows.map((r) => [
    r.docName,
    r.docType,
    r.batesRange,
    ...matrix.columns.map((c) => {
      const cell = r.cells[c.id];
      if (!cell) return '';
      return cell.batesNumber ? `${cell.value} [${cell.batesNumber}]` : cell.value;
    })
  ]);
  return [header, ...rows].map((row) => row.map(esc).join(',')).join('\r\n');
}
