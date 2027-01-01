import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { executeLegalTool } from '../src/lib/ai/toolExecutor';
import { getSkillById } from '../src/lib/kb/skills';
import { assembleStateSpecificContract } from '../src/lib/kb/stateContractEngine';
import { setStateLawDatasetForTests } from '../src/lib/kb/stateLaw';
import { setTemplatesClausesDatasetForTests } from '../src/lib/kb/templatesAndClauses';
import type { StateLawDataset, TemplatesClausesDataset } from '../src/lib/types/legal';

const DATA_DIR = path.resolve(__dirname, '..', 'public', 'data');

let templatesDs: TemplatesClausesDataset;
let statesDs: StateLawDataset;

beforeAll(() => {
  templatesDs = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'templates-clauses.json'), 'utf8')
  ) as TemplatesClausesDataset;
  statesDs = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'state-law.json'), 'utf8')
  ) as StateLawDataset;
  setTemplatesClausesDatasetForTests(templatesDs);
  setStateLawDatasetForTests(statesDs);
});

describe('51-Jurisdiction Personal & Business Contract Template KB', () => {
  it('includes 68+ comprehensive personal and business contract templates across all major categories (incl. 29 real estate templates)', () => {
    expect(templatesDs.templates.length).toBeGreaterThanOrEqual(68);
    expect(statesDs.states.length).toBe(51);
    expect(statesDs.states.every((s) => Boolean(s.realEstateQuirks))).toBe(true);

    const personal = templatesDs.templates.filter((t) => t.audience === 'personal');
    const business = templatesDs.templates.filter(
      (t) => (t.audience ?? 'business') === 'business' || t.audience === 'both'
    );
    expect(personal.length).toBeGreaterThanOrEqual(31);
    expect(business.length).toBeGreaterThanOrEqual(34);

    const ids = new Set(templatesDs.templates.map((t) => t.id));
    const requiredCoreIds = [
      // Real Estate (29 templates: Residential, Commercial, Deeds, Financing & Construction)
      'tpl-residential-lease',
      'tpl-residential-sublease',
      'tpl-roommate-agreement',
      'tpl-lease-termination',
      'tpl-eviction-notice-pay-or-quit',
      'tpl-real-estate-purchase-offer',
      'tpl-quitclaim-deed',
      'tpl-commercial-lease-agreement',
      'tpl-commercial-sublease-agreement',
      'tpl-lease-amendment-extension',
      'tpl-short-term-vacation-rental',
      'tpl-property-management-agreement',
      'tpl-rental-application-screening',
      'tpl-notice-to-enter-premises',
      'tpl-security-deposit-itemization',
      'tpl-general-warranty-deed',
      'tpl-special-warranty-deed',
      'tpl-commercial-real-estate-psa',
      'tpl-rent-to-own-lease-option',
      'tpl-seller-financing-land-contract',
      'tpl-co-ownership-tic-agreement',
      'tpl-easement-and-right-of-way',
      'tpl-residential-construction-remodel',
      'tpl-private-mortgage-deed-of-trust',
      'tpl-month-to-month-rental',
      'tpl-move-in-out-inspection-checklist',
      'tpl-residential-pet-addendum',
      'tpl-purchase-counteroffer-repair-addendum',
      'tpl-buyer-broker-representation-agreement',
      // Personal Finance & Sales
      'tpl-personal-loan-agreement',
      'tpl-promissory-note',
      'tpl-vehicle-bill-of-sale',
      'tpl-general-bill-of-sale',
      'tpl-personal-guaranty',
      'tpl-release-liability-waiver',
      // Family, Estate & POA
      'tpl-prenuptial-agreement',
      'tpl-cohabitation-agreement',
      'tpl-divorce-marital-settlement',
      'tpl-last-will-testament',
      'tpl-revocable-living-trust',
      'tpl-durable-financial-poa',
      'tpl-healthcare-poa-living-will',
      'tpl-child-medical-travel-consent',
      // Business Formation & Commercial
      'tpl-llc-operating-agreement',
      'tpl-general-partnership-agreement',
      'tpl-founders-shareholder-agreement',
      'tpl-corporate-bylaws',
      'tpl-business-asset-purchase',
      'tpl-equipment-lease',
      'tpl-sale-of-goods-ucc',
      // Core Commercial, HR, Privacy & Settlement
      'tpl-mutual-nda',
      'tpl-independent-contractor'
    ];
    for (const id of requiredCoreIds) {
      expect(ids.has(id), `Missing core contract template: ${id}`).toBe(true);
    }
  });

  it('enforces strict variable-to-placeholder alignment across every template', () => {
    for (const tpl of templatesDs.templates) {
      expect(tpl.variables.length, `${tpl.id} must declare template variables`).toBeGreaterThanOrEqual(2);

      const declared = new Set(tpl.variables.map((v) => v.key));
      const usedInBody = new Set<string>();
      for (const m of tpl.templateMarkdown.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)) {
        usedInBody.add(m[1]);
      }

      // Every {{placeholder}} in templateMarkdown must be declared in variables[]
      for (const key of usedInBody) {
        expect(
          declared.has(key),
          `${tpl.id} uses undeclared placeholder {{${key}}} in templateMarkdown`
        ).toBe(true);
      }

      // Every declared variable must be used in templateMarkdown
      for (const key of declared) {
        expect(
          usedInBody.has(key),
          `${tpl.id} declares unused variable "${key}" not present in templateMarkdown`
        ).toBe(true);
      }
    }
  });

  it('validates ALL templates × ALL 51 U.S. jurisdictions (2,300+ state-tailored contracts) with 0 leftover placeholders and 0 broken Section cross-refs', () => {
    let totalValidated = 0;

    for (const tpl of templatesDs.templates) {
      const sampleValues: Record<string, string> = {};
      for (const v of tpl.variables) {
        sampleValues[v.key] = v.placeholder || `Sample ${v.label}`;
      }

      for (const st of statesDs.states) {
        const res = assembleStateSpecificContract(tpl, st, {
          ...sampleValues,
          governing_state: st.stateName
        });
        totalValidated++;

        expect(res.missingRequiredFields.length, `${tpl.id} × ${st.stateCode} missing fields`).toBe(0);
        expect(
          res.renderedMarkdown,
          `${tpl.id} × ${st.stateCode} missing state statutory addendum`
        ).toContain(`State-Specific Statutory Addendum — ${st.stateName} (${st.stateCode})`);

        // Zero leftover {{...}} template tokens when all variables are populated
        const leftoverTokens = res.renderedMarkdown.match(/\{\{[a-zA-Z0-9_]+\}\}/g);
        expect(
          leftoverTokens,
          `${tpl.id} × ${st.stateCode} has leftover placeholders: ${leftoverTokens?.join(', ')}`
        ).toBeNull();

        // Zero broken Section N cross-references
        const brokenRefs = res.lintReport.issues.filter((i) => i.code === 'broken_section_ref');
        expect(
          brokenRefs.length,
          `${tpl.id} × ${st.stateCode} has broken section refs: ${brokenRefs.map((b) => b.message).join('; ')}`
        ).toBe(0);
      }
    }

    expect(totalValidated).toBeGreaterThanOrEqual(44 * 51);
  });

  it('injects exact state statutory compliance rules for CA, TX, NY, GA, and LA', () => {
    const byCode = (code: string) => statesDs.states.find((s) => s.stateCode === code)!;
    const byId = (id: string) => templatesDs.templates.find((t) => t.id === id)!;

    // 1. CA Residential Lease: deposit cap, return deadline, habitability
    const caLease = assembleStateSpecificContract(byId('tpl-residential-lease'), byCode('CA'));
    expect(caLease.renderedMarkdown).toContain('California Residential Landlord-Tenant Statutory Disclosures');
    expect(caLease.stateComplianceAlerts.some((a) => /California Residential Lease Law/i.test(a))).toBe(true);

    // 2. CA vs. TX Prenuptial Agreement: Community Property regime
    const txPrenup = assembleStateSpecificContract(byId('tpl-prenuptial-agreement'), byCode('TX'));
    expect(txPrenup.renderedMarkdown).toContain('Texas Community Property Regime Notice');
    expect(txPrenup.stateComplianceAlerts.some((a) => /COMMUNITY PROPERTY/i.test(a))).toBe(true);

    // 3. CA Founders/APA (non_compete + jury_waiver): flags CA non-compete ban & Grafton Partners jury waiver ban
    const caFounders = assembleStateSpecificContract(byId('tpl-founders-shareholder-agreement'), byCode('CA'));
    expect(caFounders.stateComplianceAlerts.some((a) => /non-compete.*VOID|BANNED/i.test(a))).toBe(true);
    expect(caFounders.stateComplianceAlerts.some((a) => /Grafton Partners/i.test(a))).toBe(true);

    // 4. GA Commercial APA: flags Bank South jury waiver ban
    const gaApa = assembleStateSpecificContract(byId('tpl-business-asset-purchase'), byCode('GA'));
    expect(gaApa.stateComplianceAlerts.some((a) => /Bank South/i.test(a))).toBe(true);

    // 5. CA Mutual Lease Termination: injects Cal. Civ. Code § 1542 unknown-claims waiver
    const caTerm = assembleStateSpecificContract(byId('tpl-lease-termination'), byCode('CA'));
    expect(caTerm.renderedMarkdown).toContain('California Civil Code Section 1542');

    // 6. LA Last Will & Testament: flags Civil Law notarial testament rules
    const laWill = assembleStateSpecificContract(byId('tpl-last-will-testament'), byCode('LA'));
    expect(laWill.renderedMarkdown).toContain('La. Civ. Code art. 1577');
  });

  it('registers the contract-template-assembly-by-state agent skill and executes assemble_state_contract_template tool', async () => {
    const skill = getSkillById('contract-template-assembly-by-state');
    expect(skill).toBeDefined();
    expect(skill!.checklist.length).toBeGreaterThanOrEqual(5);

    const toolRes = (await executeLegalTool(
      'assemble_state_contract_template',
      {
        template_id: 'tpl-residential-lease',
        state_code: 'NY',
        field_values: {
          landlord_name: 'Empire Holdings LLC',
          tenant_name: 'Alex Rivera',
          monthly_rent: '$3,200'
        }
      },
      {
        compactMode: false,
        isCloudOrExternalMcp: false,
        includeProjectContext: false,
        project: null,
        serializeProject: () => ({}),
        getProjectDocuments: async () => [],
        getProjectDocumentById: async () => null,
        saveWorkProductDraft: async () => null,
        onWorkbenchPatch: () => {}
      }
    )) as {
      stateCode: string;
      fieldsChecklist: Array<{ key: string; filled: boolean }>;
      missingRequiredFields: string[];
      stateComplianceAlerts: string[];
      renderedMarkdown: string;
    };

    expect(toolRes.stateCode).toBe('NY');
    expect(toolRes.fieldsChecklist.length).toBeGreaterThanOrEqual(6);
    expect(toolRes.missingRequiredFields.length).toBeGreaterThan(0);
    expect(toolRes.stateComplianceAlerts.some((a) => /New York Residential Lease Law/i.test(a))).toBe(true);
    expect(toolRes.renderedMarkdown).toContain('Empire Holdings LLC');
    expect(toolRes.renderedMarkdown).toContain('State-Specific Statutory Addendum — New York (NY)');
  });

  it('injects accurate per-state real estate quirks for deeds (FL 2-witness), mortgages (TX Deed of Trust), sales (NY PCDA), and construction (CA statutory lien waivers)', () => {
    const fl = statesDs.states.find((s) => s.stateCode === 'FL')!;
    const tx = statesDs.states.find((s) => s.stateCode === 'TX')!;
    const ny = statesDs.states.find((s) => s.stateCode === 'NY')!;
    const ca = statesDs.states.find((s) => s.stateCode === 'CA')!;

    const deedTpl = templatesDs.templates.find((t) => t.id === 'tpl-general-warranty-deed')!;
    const flDeed = assembleStateSpecificContract(deedTpl, fl);
    expect(flDeed.renderedMarkdown).toMatch(/2 subscribing witness/i);
    expect(flDeed.renderedMarkdown).toMatch(/homestead/i);

    const mtgTpl = templatesDs.templates.find((t) => t.id === 'tpl-private-mortgage-deed-of-trust')!;
    const txMtg = assembleStateSpecificContract(mtgTpl, tx);
    expect(txMtg.renderedMarkdown).toMatch(/DEED OF TRUST/i);
    expect(txMtg.renderedMarkdown).toMatch(/non judicial/i);

    const psaTpl = templatesDs.templates.find((t) => t.id === 'tpl-commercial-real-estate-psa')!;
    const nyPsa = assembleStateSpecificContract(psaTpl, ny);
    expect(nyPsa.renderedMarkdown).toMatch(/attorney/i);
    expect(nyPsa.renderedMarkdown).toMatch(/PCDA|Property Condition Disclosure/i);

    const constrTpl = templatesDs.templates.find((t) => t.id === 'tpl-residential-construction-remodel')!;
    const caConstr = assembleStateSpecificContract(constrTpl, ca);
    expect(caConstr.renderedMarkdown).toMatch(/mandates statutory lien waiver forms/i);
    expect(caConstr.renderedMarkdown).toMatch(/8132|7159|1,000|10%/i);
  });
});
