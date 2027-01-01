import type { ParsedLegalExtract } from '../types/legal';

const CLAUSE_SIGNATURES: Array<{ label: string; regex: RegExp }> = [
  { label: 'Indemnification', regex: /\bindemnif(?:y|ication|ied|ying)|hold\s+harmless\b/i },
  { label: 'Limitation of Liability', regex: /\blimitation\s+of\s+liability|aggregate\s+liability|consequential\s+damages|indirect\s+damages\b/i },
  { label: 'Confidentiality / NDA', regex: /\bconfidential(?:ity|\s+information)|non-?disclosure|receiving\s+party\b/i },
  { label: 'IP Ownership / Assignment', regex: /\bintellectual\s+property|work\s+made\s+for\s+hire|hereby\s+assigns?\s+all\s+right\b/i },
  { label: 'Arbitration / Dispute Resolution', regex: /\bbinding\s+arbitration|jams|american\s+arbitration\s+association|class\s+action\s+waiver|waive\s+(?:any\s+)?right\s+to\s+(?:a\s+)?jury\b/i },
  { label: 'Governing Law / Venue', regex: /\bgoverning\s+law|choice\s+of\s+law|exclusive\s+jurisdiction|venue\s+shall\s+be\b/i },
  { label: 'Termination / Auto-Renewal', regex: /\bauto(?:matic(?:ally)?)?[- ]?renew|termination\s+for\s+(?:cause|convenience)|cure\s+period\b/i },
  { label: 'Non-Compete / Non-Solicit', regex: /\bnon-?compet(?:e|ition)|non-?solicit(?:ation)?|covenant\s+not\s+to\s+compete\b/i },
  { label: 'Force Majeure', regex: /\bforce\s+majeure|acts?\s+of\s+god\b/i },
  { label: 'Warranties & Disclaimers', regex: /\bas[- ]is|merchantability|fitness\s+for\s+a\s+particular\s+purpose|disclaimer\s+of\s+warrant(?:y|ies)\b/i },
  { label: 'Data Privacy / Security', regex: /\bpersonal\s+data|data\s+processing\s+addendum|security\s+breach|ccpa|gdpr|hipaa\b/i },
  { label: 'Assignment / Change of Control', regex: /\bchange\s+of\s+control|may\s+not\s+assign|assignment\s+without\s+(?:prior\s+)?written\s+consent\b/i }
];

const PRIVILEGE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Attorney-Client Privileged Header', regex: /\battorney[- ]client\s+privileg(?:e|ed)\b/i },
  { label: 'Attorney Work Product Marker', regex: /\b(?:attorney\s+)?work\s+product\b/i },
  { label: 'Privileged & Confidential Marker', regex: /\bprivileged\s+(?:&|and)\s+confidential\b/i },
  { label: 'Rule 408 Settlement Communication', regex: /\b(?:fre|rule)\s*408|for\s+settlement\s+purposes\s+only\b/i }
];

