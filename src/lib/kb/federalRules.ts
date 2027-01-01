import type { FederalRuleEntry, FederalRulesDataset } from '../types/legal';

export const FEDERAL_RULES_ATTRIBUTION =
  'U.S. Federal Rules & Statutory Anchors (U.S. Government Public Domain, 17 U.S.C. § 105). Verify current amendments at uscourts.gov and uscode.house.gov.';

let cachedDataset: FederalRulesDataset | null = null;
let inflightPromise: Promise<FederalRulesDataset> | null = null;

export function setFederalRulesDatasetForTests(dataset: FederalRulesDataset | null): void {
  cachedDataset = dataset;
  inflightPromise = null;
}

export function getCachedFederalRules(): FederalRulesDataset | null {
  return cachedDataset;
}

export function getCachedFederalRuleById(id: string): FederalRuleEntry | undefined {
  return cachedDataset?.rules.find((r) => r.id === id);
}

export async function loadFederalRulesDataset(): Promise<FederalRulesDataset> {
  if (cachedDataset) return cachedDataset;
  if (inflightPromise) return inflightPromise;

  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  const url = `${base.replace(/\/?$/, '/')}data/federal-rules.json?v=${encodeURIComponent(buildId)}`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Federal Rules KB`);
      const data = (await res.json()) as FederalRulesDataset;
      cachedDataset = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function searchFederalRulesInMemory(
  dataset: FederalRulesDataset,
  query: string,
  options?: { ruleSet?: FederalRuleEntry['ruleSet']; limit?: number }
): FederalRuleEntry[] {
  const limit = options?.limit ?? 5;
  const raw = query.trim().toLowerCase();
  let pool = dataset.rules;
  if (options?.ruleSet) {
    pool = pool.filter((r) => r.ruleSet === options.ruleSet);
  }
  if (!raw) return pool.slice(0, limit);

  const tokens = raw
    .replace(/[^a-z0-9.\s()-]/g, ' ')
    .split(/[\s]+/)
    .filter((t) => t.length >= 2);

  const scored: Array<{ rule: FederalRuleEntry; score: number }> = [];
  for (const r of pool) {
    let score = 0;
    const rn = r.ruleNumber.toLowerCase();
    const title = r.title.toLowerCase();
    const hay = [
      r.id,
      r.ruleSet,
      r.ruleNumber,
      r.title,
      ...r.aliases,
      r.summary,
      ...r.keyProvisions,
      ...(r.deadlineTriggers ?? [])
    ]
      .join(' ')
      .toLowerCase();

    if (rn === raw || r.id.toLowerCase() === raw) score += 30;
    if (rn.includes(raw) || raw.includes(rn)) score += 16;
    if (title.includes(raw)) score += 14;
    for (const alias of r.aliases) {
      const al = alias.toLowerCase();
      if (al === raw || raw.includes(al) || al.includes(raw)) score += 12;
    }
    for (const tok of tokens) {
      if (rn.includes(tok)) score += 6;
      if (title.includes(tok)) score += 4;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) scored.push({ rule: r, score });
  }

  scored.sort((a, b) => b.score - a.score || a.rule.ruleNumber.localeCompare(b.rule.ruleNumber));
  return scored.slice(0, limit).map((s) => s.rule);
}

export async function searchFederalRules(
  query: string,
  options?: { ruleSet?: FederalRuleEntry['ruleSet']; limit?: number }
): Promise<{ attribution: string; matches: FederalRuleEntry[] }> {
  const ds = await loadFederalRulesDataset();
  return {
    attribution: ds.attribution || FEDERAL_RULES_ATTRIBUTION,
    matches: searchFederalRulesInMemory(ds, query, options)
  };
}

export async function getFederalRuleById(id: string): Promise<FederalRuleEntry | null> {
  const ds = await loadFederalRulesDataset();
  const norm = id.trim().toLowerCase();
  return (
    ds.rules.find(
      (r) => r.id.toLowerCase() === norm || r.ruleNumber.toLowerCase() === norm
    ) ?? null
  );
}
