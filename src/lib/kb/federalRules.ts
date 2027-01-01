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

/**
 * Extract explicit federal rule / statutory IDs named in a user query
 * (e.g., "FRCP 6(b)(2)" -> "frcp-6", "FRE 408" -> "fre-408", "28 U.S.C. § 1332" -> "usc-28-1332").
 */
export function extractExplicitRuleIds(query: string): string[] {
  const ids = new Set<string>();
  const low = query.toLowerCase();

  for (const m of low.matchAll(/\b(?:frcp|fed\.?\s*r\.?\s*civ\.?\s*p\.?)\s*(?:rule\s*)?(\d{1,2})\b/g)) {
    ids.add(`frcp-${m[1]}`);
  }
  for (const m of low.matchAll(/\b(?:fre|fed\.?\s*r\.?\s*evid\.?)\s*(?:rule\s*)?(\d{3,4})\b/g)) {
    ids.add(`fre-${m[1]}`);
  }
  for (const m of low.matchAll(/\b(?:frap|fed\.?\s*r\.?\s*app\.?\s*p\.?)\s*(?:rule\s*)?(\d{1,2})\b/g)) {
    ids.add(`frap-${m[1]}`);
  }
  for (const m of low.matchAll(/\brule\s+(\d{1,4})(?:\([a-z0-9]+\))*/g)) {
    const n = Number(m[1]);
    if (n >= 101 && n <= 1103) ids.add(`fre-${n}`);
    else if (n >= 1 && n <= 86) {
      ids.add(`frcp-${n}`);
      if (n <= 48) ids.add(`frap-${n}`);
    }
  }
  for (const m of low.matchAll(/\b(\d{1,2})\s*u\.?s\.?c\.?\s*§?\s*(\d{1,5})\b/g)) {
    ids.add(`usc-${m[1]}-${m[2]}`);
  }
  for (const m of low.matchAll(/\bucc\s*§?\s*(\d-\d{3})\b/g)) {
    ids.add(`ucc-${m[1]}`);
  }
  return Array.from(ids);
}

/**
 * Reorder a rule's keyProvisions so any provision matching an explicitly cited
 * subsection (e.g., "6(b)(2)", "12(h)(1)", "408(b)") appears first before slicing.
 */
export function prioritizeRuleProvisions(rule: FederalRuleEntry, query: string): string[] {
  if (!rule.keyProvisions?.length) return [];
  const subMatches = Array.from(
    query.toLowerCase().matchAll(/\b\d{1,4}(?:\([a-z0-9]+\))+|\([a-z]\)\(\d+\)/g)
  ).map((m) => m[0]);
  if (subMatches.length === 0) return rule.keyProvisions;
  return [...rule.keyProvisions].sort((a, b) => {
    const al = a.toLowerCase();
    const bl = b.toLowerCase();
    const aHit = subMatches.some((s) => al.includes(s)) ? 1 : 0;
    const bHit = subMatches.some((s) => bl.includes(s)) ? 1 : 0;
    return bHit - aHit;
  });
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

  const explicitIds = new Set(extractExplicitRuleIds(raw));
  const subTokens = Array.from(
    raw.matchAll(/\b\d{1,4}(?:\([a-z0-9]+\))+|\([a-z]\)\(\d+\)/g)
  ).map((m) => m[0]);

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

    if (explicitIds.has(r.id.toLowerCase())) score += 50;
    if (subTokens.some((st) => hay.includes(st))) score += 18;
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
