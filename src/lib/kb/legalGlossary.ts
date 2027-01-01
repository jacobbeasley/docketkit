import type { LegalGlossaryDataset, LegalGlossaryEntry } from '../types/legal';

export const GLOSSARY_ATTRIBUTION =
  'U.S. Courts Glossary of Legal Terms (Public Domain) & The Indigo Book Citation Reference (CC0 1.0 Public Domain).';

let cachedDataset: LegalGlossaryDataset | null = null;
let inflightPromise: Promise<LegalGlossaryDataset> | null = null;

export function setLegalGlossaryDatasetForTests(dataset: LegalGlossaryDataset | null): void {
  cachedDataset = dataset;
  inflightPromise = null;
}

export function getCachedLegalGlossary(): LegalGlossaryDataset | null {
  return cachedDataset;
}

export function getCachedGlossaryById(id: string): LegalGlossaryEntry | undefined {
  return cachedDataset?.entries.find((e) => e.id === id);
}

export async function loadLegalGlossaryDataset(): Promise<LegalGlossaryDataset> {
  if (cachedDataset) return cachedDataset;
  if (inflightPromise) return inflightPromise;

  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  const url = `${base.replace(/\/?$/, '/')}data/legal-glossary.json?v=${encodeURIComponent(buildId)}`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Legal Glossary KB`);
      const data = (await res.json()) as LegalGlossaryDataset;
      cachedDataset = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function searchLegalGlossaryInMemory(
  dataset: LegalGlossaryDataset,
  query: string,
  limit = 5
): LegalGlossaryEntry[] {
  const raw = query.trim().toLowerCase();
  if (!raw) return dataset.entries.slice(0, limit);

  const tokens = raw
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length >= 2);

  const scored: Array<{ entry: LegalGlossaryEntry; score: number }> = [];
  for (const e of dataset.entries) {
    let score = 0;
    const termLow = e.term.toLowerCase();
    const hay = [e.id, e.term, ...e.aliases, e.definition, e.exampleOrFormat ?? '']
      .join(' ')
      .toLowerCase();

    if (termLow === raw || e.id.toLowerCase() === raw) score += 24;
    else if (termLow.includes(raw)) score += 14;
    for (const al of e.aliases) {
      if (al.toLowerCase().includes(raw) || raw.includes(al.toLowerCase())) score += 10;
    }
    for (const tok of tokens) {
      if (termLow.includes(tok)) score += 5;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) scored.push({ entry: e, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term));
  return scored.slice(0, limit).map((s) => s.entry);
}

export async function lookupLegalGlossary(
  query: string,
  limit = 4
): Promise<{ attribution: string; matches: LegalGlossaryEntry[] }> {
  const ds = await loadLegalGlossaryDataset();
  return {
    attribution: ds.attribution || GLOSSARY_ATTRIBUTION,
    matches: searchLegalGlossaryInMemory(ds, query, limit)
  };
}
