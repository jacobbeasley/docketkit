import type {
  CommercialClauseEntry,
  LegalTemplateEntry,
  TemplatesClausesDataset
} from '../types/legal';

export const TEMPLATES_ATTRIBUTION =
  'DocketKit Open Legal Templates & Commercial Clause Playbook (Apache-2.0 clean-room educational templates — customize and review with licensed counsel for governing jurisdiction).';

let cachedDataset: TemplatesClausesDataset | null = null;
let inflightPromise: Promise<TemplatesClausesDataset> | null = null;

export function setTemplatesClausesDatasetForTests(
  dataset: TemplatesClausesDataset | null
): void {
  cachedDataset = dataset;
  inflightPromise = null;
}

export function getCachedTemplatesClauses(): TemplatesClausesDataset | null {
  return cachedDataset;
}

export function getCachedTemplateById(id: string): LegalTemplateEntry | undefined {
  return cachedDataset?.templates.find((t) => t.id === id);
}

export function getCachedClauseById(id: string): CommercialClauseEntry | undefined {
  return cachedDataset?.clauses.find((c) => c.id === id);
}

export async function loadTemplatesClausesDataset(): Promise<TemplatesClausesDataset> {
  if (cachedDataset) return cachedDataset;
  if (inflightPromise) return inflightPromise;

  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  const url = `${base.replace(/\/?$/, '/')}data/templates-clauses.json?v=${encodeURIComponent(buildId)}`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Templates & Clauses KB`);
      const data = (await res.json()) as TemplatesClausesDataset;
      cachedDataset = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function searchTemplatesAndClausesInMemory(
  dataset: TemplatesClausesDataset,
  query: string,
  options?: { kind?: 'template' | 'clause' | 'all'; limit?: number }
): Array<LegalTemplateEntry | CommercialClauseEntry> {
  const limit = options?.limit ?? 6;
  const kind = options?.kind ?? 'all';
  const raw = query.trim().toLowerCase();

  const pool: Array<LegalTemplateEntry | CommercialClauseEntry> = [
    ...(kind === 'all' || kind === 'template' ? dataset.templates : []),
    ...(kind === 'all' || kind === 'clause' ? dataset.clauses : [])
  ];
  if (!raw) return pool.slice(0, limit);

  const tokens = raw
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length >= 2);

  const scored: Array<{ item: LegalTemplateEntry | CommercialClauseEntry; score: number }> = [];
  for (const item of pool) {
    let score = 0;
    const titleLow = item.title.toLowerCase();
    const hay =
      item.kind === 'template'
        ? [item.id, item.title, item.category, ...item.aliases, item.summary].join(' ').toLowerCase()
        : [
            item.id,
            item.title,
            item.pillar,
            ...item.aliases,
            item.summary,
            ...item.riskSignals
          ]
            .join(' ')
            .toLowerCase();

    if (item.id.toLowerCase() === raw || titleLow.includes(raw)) score += 18;
    for (const al of item.aliases) {
      const a = al.toLowerCase();
      if (raw.includes(a) || a.includes(raw)) score += 12;
    }
    for (const tok of tokens) {
      if (titleLow.includes(tok)) score += 5;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export async function searchTemplatesAndClauses(
  query: string,
  options?: { kind?: 'template' | 'clause' | 'all'; limit?: number }
): Promise<{ attribution: string; matches: Array<LegalTemplateEntry | CommercialClauseEntry> }> {
  const ds = await loadTemplatesClausesDataset();
  return {
    attribution: ds.attribution || TEMPLATES_ATTRIBUTION,
    matches: searchTemplatesAndClausesInMemory(ds, query, options)
  };
}

export async function getTemplateOrClauseById(
  id: string
): Promise<LegalTemplateEntry | CommercialClauseEntry | null> {
  const ds = await loadTemplatesClausesDataset();
  const norm = id.trim().toLowerCase();
  return (
    ds.templates.find((t) => t.id.toLowerCase() === norm) ??
    ds.clauses.find((c) => c.id.toLowerCase() === norm) ??
    null
  );
}

export function renderTemplateWithVariables(
  template: LegalTemplateEntry,
  values: Record<string, string>
): string {
  let out = template.templateMarkdown;
  for (const v of template.variables) {
    const val = values[v.key]?.trim();
    const replacement = val ? val : `[${v.label.toUpperCase()}]`;
    out = out.replace(new RegExp(`\\{\\{\\s*${v.key}\\s*\\}\\}`, 'g'), replacement);
  }
  return out;
}
