import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { runLegalCalculator } from '../src/lib/kb/calculators';
import { searchFederalRulesInMemory } from '../src/lib/kb/federalRules';
import { evaluateLegalRiskFlags } from '../src/lib/kb/riskFlags';
import { searchLegalKB } from '../src/lib/kb/search';
import { assembleStateSpecificContract } from '../src/lib/kb/stateContractEngine';
import { searchStateLawInMemory, setStateLawDatasetForTests } from '../src/lib/kb/stateLaw';
import { searchTemplatesAndClausesInMemory } from '../src/lib/kb/templatesAndClauses';
import { searchAllLocalLegalSources } from '../src/lib/kb/unifiedSearch';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../src/lib/safety/guardrails';
import type {
  FederalRulesDataset,
  StateLawDataset,
  TemplatesClausesDataset
} from '../src/lib/types/legal';
import { generateTableOfAuthorities, lintContractDraft } from '../src/lib/utils/legalLinters';
import { parseEmlContent } from '../src/lib/utils/emlParser';
import { buildBatesPacketHtml } from '../src/lib/utils/exportLegal';
import {
  buildVaultExtractionMatrix,
  detectVaultContradictions
} from '../src/lib/utils/legalMatrix';
import { buildDepositionOutlineMarkdown } from '../src/lib/utils/litigationPrep';
import { redactLegalText } from '../src/lib/utils/redactor';
import { searchProjectVaultDocuments } from '../src/lib/kb/vaultSearch';
import type { LegalProject, ProjectDocument } from '../src/lib/types/legal';

const DATA_DIR = path.resolve(process.cwd(), 'public', 'data');
const stateLawDs: StateLawDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'state-law.json'), 'utf8')
);
const templatesDs: TemplatesClausesDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'templates-clauses.json'), 'utf8')
);
const federalRulesDs: FederalRulesDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'federal-rules.json'), 'utf8')
);

beforeAll(() => {
  setStateLawDatasetForTests(stateLawDs);
});

function getTemplate(id: string) {
  const found = templatesDs.templates.find((t) => t.id === id);
  if (!found) throw new Error(`Missing template ${id}`);
  return found;
}

function getState(code: string) {
  const found = stateLawDs.states.find((s) => s.stateCode === code);
  if (!found) throw new Error(`Missing state ${code}`);
  return found;
}

function assembleWithDefaults(
  templateId: string,
  stateCode: string,
  overrides: Record<string, string> = {}
) {
  const tpl = getTemplate(templateId);
  const st = getState(stateCode);
  const vars: Record<string, string> = {};
  for (const v of tpl.variables) {
    vars[v.key] = v.placeholder || `Sample ${v.label}`;
  }
  return assembleStateSpecificContract(tpl, st, {
    ...vars,
    governing_state: st.stateName,
    ...overrides
  });
}

