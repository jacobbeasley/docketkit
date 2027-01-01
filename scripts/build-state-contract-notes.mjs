#!/usr/bin/env node
/**
 * Compiles and strictly validates DocketKit's 9 domain-level 51-state
 * Practice Notes & Case Law dossiers into `public/data/state-contract-notes.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NOTES_DIR = path.join(ROOT, 'data-sources', 'contract-notes');
const TEMPLATES_PATH = path.join(ROOT, 'public', 'data', 'templates-clauses.json');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'state-contract-notes.json');

const ALL_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL',
  'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME',
  'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
  'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

const EXPECTED_FILES = [
  'commercial-tech.json',
  'ip-creator-media.json',
  'corporate-ma.json',
  'employment-hr.json',
  'residential-leasing.json',
  'commercial-real-estate.json',
  'real-estate-sales-deeds.json',
  'family-estate.json',
  'personal-finance-waivers.json',
  'litigation-discovery.json'
];

const BAD_PLACEHOLDER_RE = /(?:\b(?:TBD|TODO)\b|\[(?:INSERT|PLACEHOLDER|CITATION|TBD|TODO)[^\]]*\]|\bv\.\s*Doe\b|123\s+F\.3d\s+456)/i;

function normalizeForDupCheck(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\b(?:alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|district of columbia|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming)\b/g, 'STATE')
    .replace(/\s+/g, ' ')
    .trim();
}

const templatesData = JSON.parse(fs.readFileSync(TEMPLATES_PATH, 'utf8'));
const validTemplateIds = new Set(templatesData.templates.map((t) => t.id));

const templateDomainMap = {};
const domainStateNotes = {};
const templateSpotlights = {};
const errors = [];

for (const fileName of EXPECTED_FILES) {
  const fullPath = path.join(NOTES_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing domain file: ${fileName}`);
    continue;
  }
  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const domain = raw.domain;
  if (!domain || typeof domain !== 'string') {
    errors.push(`${fileName}: missing domain key`);
    continue;
  }
  if (!Array.isArray(raw.templateIds) || raw.templateIds.length === 0) {
    errors.push(`${fileName}: missing templateIds array`);
  } else {
    for (const tid of raw.templateIds) {
      if (!validTemplateIds.has(tid)) {
        errors.push(`${fileName}: unknown templateId "${tid}"`);
      }
      if (templateDomainMap[tid]) {
        errors.push(`${fileName}: duplicate templateId "${tid}" (already in ${templateDomainMap[tid]})`);
      }
      templateDomainMap[tid] = domain;
    }
  }

  const statesObj = raw.states || {};
  domainStateNotes[domain] = {};
  const seenSummaries = new Map();

  for (const st of ALL_STATES) {
    const entry = statesObj[st];
    if (!entry) {
      errors.push(`${fileName}: missing state "${st}"`);
      continue;
    }
    if (!entry.summary || entry.summary.trim().length < 40) {
      errors.push(`${fileName} [${st}]: summary missing or too short`);
    }
    if (!Array.isArray(entry.keyStatutes) || entry.keyStatutes.length < 1) {
      errors.push(`${fileName} [${st}]: must have at least 1 keyStatutes entry`);
    }
    if (!Array.isArray(entry.landmarkCases)) {
      errors.push(`${fileName} [${st}]: landmarkCases must be an array`);
    }
    if (!Array.isArray(entry.draftingTraps) || entry.draftingTraps.length < 1) {
      errors.push(`${fileName} [${st}]: must have at least 1 draftingTraps entry`);
    }

    const blob = JSON.stringify(entry);
    if (BAD_PLACEHOLDER_RE.test(blob)) {
      errors.push(`${fileName} [${st}]: contains forbidden placeholder pattern`);
    }

    const normSummary = normalizeForDupCheck(entry.summary);
    if (seenSummaries.has(normSummary)) {
      errors.push(
        `${fileName} [${st}]: copy-pasted boilerplate summary identical to [${seenSummaries.get(normSummary)}]`
      );
    } else {
      seenSummaries.set(normSummary, st);
    }

    domainStateNotes[domain][st] = {
      summary: entry.summary.trim(),
      keyStatutes: entry.keyStatutes.map((s) => ({
        citation: String(s.citation || '').trim(),
        rule: String(s.rule || '').trim()
      })),
      landmarkCases: (entry.landmarkCases || []).map((c) => ({
        caseName: String(c.caseName || '').trim(),
        citation: String(c.citation || '').trim(),
        holding: String(c.holding || '').trim()
      })),
      draftingTraps: entry.draftingTraps.map((t) => String(t || '').trim()).filter(Boolean)
    };
  }

  if (raw.templateSpotlights && typeof raw.templateSpotlights === 'object') {
    for (const [tid, stMap] of Object.entries(raw.templateSpotlights)) {
      if (!validTemplateIds.has(tid)) {
        errors.push(`${fileName}: templateSpotlights references unknown templateId "${tid}"`);
        continue;
      }
      if (!templateSpotlights[tid]) templateSpotlights[tid] = {};
      for (const [st, spot] of Object.entries(stMap)) {
        if (!ALL_STATES.includes(st)) {
          errors.push(`${fileName}: templateSpotlights[${tid}] has invalid state "${st}"`);
          continue;
        }
        if (BAD_PLACEHOLDER_RE.test(JSON.stringify(spot))) {
          errors.push(`${fileName}: templateSpotlights[${tid}][${st}] contains forbidden placeholder`);
        }
        templateSpotlights[tid][st] = spot;
      }
    }
  }
}

for (const tid of validTemplateIds) {
  if (!templateDomainMap[tid]) {
    errors.push(`Unmapped templateId in templates-clauses.json: "${tid}"`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s):`);
  for (const e of errors.slice(0, 40)) {
    console.error(`  - ${e}`);
  }
  if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`);
  process.exit(1);
}

const dataset = {
  source: 'DocketKit 51-Jurisdiction State Practice Notes & Case Law Appendix',
  attribution:
    'Apache-2.0 educational legal commentary — reference only, strictly excluded from rendered contract text.',
  dateGenerated: new Date().toISOString().slice(0, 10),
  domainCount: Object.keys(domainStateNotes).length,
  stateCount: ALL_STATES.length,
  templateDomainMap,
  domainStateNotes,
  templateSpotlights
};

fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
const spotlightCount = Object.values(templateSpotlights).reduce(
  (sum, m) => sum + Object.keys(m).length,
  0
);
console.log(
  `Generated ${OUT_PATH}: ${dataset.domainCount} domains × ${dataset.stateCount} states (${Object.keys(templateDomainMap).length} templates mapped, ${spotlightCount} template spotlights, ${kb} KB).`
);
