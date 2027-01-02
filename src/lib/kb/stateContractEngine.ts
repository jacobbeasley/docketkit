/**
 * Deterministic 51-Jurisdiction State-Specific Contract Assembly Engine.
 * Combines DocketKit's clean-room Personal & Business contract templates
 * with all 51 validated U.S. State + D.C. statutory profiles to produce
 * state-tailored contracts, required-field checklists, and compliance alerts.
 */

import type {
  LegalTemplateEntry,
  StateContractHook,
  StateContractNotesDataset,
  StateLawProfile,
  StatePracticeAppendix
} from '../types/legal';
import { lintContractDraft, type ContractLintReport } from '../utils/legalLinters';
import { resolveStatePracticeAppendix } from './stateContractNotes';
import { renderTemplateWithVariables } from './templatesAndClauses';

export const COMMUNITY_PROPERTY_STATES = new Set([
  'AZ',
  'CA',
  'ID',
  'LA',
  'NV',
  'NM',
  'TX',
  'WA',
  'WI'
]);

export const JURY_WAIVER_RESTRICTED_STATES = new Set(['CA', 'GA', 'NC']);

export interface TemplateFieldChecklistItem {
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  helpText?: string;
  filled: boolean;
  value: string;
}

export interface StateContractAssemblyResult {
  templateId: string;
  templateTitle: string;
  audience: 'personal' | 'business' | 'both';
  stateCode: string;
  stateName: string;
  federalCircuit: string;
  fieldsChecklist: TemplateFieldChecklistItem[];
  missingRequiredFields: string[];
  stateComplianceAlerts: string[];
  stateAddendumMarkdown: string;
  statePracticeAppendix?: StatePracticeAppendix;
  renderedMarkdown: string;
  lintReport: ContractLintReport;
}

function inferHooks(template: LegalTemplateEntry): StateContractHook[] {
  if (template.stateClauseHooks && template.stateClauseHooks.length > 0) {
    return template.stateClauseHooks;
  }
  const hooks = new Set<StateContractHook>(['governing_law']);
  const hay = `${template.id} ${template.title} ${template.category}`.toLowerCase();
  if (/lease|sublease|roommate|eviction|tenant|landlord/.test(hay)) hooks.add('residential_lease');
  if (/non-compete|noncompete|restrictive|severance|founder/.test(hay)) hooks.add('non_compete');
  if (/contractor|consulting|employment|offer/.test(hay)) hooks.add('worker_classification');
  if (/saas|subscription|msa|equipment/.test(hay)) hooks.add('auto_renewal');
  if (/dpa|privacy|nda|data/.test(hay)) hooks.add('privacy_recording');
  if (/prenup|cohabit|divorce|marital/.test(hay)) hooks.add('community_property');
  if (/will|trust|poa|power|deed|prenup|child/.test(hay)) hooks.add('estate_witness_notary');
  if (/settlement|release|termination|severance/.test(hay)) hooks.add('settlement_1542');
  if (/loan|promissory|guaranty/.test(hay)) hooks.add('usury_promissory');
  if (/msa|saas|operating|partnership|bylaws|commercial|purchase|sale/.test(hay)) hooks.add('jury_waiver');
  return Array.from(hooks);
}

/**
 * Builds the state-specific statutory addendum & compliance alerts for any
 * (template × stateProfile) pair across all 50 U.S. States + D.C.
 */
