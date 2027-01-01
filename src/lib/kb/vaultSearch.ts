import type { ProjectDocument } from '../types/legal';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'all', 'any', 'can', 'shall', 'may',
  'will', 'into', 'upon', 'under', 'such', 'other', 'than', 'then', 'when'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s$-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export interface VaultSearchHit {
  docId: string;
  docName: string;
  docType: string;
  pageNumber: number;
  batesNumber: string;
  citationToken: string;
  score: number;
  excerpt: string;
  matchedTerms: string[];
}

function buildExcerpt(pageText: string, queryLower: string, tokens: string[], maxLen = 420): string {
  const low = pageText.toLowerCase();
  let anchor = queryLower ? low.indexOf(queryLower) : -1;
  if (anchor === -1) {
    for (const t of tokens) {
      const idx = low.indexOf(t);
      if (idx !== -1) {
        anchor = idx;
        break;
      }
    }
  }
  if (anchor === -1) anchor = 0;
  const start = Math.max(0, anchor - Math.floor(maxLen * 0.35));
  const end = Math.min(pageText.length, start + maxLen);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < pageText.length ? '…' : '';
  return `${prefix}${pageText.slice(start, end).replace(/\s+/g, ' ').trim()}${suffix}`;
}

/**
 * Deterministic BM25 + exact-phrase + Bates-number search across every page of
 * every uploaded discovery exhibit in the active Project Vault.
 */
export function searchProjectVaultDocuments(
  documents: ProjectDocument[],
  query: string,
  options?: { docType?: string; limit?: number }
): VaultSearchHit[] {
  const limit = Math.max(1, Math.min(15, options?.limit ?? 6));
  const raw = query.trim();
  const rawLower = raw.toLowerCase();
  if (!raw || documents.length === 0) return [];

  let filtered = documents;
  if (options?.docType && options.docType !== 'all') {
    const narrow = documents.filter((d) => d.docType === options.docType);
    // Graceful fallback when a contract/memo was uploaded under a generic exhibit/other docType
    if (narrow.length > 0) filtered = narrow;
  }

  const pageRecords: Array<{
    doc: ProjectDocument;
    pageNumber: number;
    batesNumber: string;
    text: string;
    freq: Map<string, number>;
    len: number;
  }> = [];

  for (const doc of filtered) {
    for (const pg of doc.pages) {
      const toks = tokenize(pg.text);
      const freq = new Map<string, number>();
      for (const t of toks) {
        freq.set(t, (freq.get(t) ?? 0) + 1);
      }
      pageRecords.push({
        doc,
        pageNumber: pg.pageNumber,
        batesNumber: pg.batesNumber,
        text: pg.text,
        freq,
        len: toks.length || 1
      });
    }
  }

  if (pageRecords.length === 0) return [];

  const avgLen = pageRecords.reduce((s, r) => s + r.len, 0) / pageRecords.length;
  const dfMap = new Map<string, number>();
  for (const rec of pageRecords) {
    for (const tok of rec.freq.keys()) {
      dfMap.set(tok, (dfMap.get(tok) ?? 0) + 1);
    }
  }

  const queryTokens = tokenize(raw);
  const N = pageRecords.length;
  const k1 = 1.5;
  const b = 0.75;

  const hits: VaultSearchHit[] = [];
  for (const rec of pageRecords) {
    let score = 0;
    const matchedTerms: string[] = [];

    // Direct Bates number match
    if (rec.batesNumber.toLowerCase() === rawLower || rawLower.includes(rec.batesNumber.toLowerCase())) {
      score += 35;
      matchedTerms.push(rec.batesNumber);
    }

    // Exact phrase match inside page text
    if (rawLower.length >= 3 && rec.text.toLowerCase().includes(rawLower)) {
      score += 14;
    }

    // Document name boost
    if (rec.doc.name.toLowerCase().includes(rawLower)) {
      score += 6;
    }

    for (const tok of queryTokens) {
      const tf = rec.freq.get(tok) ?? 0;
      if (tf > 0) {
        matchedTerms.push(tok);
        const df = dfMap.get(tok) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * rec.len) / avgLen)));
      }
    }

    if (score > 0.2) {
      hits.push({
        docId: rec.doc.id,
        docName: rec.doc.name,
        docType: rec.doc.docType,
        pageNumber: rec.pageNumber,
        batesNumber: rec.batesNumber,
        citationToken: `[[doc:${rec.doc.id}:p${rec.pageNumber}]]`,
        score: Number(score.toFixed(2)),
        excerpt: buildExcerpt(rec.text, rawLower, queryTokens),
        matchedTerms: Array.from(new Set(matchedTerms))
      });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.batesNumber.localeCompare(b.batesNumber));
  return hits.slice(0, limit);
}
