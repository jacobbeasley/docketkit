import type {
  ContractPracticeDomain,
  StateContractNotesDataset,
  StatePracticeAppendix,
  StatePracticeCaseRef,
  StatePracticeNoteEntry,
  StatePracticeStatuteRef
} from '../types/legal';

export const STATE_CONTRACT_NOTES_ATTRIBUTION =
  'DocketKit 51-Jurisdiction State Practice Notes & Case Law Appendix (Apache-2.0 educational legal commentary — reference only, excluded from rendered contract text).';

export const CONTRACT_DOMAIN_LABELS: Record<ContractPracticeDomain, string> = {
  commercial_tech: 'Commercial & Technology Contracts',
  ip_creator_media: 'Intellectual Property, Creator & Media Law',
  corporate_ma: 'Corporate, LLC & M&A Governance',
  employment_hr: 'Employment, Contractors & HR',
  residential_leasing: 'Residential Leasing & Landlord-Tenant',
  commercial_real_estate: 'Commercial Real Estate & Property Operations',
  real_estate_sales_deeds: 'Real Estate Sales, Deeds, Financing & Construction',
  family_estate: 'Family Law & Estate Planning',
  personal_finance_waivers: 'Personal Finance, Lending, Bills of Sale & Waivers',
  litigation_discovery: 'Litigation, Discovery, Notices & Compliance'
};

let cachedDataset: StateContractNotesDataset | null = null;
let inflightPromise: Promise<StateContractNotesDataset> | null = null;

export function setStateContractNotesDatasetForTests(
  dataset: StateContractNotesDataset | null
): void {
  cachedDataset = dataset;
  inflightPromise = null;
}

export function getCachedStateContractNotes(): StateContractNotesDataset | null {
  return cachedDataset;
}

export async function loadStateContractNotesDataset(): Promise<StateContractNotesDataset> {
  if (cachedDataset) return cachedDataset;
  if (inflightPromise) return inflightPromise;

  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  const url = `${base.replace(/\/?$/, '/')}data/state-contract-notes.json?v=${encodeURIComponent(buildId)}`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading State Contract Practice Notes`);
      const data = (await res.json()) as StateContractNotesDataset;
      cachedDataset = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

function dedupeStatutes(items: StatePracticeStatuteRef[]): StatePracticeStatuteRef[] {
  const seen = new Set<string>();
  const out: StatePracticeStatuteRef[] = [];
  for (const item of items) {
    const key = item.citation.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function dedupeCases(items: StatePracticeCaseRef[]): StatePracticeCaseRef[] {
  const seen = new Set<string>();
  const out: StatePracticeCaseRef[] = [];
  for (const item of items) {
    const key = item.caseName.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item.trim());
  }
  return out;
}

/**
 * Resolves the secondary "State Practice Notes & Case Law" appendix for any
 * (templateId × stateCode) pair. Strictly excluded from rendered contract text.
 */
export function resolveStatePracticeAppendix(
  templateId: string,
  stateCode: string,
  stateName: string,
  dataset: StateContractNotesDataset | null | undefined
): StatePracticeAppendix | undefined {
  if (!dataset) return undefined;
  const st = stateCode.trim().toUpperCase();
  const domain = dataset.templateDomainMap[templateId];
  if (!domain) return undefined;

  const domainNote: StatePracticeNoteEntry | undefined = dataset.domainStateNotes[domain]?.[st];
  if (!domainNote) return undefined;

  const spotlight = dataset.templateSpotlights?.[templateId]?.[st];

  const keyStatutes = dedupeStatutes([
    ...(spotlight?.keyStatutes ?? []),
    ...(domainNote.keyStatutes ?? [])
  ]);
  const landmarkCases = dedupeCases([
    ...(spotlight?.landmarkCases ?? []),
    ...(domainNote.landmarkCases ?? [])
  ]);
  const draftingTraps = dedupeStrings([
    ...(spotlight?.draftingTraps ?? []),
    ...(domainNote.draftingTraps ?? [])
  ]);

  return {
    domain,
    domainLabel: CONTRACT_DOMAIN_LABELS[domain] ?? domain,
    stateCode: st,
    stateName,
    summary: domainNote.summary,
    templateSpotlight: spotlight,
    keyStatutes,
    landmarkCases,
    draftingTraps,
    excludedFromContractNotice:
      'Reference commentary only — explains the state statutes, past case law, and drafting traps factored into this template. Automatically excluded from the contract preview, Word (.doc), Markdown (.md), and Project Studio drafts.'
  };
}

/**
 * Formats the secondary appendix as standalone Markdown (e.g. for Copy Practice Notes).
 */
export function formatStatePracticeAppendixMarkdown(appendix: StatePracticeAppendix): string {
  const lines: string[] = [
    `# ${appendix.stateName} (${appendix.stateCode}) Practice Notes & Case Law — ${appendix.domainLabel}`,
    '',
    `> **REFERENCE ONLY (NOT PART OF CONTRACT):** ${appendix.excludedFromContractNotice}`,
    ''
  ];

  if (appendix.templateSpotlight?.summary) {
    lines.push('## Template-Specific State Spotlight', appendix.templateSpotlight.summary, '');
  }

  lines.push('## State Law Overview', appendix.summary, '');

  if (appendix.keyStatutes.length > 0) {
    lines.push('## Controlling State Statutes');
    for (const s of appendix.keyStatutes) {
      lines.push(`- **${s.citation}:** ${s.rule}`);
    }
    lines.push('');
  }

  if (appendix.landmarkCases.length > 0) {
    lines.push('## Key State Case Law');
    for (const c of appendix.landmarkCases) {
      lines.push(`- ***${c.caseName}*** (${c.citation}): ${c.holding}`);
    }
    lines.push('');
  }

  if (appendix.draftingTraps.length > 0) {
    lines.push('## Drafting Traps Factored Into This Template');
    for (const t of appendix.draftingTraps) {
      lines.push(`- ${t}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