const PII_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'SSN-like pattern', regex: /\b\d{3}-\d{2}-\d{4}\b/ },
  { label: 'EIN / Tax ID pattern', regex: /\b(?:ein|tax\s*id)\s*[:#]?\s*\d{2}-\d{7}\b/i },
  { label: 'Bank/Routing Number marker', regex: /\b(?:routing\s+(?:number|#)|account\s+(?:number|#))\s*[:#]?\s*\d{6,17}\b/i }
];

function uniqueCapped(items: string[], max: number): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of items) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Deterministically parses dates, dollar figures, section headings, defined terms,
 * commercial clauses, statutory/case citations, and privilege/PII indicators from
 * uploaded contracts, pleadings, correspondence, or discovery exhibits — 100% client-side.
 */
export function parseLegalDocumentText(rawText: string): ParsedLegalExtract {
  const text = rawText.replace(/\r\n/g, '\n');

  // 1. Dates (ISO, US numeric, Month DD, YYYY)
  const dateMatches: string[] = [];
  const dateRegex =
    /\b(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})\b/g;
  for (const m of text.matchAll(dateRegex)) {
    dateMatches.push(m[0]);
  }
  const detectedDates = uniqueCapped(dateMatches, 25);

  // 2. Monetary amounts
  const moneyMatches: string[] = [];
  const moneyRegex =
    /(?:\$|USD\s*)\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?(?:\s*(?:million|billion|thousand|M|K))?\b/gi;
  for (const m of text.matchAll(moneyRegex)) {
    moneyMatches.push(m[0]);
  }
  const monetaryAmounts = uniqueCapped(moneyMatches, 20);

  // 3. Section / Article headings
  const headingMatches: string[] = [];
  const lines = text.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length < 4 || line.length > 110) continue;
    if (
      /^(?:ARTICLE|SECTION|EXHIBIT|SCHEDULE|COUNT|CLAIM|CAUSE\s+OF\s+ACTION)\s+[IVX0-9A-Z]+(?:\.[0-9]+)?\b/i.test(
        line
      ) ||
      /^\d+(?:\.\d+){0,2}\.?\s+[A-Z][A-Za-z0-9\s,&/-]{3,70}$/.test(line)
    ) {
      headingMatches.push(line);
    }
  }
  const sectionHeadings = uniqueCapped(headingMatches, 24);

  // 4. Defined terms ("Term" means / hereinafter)
  const termMatches: string[] = [];
  const definedRegex = /["“]([A-Z][A-Za-z0-9\s/-]{1,42})["”]\s+(?:means|shall\s+mean|refers\s+to|has\s+the\s+meaning)/g;
  for (const m of text.matchAll(definedRegex)) {
    termMatches.push(m[1]);
  }
  const definedTerms = uniqueCapped(termMatches, 20);

  // 5. Commercial clauses
  const detectedClauses = CLAUSE_SIGNATURES.filter((c) => c.regex.test(text)).map((c) => c.label);

  // 6. Citations (U.S.C., CFR, FRCP, FRE, Bluebook federal/supreme cases)
  const citeMatches: string[] = [];
  const citePatterns = [
    /\b\d+\s+U\.S\.C\.\s*§+\s*\d+[a-z0-9()-]*/gi,
    /\b\d+\s+C\.F\.R\.\s*§+\s*\d+(?:\.\d+)?[a-z0-9()-]*/gi,
    /\b(?:Fed\.\s*R\.\s*(?:Civ\.|Evid\.|App\.)\s*P\.|FRCP|FRE|FRAP)\s*(?:Rule\s+)?\d+[a-z0-9()]*/gi,
    /\b[A-Z][A-Za-z0-9.&'-]+\s+v\.\s+[A-Z][A-Za-z0-9.&'-]+,\s*\d+\s+(?:U\.S\.|S\.\s*Ct\.|F\.(?:2d|3d|4th|Supp\.(?:\s*(?:2d|3d))?))\s+\d+/g
  ];
  for (const rx of citePatterns) {
    for (const m of text.matchAll(rx)) {
      citeMatches.push(m[0]);
    }
  }
  const detectedCitations = uniqueCapped(citeMatches, 20);

  // 7. Privilege & PII indicators
  const privilegeIndicators = PRIVILEGE_PATTERNS.filter((p) => p.regex.test(text)).map(
    (p) => p.label
  );
  const piiIndicators = PII_PATTERNS.filter((p) => p.regex.test(text)).map((p) => p.label);

  const summaryLines: string[] = [];
  if (detectedClauses.length > 0) {
    summaryLines.push(`Clauses detected (${detectedClauses.length}): ${detectedClauses.slice(0, 8).join(', ')}`);
  }
  if (detectedDates.length > 0) {
    summaryLines.push(`Dates detected (${detectedDates.length}): ${detectedDates.slice(0, 6).join(', ')}`);
  }
  if (monetaryAmounts.length > 0) {
    summaryLines.push(`Dollar figures (${monetaryAmounts.length}): ${monetaryAmounts.slice(0, 6).join(', ')}`);
  }
  if (detectedCitations.length > 0) {
    summaryLines.push(`Legal citations (${detectedCitations.length}): ${detectedCitations.slice(0, 5).join('; ')}`);
  }
  if (privilegeIndicators.length > 0) {
    summaryLines.push(`PRIVILEGE MARKERS: ${privilegeIndicators.join(', ')}`);
  }
  if (piiIndicators.length > 0) {
    summaryLines.push(`PII DETECTED: ${piiIndicators.join(', ')}`);
  }

  return {
    detectedDates,
    monetaryAmounts,
    sectionHeadings,
    definedTerms,
    detectedClauses,
    detectedCitations,
    privilegeIndicators,
    piiIndicators,
    summaryLines
  };
}