export function buildStateContractOverlay(
  template: LegalTemplateEntry,
  state: StateLawProfile
): { alerts: string[]; addendumMarkdown: string } {
  const hooks = inferHooks(template);
  const alerts: string[] = [];
  const clauses: string[] = [];
  const stCode = state.stateCode.toUpperCase();

  clauses.push(
    `### Governing Law & Limitations Baseline (${state.stateName})\n` +
      `This instrument shall be governed by and construed in accordance with the substantive laws of the **${state.stateName}** (${state.federalCircuit}), without regard to conflict-of-laws principles. ` +
      `For reference, ${state.stateName}'s general written contract statute of limitations is **${state.statutesOfLimitations.writtenContract}** (${state.statutesOfLimitations.citations.slice(0, 2).join('; ') || state.civilProcedure.proceduralCode}).`
  );

  if (hooks.includes('residential_lease')) {
    const lt = state.realEstateAndLandlordTenant;
    const req = state.realEstateQuirks?.landlordTenantQuirks;
    alerts.push(
      `${state.stateName} Residential Lease Law: Security Deposit Cap = ${lt.securityDepositCap}; Return Deadline = ${lt.securityDepositReturnDays}; Non-Payment Notice = ${lt.evictionNoticeNonPayment}${req ? `; Entry Notice = ${req.noticeOfEntryHours}` : ''}.`
    );
    clauses.push(
      `### ${state.stateName} Residential Landlord-Tenant Statutory Disclosures\n` +
        `- **Security Deposit Cap:** ${lt.securityDepositCap}.\n` +
        `- **Security Deposit Return Deadline:** ${lt.securityDepositReturnDays}.\n` +
        `- **Implied Warranty of Habitability:** ${lt.habitabilitySummary}.\n` +
        `- **Statutory Non-Payment Notice Baseline:** ${lt.evictionNoticeNonPayment}.` +
        (req
          ? `\n- **Landlord Notice of Entry:** ${req.noticeOfEntryHours}.\n` +
            `- **Rent Control / Just-Cause Rules:** ${req.rentControlOrJustCause}.\n` +
            `- **Deposit Trust Account / Interest:** ${req.depositTrustOrInterestRule}.\n` +
            `- **Short-Term Rental Compliance:** ${req.shortTermRentalNote}.`
          : '')
    );
  }

  if (hooks.includes('non_compete')) {
    const nc = state.contractsAndEmployment;
    if (nc.nonCompeteStatus === 'banned') {
      alerts.push(
        `CRITICAL (${state.stateName}): Post-employment non-compete clauses are GENERALLY VOID / BANNED (${nc.nonCompeteSummary}). Remove any employee non-compete restriction and rely solely on NDA/trade-secret protection unless a narrow statutory sale-of-business exception applies.`
      );
      clauses.push(
        `### ${state.stateName} Restrictive Covenant Statutory Override (Non-Compete Void Notice)\n` +
          `Pursuant to **${state.stateName}** law (${nc.nonCompeteSummary}), any post-employment non-competition covenant is **void and unenforceable** except to the narrow extent expressly permitted by statute (such as a bona fide sale of business goodwill). The Parties expressly sever any prohibited non-compete restriction while preserving lawful confidentiality and trade secret protections.`
      );
    } else if (nc.nonCompeteStatus === 'heavily_restricted' || nc.nonCompeteStatus === 'restricted') {
      alerts.push(
        `${state.stateName} Restrictive Covenant Restrictions: ${nc.nonCompeteSummary}. Verify compensation thresholds, mandatory advance written notice, and blue-pencil rules before execution.`
      );
      clauses.push(
        `### ${state.stateName} Restrictive Covenant Compliance Notice\n` +
          `Any non-compete or non-solicitation provision in this Agreement is subject to **${state.stateName}** statutory restrictions: ${nc.nonCompeteSummary}.`
      );
    } else {
      clauses.push(
        `### ${state.stateName} Restrictive Covenant Reasonableness Standard\n` +
          `Under **${state.stateName}** law (${nc.nonCompeteSummary}), restrictive covenants must be narrowly tailored in duration, geographic scope, and legitimate business interest.`
      );
    }
  }

  if (hooks.includes('worker_classification')) {
    const wc = state.contractsAndEmployment;
    if (wc.workerClassificationStandard === 'abc_test' || wc.workerClassificationStandard === 'modified_abc') {
      alerts.push(
        `${state.stateName} applies a strict ${wc.workerClassificationStandard.toUpperCase()} worker classification test (${wc.workerClassificationSummary}). Contract labels alone do NOT establish 1099 independent contractor status.`
      );
    }
    clauses.push(
      `### ${state.stateName} Worker Classification Compliance\n` +
        `The Parties acknowledge that **${state.stateName}** evaluates independent contractor vs. employee status under: **${wc.workerClassificationSummary}**. Contractual recitals do not override statutory misclassification standards.`
    );
  }

  if (hooks.includes('auto_renewal') && state.contractsAndEmployment.autoRenewalLawSummary) {
    alerts.push(
      `${state.stateName} Auto-Renewal Statute: ${state.contractsAndEmployment.autoRenewalLawSummary}`
    );
    clauses.push(
      `### ${state.stateName} Automatic Renewal Disclosure\n` +
        `If this Agreement contains an automatic renewal provision, the Parties shall comply with **${state.stateName}** auto-renewal notice and cancellation requirements: ${state.contractsAndEmployment.autoRenewalLawSummary}.`
    );
  }

  if (hooks.includes('community_property')) {
    if (COMMUNITY_PROPERTY_STATES.has(stCode)) {
      alerts.push(
        `${state.stateName} is a COMMUNITY PROPERTY state. Property and debts acquired during marriage are presumed 50/50 community property unless validly characterized by written agreement with full financial disclosure.`
      );
      clauses.push(
        `### ${state.stateName} Community Property Regime Notice\n` +
          `The Parties acknowledge that **${state.stateName}** is a **community property jurisdiction**. Any transmutation or alteration of community versus separate property rights requires strict compliance with ${state.stateName} statutory formalities, full and fair written financial disclosure, and voluntary execution (independent legal counsel strongly recommended).`
      );
    } else if (stCode === 'AK') {
      alerts.push(
        'Alaska is an optional community property state (opt-in by written community property agreement); otherwise equitable distribution applies.'
      );
      clauses.push(
        `### Alaska Marital Property Regime Notice\n` +
          `Alaska follows equitable distribution by default, with an optional statutory opt-in community property regime (Alaska Stat. § 34.77).`
      );
    } else {
      clauses.push(
        `### ${state.stateName} Equitable Distribution Property Regime\n` +
          `${state.stateName} is an equitable distribution (common-law marital property) jurisdiction. Enforceability of marital agreements requires full financial disclosure, voluntariness, and absence of unconscionability.`
      );
    }
  }

  if (hooks.includes('jury_waiver') && JURY_WAIVER_RESTRICTED_STATES.has(stCode)) {
    const authority =
      stCode === 'CA'
        ? 'Grafton Partners v. Superior Court, 36 Cal. 4th 944 (2005)'
        : stCode === 'GA'
          ? 'Bank South, N.A. v. Howard, 264 Ga. 339 (1994)'
          : 'N.C. Gen. Stat. § 22B-10 (statutory prohibition on pre-dispute jury waivers)';
    alerts.push(
      `CRITICAL (${state.stateName}): Pre-dispute contractual jury trial waivers are UNENFORCEABLE in ${state.stateName} state courts (${authority}). Use an express arbitration clause (FAA) or judicial reference if non-jury adjudication is desired.`
    );
    clauses.push(
      `### ${state.stateName} Pre-Dispute Jury Waiver Limitation\n` +
        `Notice: Pre-dispute contractual waivers of the right to a civil jury trial are generally unenforceable in **${state.stateName}** courts (${authority}). Any jury waiver herein applies only to the maximum extent permitted by applicable law.`
    );
  }

  if (hooks.includes('settlement_1542')) {
    if (stCode === 'CA') {
      alerts.push(
        'California Civil Code § 1542: A general release does NOT extend to unknown claims unless the releasing party expressly quotes and waives Cal. Civ. Code § 1542.'
      );
      clauses.push(
        `### California Civil Code § 1542 Express Waiver\n` +
          `Each releasing Party expressly waives and relinquishes all rights and benefits afforded by **California Civil Code Section 1542**, which provides:\n\n` +
          `> *"A GENERAL RELEASE DOES NOT EXTEND TO CLAIMS THAT THE CREDITOR OR RELEASING PARTY DOES NOT KNOW OR SUSPECT TO EXIST IN HIS OR HER FAVOR AT THE TIME OF EXECUTING THE RELEASE AND THAT, IF KNOWN BY HIM OR HER, WOULD HAVE MATERIALLY AFFECTED HIS OR HER SETTLEMENT WITH THE DEBTOR OR RELEASED PARTY."*`
      );
    } else if (stCode === 'MT' || stCode === 'ND' || stCode === 'SD') {
      const statCite =
        stCode === 'MT'
          ? 'Mont. Code Ann. § 28-1-1602'
          : stCode === 'ND'
            ? 'N.D. Cent. Code § 9-13-02'
            : 'S.D. Codified Laws § 20-7-11';
      alerts.push(
        `${state.stateName} Unknown-Claims Statute (${statCite}): A general release does not extend to unknown claims unless expressly waived in writing.`
      );
      clauses.push(
        `### ${state.stateName} Unknown-Claims Statutory Waiver (${statCite})\n` +
          `Each releasing Party acknowledges **${statCite}** (which provides that a general release does not extend to claims the creditor does not know or suspect to exist in the creditor's favor at the time of executing the release) and expressly waives its protection to the fullest extent permitted by ${state.stateName} law.`
      );
    }
  }

  if (hooks.includes('estate_witness_notary')) {
    const isWillOrTrust = /\b(?:will|trust|testament)\b/i.test(`${template.id} ${template.title}`);
    const extra =
      stCode === 'LA'
        ? isWillOrTrust
          ? 'Louisiana follows Civil Law notarial testament and forced-heirship rules (La. Civ. Code art. 1577) — consult a Louisiana notary/attorney before execution.'
          : 'Execute in Louisiana authentic-act form before a Louisiana Notary Public and two (2) disinterested adult witnesses (La. Civ. Code art. 1833).'
        : stCode === 'VT'
          ? 'Verify Vermont witness execution requirements (14 V.S.A. § 5 — 2+ credible witnesses).'
          : `Execute before at least two (2) disinterested adult witnesses and a commissioned ${state.stateName} Notary Public (self-proving affidavit / acknowledgment) where required by ${state.stateName} statute.`;
    alerts.push(`${state.stateName} Execution / Formalities: ${extra}`);
    clauses.push(
      `### ${state.stateName} Execution, Witness & Notarization Formalities\n` +
        `${extra}${isWillOrTrust ? '' : ' Where recording in public land records is required, ensure county/parish margin and notary acknowledgment compliance.'}`
    );
  }

  if (hooks.includes('privacy_recording')) {
    const pe = state.privacyEvidenceAndConsumer;
    alerts.push(
      `${state.stateName} Privacy & Recording Law: ${pe.comprehensivePrivacyLaw}; Recording Consent = ${pe.recordingConsentSummary}.`
    );
    clauses.push(
      `### ${state.stateName} Privacy & Electronic Communications Compliance\n` +
        `- **Comprehensive State Privacy Framework:** ${pe.comprehensivePrivacyLaw}.\n` +
        `- **Recording Consent Rule:** ${pe.recordingConsentSummary}.`
    );
  }

  if (hooks.includes('usury_promissory')) {
    alerts.push(
      `${state.stateName} Usury & Consumer Lending Guardrail: Verify ${state.stateName}'s maximum statutory interest rate cap (usury law) and licensing rules before charging interest on personal or commercial loans.`
    );
    clauses.push(
      `### ${state.stateName} Usury Savings Clause\n` +
        `Notwithstanding anything to the contrary herein, in no event shall the interest rate charged or collected exceed the maximum lawful rate permitted under **${state.stateName}** usury statutes. Any excess payment shall be credited to principal or refunded.`
    );
  }

  if (hooks.includes('consumer_udap')) {
    const pe = state.privacyEvidenceAndConsumer;
    clauses.push(
      `### ${state.stateName} Consumer Protection & Statutory Disclosure Notice\n` +
        `Nothing in this Agreement waives non-waivable statutory consumer rights or remedies under **${state.stateName}** unfair and deceptive practices law (${pe.udapStatute}).`
    );
  }

  if (hooks.includes('real_estate_deed_recording')) {
    const dq = state.realEstateQuirks?.deedExecution;
    const witnessLine = dq
      ? dq.witnessCount > 0
        ? `Requires **${dq.witnessCount} subscribing witness(es)** PLUS **Notary Public acknowledgment**`
        : 'Requires **Notary Public acknowledgment** (no additional subscribing witnesses required by state statute)'
      : 'Execute before a commissioned Notary Public (and two subscribing witnesses where required by state statute)';
    alerts.push(
      `${state.stateName} Deed & Recording Formalities: ${witnessLine.replace(/\*\*/g, '')}${dq ? ` | Spousal/Homestead: ${dq.spousalOrHomesteadRule} | Transfer Tax: ${dq.transferTaxNote}` : ''}.`
    );
    clauses.push(
      `### ${state.stateName} Deed Execution, Homestead & Recording Requirements\n` +
        `- **Execution Formalities:** ${witnessLine}.\n` +
        (dq
          ? `- **Spousal / Homestead Joinder:** ${dq.spousalOrHomesteadRule}.\n` +
            `- **Transfer Tax / Non-Disclosure Note:** ${dq.transferTaxNote}.\n` +
            `- **Recording Office & Closing Custom:** Record with the **${dq.recordingOffice}** (${dq.closingCustom.replace(/_/g, ' ')}).`
          : `- **Recording Office:** Record in the county/parish land records where the real property is located.`)
    );
  }

  if (hooks.includes('real_estate_disclosure_closing')) {
    const sq = state.realEstateQuirks?.salesAndFinancingQuirks;
    const dq = state.realEstateQuirks?.deedExecution;
    alerts.push(
      `${state.stateName} Real Estate Sales & Financing Quirks: ${sq ? `Security Instrument = ${sq.securityInstrument.replace(/_/g, ' ').toUpperCase()} (${sq.foreclosureType.replace(/_/g, ' ')} foreclosure); Seller Disclosure = ${sq.sellerDisclosureStatute}${sq.attorneyReviewPeriod ? `; Attorney Review = ${sq.attorneyReviewPeriod}` : ''}` : 'Verify mandatory seller property condition disclosures, earnest-money escrow, and federal Lead-Based Paint (pre-1978, 42 U.S.C. § 4852d)'}.`
    );
    clauses.push(
      `### ${state.stateName} Real Estate Disclosure, Financing & Closing Addendum\n` +
        `- **Federal Lead-Based Paint Disclosure (42 U.S.C. § 4852d):** For any residential dwelling built prior to 1978, Seller must deliver the EPA/HUD lead-based paint pamphlet, disclose known hazards, and allow a 10-day inspection period unless waived.\n` +
        (sq
          ? `- **${state.stateName} Seller Property Disclosure:** ${sq.sellerDisclosureStatute}.\n` +
            `- **Security Instrument & Foreclosure Custom:** **${sq.securityInstrument.replace(/_/g, ' ').toUpperCase()}** (${sq.foreclosureType.replace(/_/g, ' ')} foreclosure).` +
            (sq.attorneyReviewPeriod ? `\n- **Attorney Review Period:** ${sq.attorneyReviewPeriod}.` : '') +
            (dq ? `\n- **Closing Practice:** ${dq.closingCustom.replace(/_/g, ' ')} (${dq.transferTaxNote}).` : '') +
            `\n- **Land Contract / Seller-Financing Protections:** ${sq.landContractProtectionNote}.`
          : `- **State Disclosures:** Comply with all mandatory ${state.stateName} residential/commercial seller disclosure and earnest-money escrow statutes.`)
    );
  }

  if (hooks.includes('mechanics_lien_construction')) {
    const cq = state.realEstateQuirks?.constructionAndLiens;
    const payIfPaidBanned = new Set(['CA', 'NY', 'NC', 'WI', 'SC', 'VA']).has(stCode);
    alerts.push(
      `${state.stateName} Construction & Mechanics' Lien Law: ${cq ? `Preliminary Notice = ${cq.preliminaryNoticeRule}; Statutory Lien Waivers = ${cq.statutoryLienWaiverForms ? `REQUIRED (${cq.statutoryLienCitation})` : `Standard commercial forms (${cq.statutoryLienCitation})`}; Licensing/Deposit = ${cq.contractorLicenseAndDepositRule}` : 'Verify state contractor licensing, mechanics’ lien preliminary notice, and 3-day federal home-solicitation rescission (16 CFR Part 429)'}${payIfPaidBanned ? `; Pay-if-Paid Clauses = RESTRICTED/VOID in ${state.stateName}` : ''}.`
    );
    clauses.push(
      `### ${state.stateName} Construction, Contractor Licensing & Mechanics' Lien Disclosures\n` +
        (cq
          ? `- **Preliminary Notice Requirement:** ${cq.preliminaryNoticeRule}.\n` +
            `- **Statutory Lien Waiver Forms:** ${cq.statutoryLienWaiverForms ? `**${state.stateName} mandates statutory lien waiver forms**` : 'No single mandatory statutory form; use clear conditional/unconditional waivers'} (${cq.statutoryLienCitation}).\n` +
            `- **Contractor Licensing & Deposit Cap:** ${cq.contractorLicenseAndDepositRule}.\n`
          : '') +
        (payIfPaidBanned
          ? `- **Subcontract Payment & Anti-Indemnity Guardrail:** **${state.stateName}** voids or strictly restricts "pay-if-paid" contingent payment clauses and broad-form construction indemnity; payment timing shall be construed as a reasonable "pay-when-paid" period to preserve enforceability.\n`
          : '') +
        `- **Federal 3-Business-Day Right of Rescission (16 CFR Part 429):** Where this contract qualifies as a covered home-solicitation sale, Owner has three (3) business days to cancel in writing.`
    );
  }

  if (hooks.includes('ip_publicity_privacy')) {
    const pe = state.privacyEvidenceAndConsumer;
    const invNoticeStates = new Set(['CA', 'WA', 'IL', 'MN', 'KS', 'DE', 'NC', 'NJ', 'NY', 'UT']);
    const hasInvCarveout = invNoticeStates.has(stCode);
    alerts.push(
      `${state.stateName} IP, Publicity & Privacy Rules: ${pe.comprehensivePrivacyLaw}${hasInvCarveout ? `; Mandatory Employee Invention-Assignment Carve-Out Notice applies in ${state.stateName}` : ''}; Verify ${state.stateName} Right of Publicity / NIL consent & FTC 16 CFR Part 255 endorsement disclosures.`
    );
    clauses.push(
      `### ${state.stateName} Intellectual Property, Right of Publicity & Privacy Compliance\n` +
        `- **State Privacy Framework:** ${pe.comprehensivePrivacyLaw}.\n` +
        `- **Right of Publicity & Likeness Consent:** Any commercial use of an individual's name, image, voice, or likeness must comply with **${state.stateName}** statutory and common-law right-of-publicity rules (and parental/guardian consent for minors).\n` +
        (hasInvCarveout
          ? `- **Statutory Employee Invention Carve-Out (${state.stateName}):** No assignment herein applies to an invention developed entirely on an individual's own time without using employer equipment, supplies, facilities, or trade secrets, except as expressly permitted by **${state.stateName}** statute.`
          : `- **Federal & State IP Formalities:** Ensure written signed assignments for copyrights (17 U.S.C. § 204(a)) and patents (35 U.S.C. § 261), and DTSA whistleblower notice (18 U.S.C. § 1833(b)) for individuals.`)
    );
  }

  const officialPortal = state.officialResources[0]
    ? `[${state.officialResources[0].label}](${state.officialResources[0].url})`
    : state.officialDomains.join(', ');

  const addendumMarkdown =
    `## State-Specific Statutory Addendum — ${state.stateName} (${state.stateCode})\n\n` +
    clauses.join('\n\n') +
    `\n\n*Official ${state.stateName} Statutory Verification Portal:* ${officialPortal}`;

  return { alerts, addendumMarkdown };
}

