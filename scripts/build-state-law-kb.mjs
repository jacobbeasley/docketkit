#!/usr/bin/env node
/**
 * Validates all 51 per-state JSON files in `data-sources/states/<ABBR>.json`
 * (50 U.S. States + District of Columbia) against DocketKit's strict
 * StateLawProfile schema and compiles them into lazy-fetched `public/data/state-law.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const STATES_DIR = path.join(ROOT, 'data-sources', 'states');
const RE_QUIRKS_DIR = path.join(ROOT, 'data-sources', 'real-estate-quirks');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'state-law.json');

export const EXPECTED_STATE_CODES = [
  'AK', 'AL', 'AR', 'AZ', 'CA', 'CO', 'CT', 'DC', 'DE', 'FL',
  'GA', 'HI', 'IA', 'ID', 'IL', 'IN', 'KS', 'KY', 'LA', 'MA',
  'MD', 'ME', 'MI', 'MN', 'MO', 'MS', 'MT', 'NC', 'ND', 'NE',
  'NH', 'NJ', 'NM', 'NV', 'NY', 'OH', 'OK', 'OR', 'PA', 'RI',
  'SC', 'SD', 'TN', 'TX', 'UT', 'VA', 'VT', 'WA', 'WI', 'WV', 'WY'
];

const VALID_COMP_FAULT = new Set(['pure_comparative', 'modified_50', 'modified_51', 'contributory']);
const VALID_ANTI_SLAPP = new Set(['strong', 'moderate', 'narrow', 'none']);
const VALID_NON_COMPETE = new Set(['banned', 'heavily_restricted', 'restricted', 'enforceable_reasonable']);
const VALID_WORKER_STD = new Set(['abc_test', 'modified_abc', 'economic_realities_common_law']);
const VALID_RECORDING = new Set(['one_party', 'all_party', 'mixed']);

function assertNonEmptyString(val, label, errors) {
  if (typeof val !== 'string' || val.trim().length < 2) {
    errors.push(`${label} must be a non-empty string`);
  }
}

function validateStateProfile(profile, expectedCode) {
  const errors = [];
  if (!profile || typeof profile !== 'object') {
    return [`${expectedCode}: root must be an object`];
  }
  if (profile.stateCode !== expectedCode) {
    errors.push(`stateCode '${profile.stateCode}' !== expected '${expectedCode}'`);
  }
  if (profile.id !== `state-${expectedCode.toLowerCase()}`) {
    errors.push(`id '${profile.id}' must equal 'state-${expectedCode.toLowerCase()}'`);
  }
  assertNonEmptyString(profile.stateName, 'stateName', errors);
  assertNonEmptyString(profile.federalCircuit, 'federalCircuit', errors);

  // courtSystem
  const cs = profile.courtSystem || {};
  assertNonEmptyString(cs.trialCourt, 'courtSystem.trialCourt', errors);
  assertNonEmptyString(cs.highestCourt, 'courtSystem.highestCourt', errors);
  assertNonEmptyString(cs.smallClaimsLimit, 'courtSystem.smallClaimsLimit', errors);

  // statutesOfLimitations
  const sol = profile.statutesOfLimitations || {};
  assertNonEmptyString(sol.writtenContract, 'statutesOfLimitations.writtenContract', errors);
  assertNonEmptyString(sol.oralContract, 'statutesOfLimitations.oralContract', errors);
  assertNonEmptyString(sol.personalInjury, 'statutesOfLimitations.personalInjury', errors);
  assertNonEmptyString(sol.propertyDamage, 'statutesOfLimitations.propertyDamage', errors);
  assertNonEmptyString(sol.fraud, 'statutesOfLimitations.fraud', errors);
  if (!Array.isArray(sol.citations) || sol.citations.length === 0) {
    errors.push('statutesOfLimitations.citations must have >= 1 citation');
  }

  // civilProcedure
  const cp = profile.civilProcedure || {};
  assertNonEmptyString(cp.proceduralCode, 'civilProcedure.proceduralCode', errors);
  assertNonEmptyString(cp.standardAnswerDeadline, 'civilProcedure.standardAnswerDeadline', errors);
  if (!VALID_COMP_FAULT.has(cp.comparativeFaultRule)) {
    errors.push(`Invalid comparativeFaultRule '${cp.comparativeFaultRule}'`);
  }
  assertNonEmptyString(cp.comparativeFaultSummary, 'civilProcedure.comparativeFaultSummary', errors);
  if (!VALID_ANTI_SLAPP.has(cp.antiSlappStrength)) {
    errors.push(`Invalid antiSlappStrength '${cp.antiSlappStrength}'`);
  }
  assertNonEmptyString(cp.antiSlappSummary, 'civilProcedure.antiSlappSummary', errors);

  // contractsAndEmployment
  const ce = profile.contractsAndEmployment || {};
  if (!VALID_NON_COMPETE.has(ce.nonCompeteStatus)) {
    errors.push(`Invalid nonCompeteStatus '${ce.nonCompeteStatus}'`);
  }
  assertNonEmptyString(ce.nonCompeteSummary, 'contractsAndEmployment.nonCompeteSummary', errors);
  if (!VALID_WORKER_STD.has(ce.workerClassificationStandard)) {
    errors.push(`Invalid workerClassificationStandard '${ce.workerClassificationStandard}'`);
  }
  assertNonEmptyString(
    ce.workerClassificationSummary,
    'contractsAndEmployment.workerClassificationSummary',
    errors
  );
  if (!Array.isArray(ce.atWillExceptions) || ce.atWillExceptions.length === 0) {
    errors.push('contractsAndEmployment.atWillExceptions must be non-empty');
  }

  // realEstateAndLandlordTenant
  const re = profile.realEstateAndLandlordTenant || {};
  assertNonEmptyString(re.securityDepositCap, 'realEstateAndLandlordTenant.securityDepositCap', errors);
  assertNonEmptyString(
    re.securityDepositReturnDays,
    'realEstateAndLandlordTenant.securityDepositReturnDays',
    errors
  );
  assertNonEmptyString(re.habitabilitySummary, 'realEstateAndLandlordTenant.habitabilitySummary', errors);
  assertNonEmptyString(
    re.evictionNoticeNonPayment,
    'realEstateAndLandlordTenant.evictionNoticeNonPayment',
    errors
  );

  // privacyEvidenceAndConsumer
  const pec = profile.privacyEvidenceAndConsumer || {};
  if (!VALID_RECORDING.has(pec.recordingConsent)) {
    errors.push(`Invalid recordingConsent '${pec.recordingConsent}'`);
  }
  assertNonEmptyString(pec.recordingConsentSummary, 'privacyEvidenceAndConsumer.recordingConsentSummary', errors);
  assertNonEmptyString(pec.comprehensivePrivacyLaw, 'privacyEvidenceAndConsumer.comprehensivePrivacyLaw', errors);
  assertNonEmptyString(pec.udapStatute, 'privacyEvidenceAndConsumer.udapStatute', errors);

  // officialDomains & officialResources
  if (!Array.isArray(profile.officialDomains) || profile.officialDomains.length < 1) {
    errors.push('officialDomains must have >= 1 domain');
  }
  if (!Array.isArray(profile.officialResources) || profile.officialResources.length < 2) {
    errors.push('officialResources must have >= 2 official URLs');
  } else {
    for (const r of profile.officialResources) {
      if (!r.label || typeof r.url !== 'string' || !/^https:\/\/[^\s]+$/i.test(r.url)) {
        errors.push(`Invalid officialResource URL: ${JSON.stringify(r)}`);
      }
    }
  }
  if (!Array.isArray(profile.caveats) || profile.caveats.length === 0) {
    errors.push('caveats must have >= 1 caveat');
  }
  assertNonEmptyString(profile.lastVerifiedDate, 'lastVerifiedDate', errors);

  return errors.map((e) => `${expectedCode}: ${e}`);
}

export function buildStateLawBundle() {
  if (!fs.existsSync(STATES_DIR)) {
    throw new Error(`States source directory not found: ${STATES_DIR}`);
  }

  const states = [];
  const allErrors = [];

  // Load regional 51-state real estate quirk profiles if present
  const reQuirksByCode = new Map();
  if (fs.existsSync(RE_QUIRKS_DIR)) {
    const quirkFiles = fs.readdirSync(RE_QUIRKS_DIR).filter((f) => f.endsWith('.json')).sort();
    for (const qf of quirkFiles) {
      const parsed = JSON.parse(fs.readFileSync(path.join(RE_QUIRKS_DIR, qf), 'utf8'));
      for (const [stCode, quirkObj] of Object.entries(parsed)) {
        reQuirksByCode.set(stCode.toUpperCase(), quirkObj);
      }
    }
  }

  for (const code of EXPECTED_STATE_CODES) {
    const filePath = path.join(STATES_DIR, `${code}.json`);
    if (!fs.existsSync(filePath)) {
      allErrors.push(`Missing state source file: data-sources/states/${code}.json`);
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (reQuirksByCode.has(code)) {
        parsed.realEstateQuirks = reQuirksByCode.get(code);
      }
      const errs = validateStateProfile(parsed, code);
      if (errs.length > 0) {
        allErrors.push(...errs);
      } else {
        states.push(parsed);
      }
    } catch (err) {
      allErrors.push(`${code}: JSON parse error (${err.message})`);
    }
  }

  if (allErrors.length > 0) {
    throw new Error(`State Law KB validation failed (${allErrors.length} error(s)):\n- ${allErrors.slice(0, 30).join('\n- ')}`);
  }

  states.sort((a, b) => a.stateName.localeCompare(b.stateName));

  const dataset = {
    source: 'DocketKit 50-State + D.C. Public-Domain State Law Reference',
    attribution:
      'Compiled reference pointers to official U.S. State Legislature, Judiciary, and State Bar portals. Statutory limits, filing deadlines, and case law change frequently — always verify current codified law via official state portals or live DuckDuckGo state search before relying on them.',
    dateGenerated: new Date().toISOString().slice(0, 10),
    count: states.length,
    states
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
  return dataset;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const ds = buildStateLawBundle();
    console.log(
      `Built ${OUT_PATH} cleanly: ${ds.count}/51 jurisdictions validated (${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB).`
    );
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
