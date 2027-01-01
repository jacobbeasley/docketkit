import type { StateLawDataset, StateLawProfile } from '../types/legal';

export const STATE_LAW_ATTRIBUTION =
  'DocketKit 50-State + D.C. Reference (educational baseline linking to official state .gov portals; verify current codified statutes before filing or relying).';

let cachedDataset: StateLawDataset | null = null;
let inflightPromise: Promise<StateLawDataset> | null = null;

export function setStateLawDatasetForTests(dataset: StateLawDataset | null): void {
  cachedDataset = dataset;
  inflightPromise = null;
}

export function getCachedStateLawDataset(): StateLawDataset | null {
  return cachedDataset;
}

export function getCachedStateLawByCode(codeOrId: string): StateLawProfile | undefined {
  if (!cachedDataset || !codeOrId) return undefined;
  const norm = codeOrId.trim().toUpperCase().replace(/^STATE-/, '');
  return cachedDataset.states.find(
    (s) => s.stateCode.toUpperCase() === norm || s.stateName.toUpperCase() === norm
  );
}

export async function loadStateLawDataset(): Promise<StateLawDataset> {
  if (cachedDataset) return cachedDataset;
  if (inflightPromise) return inflightPromise;

  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  const url = `${base.replace(/\/?$/, '/')}data/state-law.json?v=${encodeURIComponent(buildId)}`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading State Law KB`);
      const data = (await res.json()) as StateLawDataset;
      cachedDataset = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export async function getStateLawByCode(codeOrName: string): Promise<StateLawProfile | null> {
  const ds = await loadStateLawDataset();
  const norm = codeOrName.trim().toUpperCase().replace(/^STATE-/, '');
  if (!norm) return null;
  return (
    ds.states.find(
      (s) =>
        s.stateCode.toUpperCase() === norm ||
        s.stateName.toUpperCase() === norm ||
        s.id.toUpperCase() === `STATE-${norm}`
    ) ?? null
  );
}

export function searchStateLawInMemory(
  dataset: StateLawDataset,
  query: string,
  limit = 5
): StateLawProfile[] {
  const raw = query.trim().toLowerCase();
  if (!raw) return dataset.states.slice(0, limit);

  const exact = dataset.states.find(
    (s) => s.stateCode.toLowerCase() === raw || s.stateName.toLowerCase() === raw
  );
  if (exact) return [exact];

  const tokens = raw
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length >= 2);

  const scored: Array<{ state: StateLawProfile; score: number }> = [];
  for (const st of dataset.states) {
    let score = 0;
    const hay = [
      st.stateCode,
      st.stateName,
      st.federalCircuit,
      st.courtSystem.trialCourt,
      st.courtSystem.smallClaimsLimit,
      st.civilProcedure.proceduralCode,
      st.civilProcedure.comparativeFaultRule,
      st.civilProcedure.comparativeFaultSummary,
      st.civilProcedure.antiSlappStrength,
      st.civilProcedure.antiSlappSummary,
      st.contractsAndEmployment.nonCompeteStatus,
      st.contractsAndEmployment.nonCompeteSummary,
      st.contractsAndEmployment.workerClassificationStandard,
      st.contractsAndEmployment.workerClassificationSummary,
      st.privacyEvidenceAndConsumer.recordingConsent,
      st.privacyEvidenceAndConsumer.recordingConsentSummary,
      st.privacyEvidenceAndConsumer.comprehensivePrivacyLaw,
      st.privacyEvidenceAndConsumer.udapStatute,
      st.realEstateAndLandlordTenant.securityDepositCap,
      st.realEstateAndLandlordTenant.securityDepositReturnDays,
      st.statutesOfLimitations.writtenContract,
      st.statutesOfLimitations.personalInjury,
      ...st.statutesOfLimitations.citations
    ]
      .join(' ')
      .toLowerCase();

    if (st.stateName.toLowerCase().includes(raw)) score += 20;
    if (hay.includes(raw)) score += 12;

    for (const tok of tokens) {
      if (tok === st.stateCode.toLowerCase()) score += 18;
      if (tok === st.stateName.toLowerCase()) score += 18;
      if (hay.includes(tok)) score += 3;
    }

    if (score > 0) {
      scored.push({ state: st, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.state.stateName.localeCompare(b.state.stateName));
  return scored.slice(0, limit).map((s) => s.state);
}

export async function lookupStateLaw(
  query: string,
  limit = 4
): Promise<{ attribution: string; matches: StateLawProfile[] }> {
  const ds = await loadStateLawDataset();
  return {
    attribution: ds.attribution || STATE_LAW_ATTRIBUTION,
    matches: searchStateLawInMemory(ds, query, limit)
  };
}

export function buildDuckDuckGoStateSearchUrl(state: StateLawProfile, topic: string): string {
  const domainPart =
    state.officialDomains.length > 0
      ? `(${state.officialDomains.slice(0, 2).map((d) => `site:${d}`).join(' OR ')}) `
      : '';
  const q = `${domainPart}${state.stateName} ${topic}`.trim();
  return `https://duckduckgo.com/?q=${encodeURIComponent(q)}`;
}