/**
 * Deterministically assembles a complete state-specific contract for ANY
 * (template × 51-state profile) pair, calls out all required fields, injects
 * state statutory clauses, and runs the deterministic contract linter.
 */
export function assembleStateSpecificContract(
  template: LegalTemplateEntry,
  state: StateLawProfile,
  userValues: Record<string, string> = {},
  notesDataset?: StateContractNotesDataset | null
): StateContractAssemblyResult {
  const mergedValues: Record<string, string> = {
    governing_state: state.stateName,
    state_name: state.stateName,
    ...userValues
  };
  if (!mergedValues.governing_state?.trim()) {
    mergedValues.governing_state = state.stateName;
  }

  const fieldsChecklist: TemplateFieldChecklistItem[] = template.variables.map((v) => {
    const val = (mergedValues[v.key] ?? '').trim();
    return {
      key: v.key,
      label: v.label,
      placeholder: v.placeholder,
      required: v.required !== false,
      helpText: v.helpText,
      filled: Boolean(val),
      value: val
    };
  });

  const missingRequiredFields = fieldsChecklist
    .filter((f) => f.required && !f.filled)
    .map((f) => `${f.label} ({{${f.key}}})`);

  const baseRendered = renderTemplateWithVariables(template, mergedValues);
  const { alerts, addendumMarkdown } = buildStateContractOverlay(template, state);

  const renderedMarkdown = `${baseRendered.trimEnd()}\n\n---\n\n${addendumMarkdown}\n`;
  const isNonContractDoc =
    ['litigation_brief', 'discovery', 'correspondence', 'compliance'].includes(template.category) ||
    /(?:notice|checklist|application|itemization|deed|will|codicil|poa|consent|note|bylaws|severance-checklist|affidavit|waiver|change-order|pip-termination|parenting-plan|terms-privacy)/i.test(
      template.id
    );
  const lintReport = lintContractDraft(renderedMarkdown, {
    isNonContractDoc,
    ignoredTerms: [
      ...Object.values(mergedValues),
      ...template.variables.map((v) => v.placeholder),
      template.title,
      state.stateName
    ]
  });

  const statePracticeAppendix = resolveStatePracticeAppendix(
    template.id,
    state.stateCode,
    state.stateName,
    notesDataset
  );

  return {
    templateId: template.id,
    templateTitle: template.title,
    audience: template.audience ?? 'business',
    stateCode: state.stateCode,
    stateName: state.stateName,
    federalCircuit: state.federalCircuit,
    fieldsChecklist,
    missingRequiredFields,
    stateComplianceAlerts: alerts,
    stateAddendumMarkdown: addendumMarkdown,
    statePracticeAppendix,
    renderedMarkdown,
    lintReport
  };
}