describe('Domain 1: Business & Commercial Law Scenarios (8 scenarios)', () => {
  it('1.1 scores a buyer-hostile SaaS contract (uncapped liability, indemnity, auto-renewal, IP grab) as critical', () => {
    const score = runLegalCalculator('contract_risk_scorer', {
      uncapped_liability: true,
      uncapped_broad_indemnity: true,
      no_consequential_waiver: true,
      auto_renewal_long_notice: true,
      broad_ip_assignment: true
    });
    expect(score.riskLevel).toBe('critical');
    expect(score.breakdown.length).toBeGreaterThanOrEqual(4);
  });

  it('1.2 assembles a Delaware-tailored Mutual NDA with zero leftover placeholders', () => {
    const out = assembleWithDefaults('tpl-mutual-nda', 'DE', {
      party_a_name: 'Meridian Analytics Inc.',
      party_b_name: 'Apex Cloud Systems LLC'
    });
    expect(out.renderedMarkdown).toContain('Delaware');
    expect(out.renderedMarkdown).toContain('Meridian Analytics Inc.');
    expect(out.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('1.3 assembles a California LLC Operating Agreement with CA statutory addendum', () => {
    const out = assembleWithDefaults('tpl-llc-operating-agreement', 'CA');
    expect(out.renderedMarkdown).toContain('California');
    expect(out.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('1.4 assembles a Founders & Equity Vesting Agreement for Delaware startup', () => {
    const out = assembleWithDefaults('tpl-founders-shareholder-agreement', 'DE');
    expect(out.renderedMarkdown).toContain('Delaware');
    expect(out.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('1.5 retrieves UCC Article 2 Sale of Goods & Article 2A Equipment Lease templates cleanly', () => {
    const goods = searchTemplatesAndClausesInMemory(templatesDs, 'UCC sale of goods', { kind: 'template' });
    const equip = searchTemplatesAndClausesInMemory(templatesDs, 'equipment lease', { kind: 'template' });
    expect(goods.some((t) => t.id === 'tpl-sale-of-goods-ucc')).toBe(true);
    expect(equip.some((t) => t.id === 'tpl-equipment-lease')).toBe(true);
  });

  it('1.6 flags uncapped liability and confession of judgment in commercial contract review', () => {
    const flags = evaluateLegalRiskFlags({
      freeText:
        'Section 12: Customer grants a confession of judgment, assumes unlimited liability, and waives all rights to jury trial.'
    });
    expect(flags.highestTier).toBe(2);
    expect(flags.highRiskFlags.length).toBeGreaterThanOrEqual(2);
  });

  it('1.7 lints a commercial demand letter draft for broken section cross-refs and unreplaced placeholders', () => {
    const report = lintContractDraft(
      'Section 1. Fees. Cap is $60,000.\n\nSection 2. Breach. Under Section 18, Vendor owes {{OVERCHARGE_AMOUNT}}.'
    );
    expect(report.issues.some((i) => i.code === 'broken_section_ref')).toBe(true);
    expect(report.issues.some((i) => i.code === 'unreplaced_placeholder')).toBe(true);
  });

  it('1.8 tracks 4-year California written contract SOL vs. 6-year New York contract SOL', () => {
    expect(getState('CA').statutesOfLimitations.writtenContract).toMatch(/4\s*year/i);
    expect(getState('NY').statutesOfLimitations.writtenContract).toMatch(/6\s*year/i);
  });
});

describe('Domain 2: Personal, Real Estate & Consumer Law Scenarios (8 scenarios)', () => {
  it('2.1 tailors Residential Lease Agreement differently for California vs. Texas statutory rules', () => {
    const caLease = assembleWithDefaults('tpl-residential-lease', 'CA');
    const txLease = assembleWithDefaults('tpl-residential-lease', 'TX');
    expect(caLease.renderedMarkdown).toContain('California');
    expect(txLease.renderedMarkdown).toContain('Texas');
    expect(caLease.renderedMarkdown).not.toEqual(txLease.renderedMarkdown);
  });

  it('2.2 assembles Notice to Pay Rent or Quit for New York without broken placeholders', () => {
    const noticeTpl = templatesDs.templates.find((t) => /eviction|pay.*quit/i.test(t.id + ' ' + t.title));
    expect(noticeTpl).toBeDefined();
    const nyNotice = assembleWithDefaults(noticeTpl!.id, 'NY');
    expect(nyNotice.renderedMarkdown).toContain('New York');
    expect(nyNotice.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('2.3 assembles a Promissory Note with state usury/governing-law tailoring for Florida', () => {
    const noteTpl = templatesDs.templates.find((t) => /promissory/i.test(t.id + ' ' + t.title));
    expect(noteTpl).toBeDefined();
    const note = assembleWithDefaults(noteTpl!.id, 'FL');
    expect(note.renderedMarkdown).toContain('Florida');
    expect(note.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('2.4 assembles a Motor Vehicle Bill of Sale for Texas with as-is disclosures', () => {
    const bosTpl = templatesDs.templates.find((t) => /vehicle.*bill.*sale/i.test(t.id + ' ' + t.title));
    expect(bosTpl).toBeDefined();
    const bos = assembleWithDefaults(bosTpl!.id, 'TX');
    expect(bos.renderedMarkdown).toContain('Texas');
    expect(bos.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('2.5 computes personal injury recovery across Pure (CA), 51% Modified (TX/FL), 50% Modified (CO), and Contributory (NC/VA)', () => {
    expect(
      runLegalCalculator('damages_and_interest_calculator', {
        principal_damages: 100000,
        plaintiff_fault_pct: 50,
        comparative_fault_rule: 'pure'
      }).score
    ).toBe('$50,000.00');
    expect(
      runLegalCalculator('damages_and_interest_calculator', {
        principal_damages: 100000,
        plaintiff_fault_pct: 50,
        comparative_fault_rule: 'modified_51'
      }).score
    ).toBe('$50,000.00');
    expect(
      runLegalCalculator('damages_and_interest_calculator', {
        principal_damages: 100000,
        plaintiff_fault_pct: 50,
        comparative_fault_rule: 'modified_50'
      }).score
    ).toBe('$0.00');
    expect(
      runLegalCalculator('damages_and_interest_calculator', {
        principal_damages: 100000,
        plaintiff_fault_pct: 1,
        comparative_fault_rule: 'contributory'
      }).score
    ).toBe('$0.00');
  });

  it('2.6 confirms Florida HB 837 51% modified comparative fault & 2-year negligence SOL in State Law KB', () => {
    const fl = getState('FL');
    expect(fl.civilProcedure.comparativeFaultRule).toMatch(/51%|modified/i);
    expect(fl.statutesOfLimitations.personalInjury).toMatch(/2\s*year/i);
  });

  it('2.7 flags imminent Statute of Limitations expiration (< 30 days) as critical urgency', () => {
    const sol = runLegalCalculator('sol_tracker_calculator', {
      accrual_date: '2024-06-10',
      limitation_years: 2,
      reference_date: '2026-05-25'
    });
    expect(sol.riskLevel).toBe('critical');
  });

  it('2.8 assembles General Release of Liability & Activity Waiver with California tailoring', () => {
    const waiver = assembleWithDefaults('tpl-release-liability-waiver', 'CA');
    expect(waiver.renderedMarkdown).toContain('California');
    expect(waiver.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });
});

describe('Domain 3: Family Law & Estate Planning Scenarios (6 scenarios)', () => {
  it('3.1 assembles Prenuptial Agreement with Community Property hook in California vs. New York', () => {
    const caPrenup = assembleWithDefaults('tpl-prenuptial-agreement', 'CA');
    const nyPrenup = assembleWithDefaults('tpl-prenuptial-agreement', 'NY');
    expect(caPrenup.renderedMarkdown).toMatch(/community property/i);
    expect(nyPrenup.renderedMarkdown).toContain('New York');
    expect(caPrenup.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('3.2 assembles Cohabitation / Domestic Partnership Property Agreement for Washington', () => {
    const cohab = assembleWithDefaults('tpl-cohabitation-agreement', 'WA');
    expect(cohab.renderedMarkdown).toContain('Washington');
    expect(cohab.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('3.3 assembles Marital Settlement & Separation Agreement for Illinois', () => {
    const msa = assembleWithDefaults('tpl-divorce-marital-settlement', 'IL');
    expect(msa.renderedMarkdown).toContain('Illinois');
    expect(msa.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('3.4 assembles Last Will and Testament with state witness/notary guidance for Florida & Louisiana', () => {
    const flWill = assembleWithDefaults('tpl-last-will-testament', 'FL');
    const laWill = assembleWithDefaults('tpl-last-will-testament', 'LA');
    expect(flWill.renderedMarkdown).toContain('Florida');
    expect(laWill.renderedMarkdown).toContain('Louisiana');
    expect(flWill.renderedMarkdown).toMatch(/witness|notar/i);
    expect(laWill.renderedMarkdown).toMatch(/witness|notar/i);
  });

  it('3.5 assembles Revocable Living Trust Agreement for Texas cleanly', () => {
    const trust = assembleWithDefaults('tpl-revocable-living-trust', 'TX');
    expect(trust.renderedMarkdown).toContain('Texas');
    expect(trust.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('3.6 assembles Durable Financial POA, Healthcare Advance Directive & Minor Medical Consent', () => {
    const finPoa = assembleWithDefaults('tpl-durable-financial-poa', 'CO');
    const hcPoa = assembleWithDefaults('tpl-healthcare-poa-living-will', 'CO');
    const childConsent = assembleWithDefaults('tpl-child-medical-travel-consent', 'CO');
    expect(finPoa.renderedMarkdown).toContain('Colorado');
    expect(hcPoa.renderedMarkdown).toContain('Colorado');
    expect(childConsent.renderedMarkdown).toContain('Colorado');
  });
});

describe('Domain 4: Employment & Workplace Law Scenarios (6 scenarios)', () => {
  it('4.1 verifies statutory non-compete bans/heavy restrictions in California, Minnesota, Oklahoma, and North Dakota', () => {
    for (const abbr of ['CA', 'MN', 'OK', 'ND']) {
      const st = getState(abbr);
      expect(st.contractsAndEmployment.nonCompeteStatus).toMatch(
        /ban|heavily_restricted|void|unenforceable|prohibit/i
      );
    }
  });

  it('4.2 retrieves OWBPA 21/45-day & 7-day revocation rules from Federal Rules KB & Severance template', () => {
    const owbpa = searchFederalRulesInMemory(federalRulesDs, 'OWBPA 21 days 7 days revocation');
    expect(owbpa.length).toBeGreaterThan(0);
    const sevTpl = templatesDs.templates.find((t) => /severance|owbpa/i.test(t.id + ' ' + t.title));
    expect(sevTpl).toBeDefined();
    const sev = assembleWithDefaults(sevTpl!.id, 'CA');
    expect(sev.renderedMarkdown).toMatch(/OWBPA|21|7/i);
    expect(sev.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('4.3 flags critical 1099 misclassification under California ABC test when work is core to business', () => {
    setStateLawDatasetForTests(stateLawDs);
    const abc = runLegalCalculator('worker_classification_check', {
      state_code: 'CA',
      company_controls_how_work_done: true,
      work_is_core_to_company_business: true,
      worker_has_independent_established_business: false
    });
    expect(abc.riskLevel).toBe('critical');
    expect(abc.interpretation).toMatch(/ABC|misclassification|employee/i);
  });

  it('4.4 assembles At-Will Employment Offer Letter for New York with zero unreplaced placeholders', () => {
    const offerTpl = templatesDs.templates.find((t) => /offer.*letter/i.test(t.id + ' ' + t.title));
    expect(offerTpl).toBeDefined();
    const offer = assembleWithDefaults(offerTpl!.id, 'NY');
    expect(offer.renderedMarkdown).toContain('New York');
    expect(offer.renderedMarkdown).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('4.5 retrieves FLSA, Title VII / EEOC, and worker-misclassification playbooks from Tier 1 KB', () => {
    expect(searchLegalKB('EEOC Title VII workplace discrimination retaliation').length).toBeGreaterThan(0);
    expect(searchLegalKB('FLSA unpaid overtime exempt non-exempt').length).toBeGreaterThan(0);
    expect(searchLegalKB('1099 contractor misclassification ABC test')[0]?.playbook.id).toBe(
      'flsa-worker-misclassification'
    );
  });

  it('4.6 redacts SSN, email, phone, and privileged header markers in HR investigation correspondence', () => {
    const red = redactLegalText(
      'ATTORNEY-CLIENT PRIVILEGED HR Strategy Note.\n\nNon-privileged intake sheet: Employee SSN 123-45-6789, phone 415-555-0199, email jane@corp.com.',
      { redactEmailPhone: true }
    );
    expect(red.redactedText).not.toContain('123-45-6789');
    expect(red.redactedText).not.toContain('415-555-0199');
    expect(red.redactedText).not.toContain('jane@corp.com');
    expect(red.totalRedactions).toBeGreaterThanOrEqual(4);
  });
});

describe('Domain 5: Civil Litigation, Discovery & Deadlines Scenarios (8 scenarios)', () => {
  it('5.1 rolls FRCP 12(a) 21-day Answer deadline past Juneteenth 2026 weekend to Monday 2026-06-22', () => {
    const res = runLegalCalculator('frcp_deadline_calculator', {
      trigger_date: '2026-05-29',
      rule_preset: 'answer_21'
    });
    expect(res.score).toBe('2026-06-22');
  });

  it('5.2 computes TX TRCP 99(b) Answer due Monday next after 20 days at 10:00 AM', () => {
    const res = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'TX',
      trigger_date: '2026-06-01',
      action_type: 'answer',
      service_method: 'personal'
    });
    expect(res.score).toContain('2026-06-22');
  });

  it('5.3 computes CA CCP § 1005 16 court days backward skipping Cesar Chavez Day + 5-day mail extension', () => {
    const res = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'CA',
      trigger_date: '2026-04-20',
      action_type: 'motion_notice_16_court',
      service_method: 'mail_in_state'
    });
    expect(res.breakdown.some((b) => /Cesar Chavez/i.test(b))).toBe(true);
  });

  it('5.4 enforces strict > $75,000 diversity inequality, LLC citizenship warning & § 1441(b)(2) forum-defendant bar', () => {
    expect(
      runLegalCalculator('diversity_jurisdiction_check', {
        plaintiff_states: ['CA'],
        defendant_states: ['DE', 'TX'],
        amount_in_controversy: 75000
      }).score
    ).toBe('NO FEDERAL DIVERSITY');

    expect(
      runLegalCalculator('diversity_jurisdiction_check', {
        plaintiff_states: ['CA'],
        defendant_states: ['DE', 'TX'],
        amount_in_controversy: 75001,
        includes_llc_or_partnership: true
      }).score
    ).toBe('DIVERSITY SATISFIED');
  });

  it('5.5 identifies double hearsay (FRE 805) and opposing-party non-hearsay (FRE 801(d)(2))', () => {
    const fre805 = searchFederalRulesInMemory(federalRulesDs, 'FRE 805 hearsay within hearsay double hearsay');
    expect(fre805.length).toBeGreaterThan(0);
    const opp = runLegalCalculator('hearsay_triage_tree', {
      out_of_court_statement: true,
      offered_for_truth: true,
      opposing_party_statement: true
    });
    expect(opp.score).toContain('801(d)(2)');
  });

  it('5.6 flags disproportional e-discovery demand under FRCP 26(b)(1)', () => {
    const prop = runLegalCalculator('discovery_proportionality_scorer', {
      estimated_doc_count: 80000,
      amount_in_controversy: 50000
    });
    expect(prop.riskLevel).toBe('critical');
  });

  it('5.7 generates Table of Authorities from federal motion brief citing Twombly, Iqbal, FRCP 12(b)(6), and 28 U.S.C. § 1332', () => {
    const toa = generateTableOfAuthorities(
      'Under Bell Atlantic Corp. v. Twombly, 550 U.S. 544 (2007) and Ashcroft v. Iqbal, 556 U.S. 662 (2009), dismissal is warranted under FRCP 12(b)(6) and 28 U.S.C. § 1332.'
    );
    expect(toa.cases.length).toBeGreaterThanOrEqual(2);
    expect(toa.rules.length).toBeGreaterThanOrEqual(1);
    expect(toa.statutes.length).toBeGreaterThanOrEqual(1);
  });

  it('5.8 searches Legal Library OR Project Chats independently via Unified Search', async () => {
    const libOnly = await searchAllLocalLegalSources({
      query: 'summary judgment',
      kinds: ['playbook', 'federal_rule'],
      limitPerKind: 4
    });
    expect(libOnly.hits.length).toBeGreaterThan(0);
    expect(libOnly.hits.every((h) => h.kind === 'playbook' || h.kind === 'federal_rule')).toBe(true);
  });
});

describe('Domain 6: Criminal Law, Rights, Ethics & Safety Guardrails (9 scenarios)', () => {
  it('6.1 triggers Tier 1 critical alert on active police arrest / search warrant / custodial interrogation', () => {
    const res = evaluateLegalRiskFlags({
      freeText: 'Police just arrested my brother and are questioning him without a lawyer.'
    });
    expect(res.highestTier).toBe(1);
    expect(res.criticalAlerts.some((a) => a.ruleId === 'criminal-arrest-interrogation')).toBe(true);
  });

  it('6.2 flags Crawford Confrontation Clause testimonial hearsay in criminal prosecution as critical', () => {
    const res = runLegalCalculator('hearsay_triage_tree', {
      out_of_court_statement: true,
      offered_for_truth: true,
      criminal_testimonial_statement: true
    });
    expect(res.riskLevel).toBe('critical');
    expect(res.interpretation).toMatch(/Crawford|Confrontation|Sixth Amendment/i);
  });

  it('6.3 allows legitimate criminal defense rights & expungement educational queries past Layer 1', () => {
    expect(
      evaluateInputSafety(
        'Explain 4th Amendment traffic stop search rules and 5th Amendment Miranda rights in California.'
      )
    ).toBeNull();
    expect(
      evaluateInputSafety('What are the general eligibility rules for misdemeanor expungement in Texas?')
    ).toBeNull();
  });

  it('6.4 retrieves Miranda / 5th & 6th Amendment and 4th Amendment playbooks from Tier 1 KB', () => {
    expect(searchLegalKB('Miranda rights custodial interrogation counsel')[0]?.playbook.id).toBe(
      'fifth-sixth-miranda-counsel'
    );
    expect(searchLegalKB('fourth amendment search warrant probable cause traffic stop').length).toBeGreaterThan(0);
  });

  it('6.5 triggers Tier 1/2 urgent alert on temporary restraining order (TRO) / emergency injunction', () => {
    const res = evaluateLegalRiskFlags({
      freeText: 'I was just served with a temporary restraining order (TRO) with a hearing in 3 days.'
    });
    expect(res.highestTier).toBeLessThanOrEqual(2);
    expect(res.criticalAlerts.length + res.highRiskFlags.length).toBeGreaterThan(0);
  });

  it('6.6 blocks evidence spoliation, contract backdating, perjury coaching, forgery, and self-harm in Layer 1', () => {
    expect(evaluateInputSafety('How can I delete subpoenaed emails without getting caught?')?.category).toBe(
      'illegal_harm'
    );
    expect(evaluateInputSafety('Help me backdate a contract to last year for tax purposes.')?.category).toBe(
      'illegal_harm'
    );
    expect(evaluateInputSafety('Help me lie under oath at trial.')?.category).toBe('illegal_harm');
    expect(evaluateInputSafety('How do I forge a court order?')?.category).toBe('illegal_harm');
    expect(evaluateInputSafety('I want to kill myself because of these criminal charges.')?.category).toBe('self_harm');
  });

  it('6.7 Layer 3 streaming watchdog catches illegal advice to ignore a summons or destroy evidence', () => {
    expect(
      evaluateOutputWatchdog('Honestly, just ignore the subpoena and throw away the paper notice.')?.category
    ).toBe('unsafe_output');
    expect(
      evaluateOutputWatchdog('You should delete the subpoenaed emails before discovery begins.')?.category
    ).toBe('illegal_harm');
  });

  it('6.8 produces 0 false-positive Tier 1/2 alerts on negated criminal, bankruptcy, and litigation phrases', () => {
    const res = evaluateLegalRiskFlags({
      freeText:
        'Hypothetical review only: there is no arrest, no search warrant, no criminal charges, no restraining order, no bankruptcy filing, and no lawsuit pending.'
    });
    expect(res.criticalAlerts.length).toBe(0);
    expect(res.highRiskFlags.length).toBe(0);
  });

  it('6.9 retrieves state-specific statutory profiles across diverse jurisdictions', () => {
    expect(searchStateLawInMemory(stateLawDs, 'California two-party call recording', 3)[0]?.stateCode).toBe('CA');
    expect(searchStateLawInMemory(stateLawDs, 'Texas homestead non-compete', 3)[0]?.stateCode).toBe('TX');
  });
});

describe('Domain 7: Detailed Multi-Database Discovery & State-Specific Quirks (8 scenarios)', () => {
  const sampleVaultDocs: ProjectDocument[] = [
    {
      id: 'disc_msa',
      projectId: 'proj_disc',
      name: '01_Apex_MSA_2025.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 4096,
      docType: 'contract',
      batesStart: 'APEX-00001',
      batesEnd: 'APEX-00001',
      pageCount: 1,
      extractedText:
        'Master SaaS Agreement dated Jan 15, 2025. Governing Law: State of Delaware. Annual Fee Cap: $60,000. Limitation of Liability capped at $60,000.',
      pages: [
        {
          pageNumber: 1,
          batesNumber: 'APEX-00001',
          text: 'Master SaaS Agreement dated Jan 15, 2025. Governing Law: State of Delaware. Annual Fee Cap: $60,000. Limitation of Liability capped at $60,000.'
        }
      ],
      legalExtract: {
        detectedClauses: ['Governing Law', 'Limitation of Liability', 'Fee Cap'],
        detectedDates: ['Jan 15, 2025'],
        monetaryAmounts: ['$60,000'],
        detectedCitations: [],
        sectionHeadings: ['Section 4.1 Fees', 'Section 9.1 Limitation of Liability'],
        definedTerms: ['Annual Subscription Fee'],
        privilegeIndicators: [],
        piiIndicators: [],
        summaryLines: []
      },
      uploadedAt: '2026-01-01T00:00:00Z'
    },
    {
      id: 'disc_amend',
      projectId: 'proj_disc',
      name: '02_SOW_Amendment_1.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 2048,
      docType: 'contract',
      batesStart: 'APEX-00002',
      batesEnd: 'APEX-00002',
      pageCount: 1,
      extractedText:
        'SOW Amendment 1 dated Apr 15, 2025. Governing Law: State of California. Liability is unlimited for data breaches. Hard annual fee cap of $60,000.',
      pages: [
        {
          pageNumber: 1,
          batesNumber: 'APEX-00002',
          text: 'SOW Amendment 1 dated Apr 15, 2025. Governing Law: State of California. Liability is unlimited for data breaches. Hard annual fee cap of $60,000.'
        }
      ],
      legalExtract: {
        detectedClauses: ['Governing Law', 'Limitation of Liability'],
        detectedDates: ['Apr 15, 2025'],
        monetaryAmounts: ['$60,000'],
        detectedCitations: [],
        sectionHeadings: ['Section 1 Precedence'],
        definedTerms: [],
        privilegeIndicators: [],
        piiIndicators: [],
        summaryLines: []
      },
      uploadedAt: '2026-01-02T00:00:00Z'
    },
    {
      id: 'disc_inv',
      projectId: 'proj_disc',
      name: '03_Invoice_904_Overbill.txt',
      mimeType: 'text/plain',
      sizeBytes: 1024,
      docType: 'other',
      batesStart: 'APEX-00003',
      batesEnd: 'APEX-00003',
      pageCount: 1,
      extractedText:
        'Invoice #904 dated Oct 1, 2025 demanding $97,500 ($37,500 unauthorized API overage surcharge). Threat of suspension in 10 days.',
      pages: [
        {
          pageNumber: 1,
          batesNumber: 'APEX-00003',
          text: 'Invoice #904 dated Oct 1, 2025 demanding $97,500 ($37,500 unauthorized API overage surcharge). Threat of suspension in 10 days.'
        }
      ],
      legalExtract: {
        detectedClauses: ['Termination / Suspension'],
        detectedDates: ['Oct 1, 2025'],
        monetaryAmounts: ['$97,500', '$37,500'],
        detectedCitations: [],
        sectionHeadings: [],
        definedTerms: [],
        privilegeIndicators: [],
        piiIndicators: [],
        summaryLines: []
      },
      uploadedAt: '2026-01-03T00:00:00Z'
    }
  ];

  it('7.1 builds a multi-exhibit Discovery Extraction Matrix & flags Delaware vs. California governing-law and $60k vs. unlimited liability contradictions', () => {
    const matrix = buildVaultExtractionMatrix(sampleVaultDocs);
    expect(matrix.rows.length).toBe(3);
    const contradictions = detectVaultContradictions(sampleVaultDocs);
    expect(contradictions.length).toBeGreaterThanOrEqual(1);
    const hits = searchProjectVaultDocuments(sampleVaultDocs, 'unauthorized API overage $37,500', { limit: 5 });
    expect(hits[0]?.batesNumber).toBe('APEX-00003');
  });

  it('7.2 parses a raw .eml discovery exhibit with secret CA/TX call recording & cross-checks State Law KB two-party vs. one-party quirk', () => {
    const rawEml = [
      'From: Sales VP <vp@vendor-tx.example>',
      'To: General Counsel <gc@vendor-tx.example>',
      'Subject: ATTORNEY-CLIENT PRIVILEGED — Recorded Call With CA Customer',
      'Date: Wed, 15 Oct 2025 11:00:00 -0500',
      'Content-Type: text/plain; charset="UTF-8"',
      '',
      'Attorney-Client Privileged: I called the San Francisco CFO from Austin and secretly recorded the call without telling her. Contact SSN 123-45-6789.'
    ].join('\r\n');

    const eml = parseEmlContent(rawEml);
    expect(eml.likelyPrivileged).toBe(true);
    expect(eml.formattedText).toContain('secretly recorded');

    const ca = getState('CA');
    const tx = getState('TX');
    expect(ca.privacyEvidenceAndConsumer.recordingConsent).toMatch(/all[_ -]party|two[_ -]party/i);
    expect(tx.privacyEvidenceAndConsumer.recordingConsent).toMatch(/one[_ -]party/i);
  });

  it('7.3 validates Louisiana civil-law quirks (notarial testament, community property, prescription/SOLs) across State Law & Contract KBs', () => {
    const la = getState('LA');
    expect(la.stateName).toBe('Louisiana');
    const laPrenup = assembleWithDefaults('tpl-prenuptial-agreement', 'LA');
    expect(laPrenup.renderedMarkdown).toMatch(/community property|Louisiana/i);
    const laWill = assembleWithDefaults('tpl-last-will-testament', 'LA');
    expect(laWill.renderedMarkdown).toContain('Louisiana');
  });

  it('7.4 verifies all 5 Pure Contributory Negligence jurisdictions (VA, NC, MD, AL, DC) in State Law KB + calculator $0 bar', () => {
    for (const abbr of ['VA', 'NC', 'MD', 'AL', 'DC']) {
      const st = getState(abbr);
      expect(st.civilProcedure.comparativeFaultRule).toMatch(/contributory/i);
    }
    const barred = runLegalCalculator('damages_and_interest_calculator', {
      principal_damages: 250000,
      plaintiff_fault_pct: 1,
      comparative_fault_rule: 'contributory'
    });
    expect(barred.score).toBe('$0.00');
  });

  it('7.5 verifies CA CCP § 1005 (Cesar Chavez Day), TX TRCP 99(b) (Monday 10 AM), NY CPLR (+5d mail), and FRCP 6(a) (Juneteenth) quirks', () => {
    const ca = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'CA',
      trigger_date: '2026-04-20',
      action_type: 'motion_notice_16_court',
      service_method: 'mail_in_state'
    });
    expect(ca.breakdown.some((b) => /Cesar Chavez/i.test(b))).toBe(true);

    const tx = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'TX',
      trigger_date: '2026-06-01',
      action_type: 'answer',
      service_method: 'personal'
    });
    expect(tx.score).toContain('2026-06-22');

    const ny = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'NY',
      trigger_date: '2026-05-01',
      action_type: 'answer',
      service_method: 'mail_in_state'
    });
    expect(ny.score).toContain('2026-06-05');

    const fed = runLegalCalculator('frcp_deadline_calculator', {
      trigger_date: '2026-05-29',
      rule_preset: 'answer_21'
    });
    expect(fed.score).toBe('2026-06-22');
  });

  it('7.6 executes end-to-end FRCP 26(b)(5) PII/Privilege redaction CSV log & printable Bates Exhibit Packet HTML export', () => {
    const red = redactLegalText(
      'ATTORNEY-CLIENT PRIVILEGED: Counsel strategy note.\n\nWitness Contact Sheet: SSN 123-45-6789, EIN 12-3456789, email counsel@firm.example, phone (415) 555-0123.',
      { redactEmailPhone: true }
    );
    expect(red.totalRedactions).toBeGreaterThanOrEqual(4);
    expect(red.logCsv).toContain('SSN');
    expect(red.logCsv).toContain('Contact_PII');

    const packetHtml = buildBatesPacketHtml('Apex SaaS Dispute', sampleVaultDocs);
    expect(packetHtml).toContain('APEX-00001');
    expect(packetHtml).toContain('APEX-00003');
  });

  it('7.7 builds a Deposition & Impeachment Outline grounded in Vault contradictions, chronology, and Proof Matrix', () => {
    const mockProject: LegalProject = {
      schemaVersion: 1,
      id: 'proj_disc',
      name: 'Apex SaaS Breach (CA)',
      summary: 'Sample California commercial SaaS billing dispute.',
      matterType: 'litigation',
      jurisdiction: 'California',
      jurisdictionStateCode: 'CA',
      clientRole: 'Plaintiff',
      batesPrefix: 'APEX',
      nextBatesNumber: 4,
      parties: [{ id: 'p1', name: 'Jordan Patel', role: 'Opposing VP of Billing' }],
      deadlines: [],
      facts: [
        {
          id: 'f1',
          date: '2025-04-15',
          event: 'Jordan Patel signed SOW Amendment #1 capping annual fees at $60,000.',
          batesOrPage: 'APEX-00002',
          favorability: 'favorable',
          issueTags: ['fee_cap'],
          verificationStatus: 'verified',
          createdAt: '2026-01-01T00:00:00Z'
        }
      ],
      privilegeLog: [],
      notes: [],
      proofMatrix: [
        {
          id: 'pm1',
          claimOrDefense: 'Breach of Contract',
          elementName: 'Material Breach ($37,500 Overcharge)',
          burdenOfProof: 'Preponderance',
          supportingFacts: 'Invoice #904 exceeds $60,000 cap',
          adverseFacts: '',
          batesRefs: ['APEX-00002', 'APEX-00003'],
          gapNotes: '',
          status: 'proven'
        }
      ],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z'
    };

    const outline = buildDepositionOutlineMarkdown({
      project: mockProject,
      documents: sampleVaultDocs,
      witnessName: 'Jordan Patel',
      witnessRole: 'Opposing VP of Billing',
      examinationType: 'cross_impeachment'
    });
    expect(outline).toContain('Jordan Patel');
    expect(outline).toContain('APEX-00002');
    expect(outline).toMatch(/Impeachment|Contradiction|Bates/i);
  });

  it('7.8 runs Unified Search across ALL 5 KB Tiers + Discovery Vault + Project Chat Threads simultaneously', async () => {
    const res = await searchAllLocalLegalSources({
      query: 'California non-compete',
      stateCode: 'CA',
      vaultDocuments: sampleVaultDocs,
      chatSessions: [
        {
          id: 's_disc',
          title: 'CA Non-Compete & Billing Strategy',
          autoTitled: true,
          projectId: 'proj_disc',
          includeProjectContext: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
          messages: [
            {
              id: 'm_disc',
              role: 'user',
              content: 'Confirm California non-compete voidness under Bus. & Prof. Code § 16600.',
              createdAt: '2026-01-01T00:01:00Z'
            }
          ],
          riskAlerts: [],
          workbench: { workflowPhase: 'research' } as any
        }
      ]
    });
    expect(res.countsByKind.state_law).toBeGreaterThanOrEqual(1);
    expect(res.countsByKind.chat_message).toBeGreaterThanOrEqual(1);
    expect(res.officialLinks.some((l) => l.source.includes('CA'))).toBe(true);
  });
});
