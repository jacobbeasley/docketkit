import type { LegalPlaybook } from '../../types/legal';

export const EMPLOYMENT_LABOR_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'at-will-wrongful-termination',
    title: 'At-Will Employment, Wrongful Termination & Retaliation',
    category: 'employment_labor',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. State Common Law + Federal/State Retaliation Statutes',
    aliases: ['wrongful termination', 'fired', 'at-will', 'retaliation', 'whistleblower', 'constructive discharge', 'final paycheck'],
    summary:
      'Distinguishes lawful at-will discharge from unlawful termination violating anti-discrimination statutes, whistleblower/public-policy exceptions, implied contracts, or Montana’s statutory good-cause regime.',
    elementsOrTest: [
      'At-Will Default: In 49 states (Montana requires good cause post-probation), either party may end employment at any time for any lawful reason.',
      'Three Core Common-Law Exceptions (state-dependent — verify via lookup_state_law): (1) Public Policy (fired for refusing illegal act, jury duty, workers’ comp, whistleblowing); (2) Implied Contract (handbook progressive-discipline promises without clear disclaimers); (3) Covenant of Good Faith & Fair Dealing (minority of states).',
      'Statutory Retaliation Elements: (1) Protected activity (reporting discrimination, wage theft, OSHA/SEC violation, FMLA request); (2) Materially adverse employment action; (3) Causal link (temporal proximity, pretext).'
    ],
    keyAuthorities: ['State Wrongful Discharge & Whistleblower Statutes', 'Burlington Northern & Santa Fe Ry. v. White, 548 U.S. 53 (2006) (retaliation standard)'],
    affirmativeDefenses: ['Documented legitimate non-retaliatory business reason (performance/RIF)', 'Clear at-will disclaimer in offer letter and signed handbook acknowledgment'],
    criticalDeadlinesAndTraps: [
      'Final paycheck laws carry heavy waiting-time penalties in states like California (immediate upon involuntary termination!).',
      'Administrative filing deadlines can be short: 180 or 300 days for EEOC; 30–180 days for certain OSHA/SOX whistleblower claims!'
    ],
    intakeQuestions: ['Which state did the employee work in, what protected activity or complaint preceded termination, and what documents (offer letter, reviews, emails) exist?'],
    discoveryChecklist: ['Offer letter, handbook, performance reviews, comparators, termination email, and timeline of protected complaints'],
    draftingAndArgumentGuidance: ['Check state-specific at-will exceptions and final-pay rules via lookup_state_law before advising.'],
    counterarguments: [{ label: 'Unfair vs. Illegal Firing', distinction: 'Being fired unfairly or for personality clash is generally lawful unless tied to a protected class, protected activity, public policy, or contract.' }],
    escalationCriteria: {
      criticalImmediate: ['Short agency filing deadline (e.g., 30-day OSHA or 180/300-day EEOC) within <= 14 days'],
      highCounselUrgent: ['Recent termination with potential discrimination/retaliation or severance deadline running'],
      moderateActiveMatter: ['Evaluating wrongful termination claim or HR termination risk audit'],
      planningDrafting: ['Drafting offer letter or termination checklist'],
      informationalReference: ['Educational overview of at-will employment']
    },
    practiceNotes: ['Retaliation claims often succeed even when the underlying discrimination complaint fails, so long as the employee had a reasonable good-faith belief.'],
    calculators: ['sol_tracker_calculator', 'settlement_net_recovery_calculator'],
    templateIds: ['tpl-employment-offer', 'tpl-severance-checklist', 'tpl-research-memo'],
    relatedRuleIds: ['frcp-26'],
    references: ['Burlington Northern (2006)', 'State Employment Codes'],
    relatedIds: ['workplace-discrimination-title7', 'severance-owbpa-releases', 'flsa-worker-misclassification']
  },
  {
    id: 'workplace-discrimination-title7',
    title: 'Workplace Discrimination, Harassment & ADA Accommodations (Title VII / ADA / ADEA)',
    category: 'employment_labor',
    riskRange: 'Tier 2–3 (180/300-Day EEOC Exhaustion)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (Title VII, ADA, ADEA, PWFA) + Stricter State Civil Rights Laws',
    aliases: ['discrimination', 'Title VII', 'EEOC', 'ADA accommodation', 'hostile work environment', 'ADEA age', 'harassment', 'FMLA'],
    summary:
      'Framework for federal and state workplace discrimination, hostile work environment, ADA/PWFA reasonable accommodation duties, FMLA interference/retaliation, and mandatory EEOC administrative exhaustion.',
    elementsOrTest: [
      'Coverage Thresholds: Title VII & ADA apply to employers with >=15 employees; ADEA (age 40+) applies at >=20 employees; FMLA at >=50 employees within 75 miles (many state laws like CA FEHA / NYSHRL cover far smaller employers — 1 to 5+ employees!).',
      'Disparate Treatment (McDonnell Douglas): Protected class -> qualified -> adverse action (any harm respecting terms/conditions per Muldrow v. City of St. Louis, 2024) -> inference of discrimination / pretext.',
      'Hostile Work Environment: Conduct based on protected trait that is severe OR pervasive enough to alter employment conditions (lower standard in some states like NY/CA).',
      'Mandatory Exhaustion: Must file EEOC charge within 180 days (or 300 days in states with a Fair Employment Practices Agency) and receive Right-to-Sue letter (then strictly 90 days to sue in federal court!).'
    ],
    keyAuthorities: ['42 U.S.C. § 2000e (Title VII)', '42 U.S.C. § 12101 (ADA)', '29 U.S.C. § 621 (ADEA)', 'Muldrow v. City of St. Louis, 601 U.S. 346 (2024)'],
    affirmativeDefenses: ['Faragher/Ellerth affirmative defense (no tangible employment action + reasonable anti-harassment policy + employee failed to report)', 'Undue hardship (ADA) or legitimate non-discriminatory business reason'],
    criticalDeadlinesAndTraps: [
      'STRICT 180/300-day EEOC filing deadline from the discrete discriminatory act.',
      'STRICT 90-day federal court filing clock once the EEOC Notice of Right to Sue is received!'
    ],
    intakeQuestions: ['How many employees does the company have, what state is the workplace in, and on what date did the last discriminatory act occur?'],
    discoveryChecklist: ['Comparator disciplinary records, HR complaints & investigation notes, interactive-process emails (ADA), performance history'],
    draftingAndArgumentGuidance: ['Check state anti-discrimination agency filing deadlines (often 1–3 years, longer than federal EEOC!) via lookup_state_law.'],
    counterarguments: [{ label: 'State Laws Often More Protective', distinction: 'CA FEHA, NYSHRL, and IL IHRA have lower employer-size thresholds, no federal damages caps, and longer filing windows.' }],
    escalationCriteria: {
      criticalImmediate: ['EEOC 180/300-day deadline or 90-day Right-to-Sue window expiring within <= 14 days'],
      highCounselUrgent: ['Active harassment, denied medical accommodation, or received EEOC charge'],
      moderateActiveMatter: ['Internal HR investigation or evaluating administrative charge'],
      planningDrafting: ['Drafting internal memo or preservation hold'],
      informationalReference: ['Educational overview of Title VII / ADA / ADEA']
    },
    practiceNotes: ['Under the Ending Forced Arbitration of Sexual Assault and Sexual Harassment Act (EFAA), pre-dispute arbitration clauses cannot force sexual harassment claims out of court.'],
    calculators: ['sol_tracker_calculator'],
    templateIds: ['tpl-litigation-hold', 'tpl-research-memo'],
    relatedRuleIds: ['frcp-12', 'frcp-56'],
    references: ['Title VII, ADA, ADEA, PWFA', 'Muldrow (2024)'],
    relatedIds: ['at-will-wrongful-termination', 'severance-owbpa-releases', 'arbitration-forum-governing-law']
  },
  {
    id: 'flsa-worker-misclassification',
    title: 'FLSA Wage & Hour, Overtime & Independent Contractor Misclassification',
    category: 'employment_labor',
    riskRange: 'Tier 2–3 (Liquidated Double Damages + Personal Liability)',
    defaultMaxTier: 2,
    jurisdictionScope: 'Federal FLSA (29 U.S.C. § 201) + State Wage & ABC-Test Laws',
    aliases: ['FLSA', 'overtime', 'misclassification', '1099 vs W2', 'ABC test', 'AB 5', 'exempt non-exempt', 'unpaid wages'],
    summary:
      'Evaluates independent contractor vs. employee classification (federal Economic Realities vs. strict state ABC tests) and overtime exemption tests (salary basis, salary threshold, and duties test).',
    elementsOrTest: [
      'Federal FLSA Economic Realities Test: Evaluates totality of circumstances — opportunity for profit/loss, investments, permanence, nature/degree of control, integral to business, skill/initiative.',
      'Strict State ABC Test (CA, MA, NJ, etc.): Worker is PRESUMED AN EMPLOYEE unless hiring entity proves ALL THREE: (A) free from control; (B) work outside usual course of business; (C) independently established trade/business.',
      'Overtime Exemptions: Requires BOTH salary-basis/threshold test AND actual job duties test (Executive, Administrative, Professional, Computer, Outside Sales) — job title alone never makes someone exempt!'
    ],
    keyAuthorities: ['29 U.S.C. §§ 206, 207, 213, 216(b)', '29 C.F.R. Part 541', 'Dynamex Operations West, Inc. v. Superior Court (Cal. 2018)'],
    affirmativeDefenses: ['Bona fide executive/administrative/professional exemption', 'Statutory ABC-test exemption (e.g., licensed professionals or B2B exemption under Cal. Lab. Code § 2776)'],
    criticalDeadlinesAndTraps: [
      'FLSA SOL is 2 years (3 years for willful violations) with mandatory DOUBLE liquidated damages + fee-shifting — and corporate officers controlling payroll can face PERSONAL liability!',
      'Signing a "1099 Independent Contractor Agreement" does NOT defeat misclassification if actual working conditions fail the ABC or Economic Realities test.'
    ],
    intakeQuestions: ['In which state does the worker perform services, is the work core to the company’s main product/service, and does the worker serve other clients?'],
    discoveryChecklist: ['Contractor agreement, invoices, scheduling/Slack directives, company-issued laptops/email accounts, time logs'],
    draftingAndArgumentGuidance: ['ALWAYS run run_legal_calculator("worker_classification_check", { state_code, ... }) AND lookup_state_law before advising on 1099 engagements.'],
    counterarguments: [{ label: 'Multi-Agency Exposure', distinction: 'A single misclassification audit can trigger parallel IRS payroll tax, state unemployment, workers’ comp, and wage-and-hour claims.' }],
    escalationCriteria: {
      criticalImmediate: ['DOL/state labor audit notice or collective action complaint received'],
      highCounselUrgent: ['ABC-test failure detected in CA/MA/NJ or systemic unpaid overtime exposure'],
      moderateActiveMatter: ['Auditing contractor vs. employee role prior to hiring'],
      planningDrafting: ['Drafting compliant 1099 consulting agreement'],
      informationalReference: ['Educational overview of FLSA & ABC test']
    },
    practiceNotes: ['Never assume salaried employees are automatically exempt from overtime — verify both salary threshold and primary duties.'],
    calculators: ['worker_classification_check', 'sol_tracker_calculator'],
    templateIds: ['tpl-independent-contractor', 'tpl-employment-offer'],
    relatedRuleIds: ['frcp-23'],
    references: ['29 U.S.C. § 201 et seq.', '29 C.F.R. Part 541'],
    relatedIds: ['at-will-wrongful-termination', 'non-compete-trade-secrets']
  },
  {
    id: 'non-compete-trade-secrets',
    title: 'Non-Competes, Non-Solicits & Trade Secret Misappropriation (DTSA)',
    category: 'employment_labor',
    riskRange: 'Tier 1–3 (State Ban Traps & TRO Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'State Statutory Law (Highly Variable!) + Federal DTSA (18 U.S.C. § 1836)',
    aliases: ['non-compete', 'non-solicit', 'trade secrets', 'DTSA', 'restrictive covenant', 'California 16600', 'garden leave'],
    summary:
      'Navigates sharply diverging state non-compete laws (total bans vs. salary thresholds vs. reasonableness) alongside federal/state trade secret remedies when employees depart for competitors.',
    elementsOrTest: [
      'State Law Controls Non-Competes: Banned almost completely in CA, MN, OK, ND (and CA imposes affirmative civil liability for even attempting to enforce a void non-compete!); subject to strict salary thresholds & advance notice in CO, WA, IL, MA, OR, DC, VA, MD, ME, RI, NH.',
      'Reasonableness Test (in states permitting them): Must protect a legitimate business interest (trade secrets/goodwill), be narrowly tailored in duration, geography, and scope, and be supported by valid consideration.',
      'Trade Secrets (DTSA 18 U.S.C. § 1836 / UTSA): (1) Information with independent economic value from not being generally known; (2) Reasonable efforts to maintain secrecy; (3) Misappropriation (improper acquisition, use, or disclosure).'
    ],
    keyAuthorities: ['18 U.S.C. §§ 1833(b), 1836 (DTSA)', 'Cal. Bus. & Prof. Code §§ 16600, 16600.1, 16600.5', 'Uniform Trade Secrets Act'],
    affirmativeDefenses: ['Statutory non-compete ban or failure to meet state salary threshold/advance-notice rule', 'Lack of reasonable secrecy measures or general industry skill/knowledge', 'Missing DTSA § 1833(b) whistleblower notice bars exemplary damages/fees'],
    criticalDeadlinesAndTraps: [
      'ALWAYS check lookup_state_law for the worker’s state of residence/employment (and verify live via DuckDuckGo MCP if recent 2024–2026 salary thresholds changed!).',
      'Departing employees must NEVER download company files, client lists, or code to personal drives — even in states where non-competes are banned, trade secret theft triggers immediate TROs and damages!'
    ],
    intakeQuestions: ['Where does the employee live and work, what is their total compensation, and were any company files/customer lists taken?'],
    discoveryChecklist: ['Signed agreement + consideration/notice dates, USB/cloud download logs, exit-interview records'],
    draftingAndArgumentGuidance: ['Use lookup_state_law + clause-non-compete-solicit to strip unenforceable non-competes and strengthen NDA/DTSA protections.'],
    counterarguments: [{ label: 'Choice-of-Law Override', distinction: 'States like California (Cal. Lab. Code § 925), Washington, and Colorado void out-of-state choice-of-law clauses designed to dodge local non-compete bans!', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['Active trade secret exfiltration or cease-and-desist / TRO served on departing employee'],
      highCounselUrgent: ['Evaluating non-compete enforceability before accepting a competing job or hiring a competitor’s employee'],
      moderateActiveMatter: ['Auditing company restrictive-covenant templates across multiple states'],
      planningDrafting: ['Drafting compliant NDA / non-solicit agreement'],
      informationalReference: ['Educational comparison of state non-compete laws']
    },
    practiceNotes: ['Remember that the FTC’s 2024 nationwide non-compete rule was set aside by federal court order (Ryan LLC v. FTC), leaving STATE statutes as the primary governing law!'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-mutual-nda', 'tpl-cease-desist', 'tpl-litigation-hold'],
    relatedRuleIds: ['usc-18-1836', 'frcp-65'],
    references: ['18 U.S.C. § 1836', 'State Restrictive Covenant Statutes'],
    relatedIds: ['nda-confidentiality', 'tro-preliminary-injunction', 'flsa-worker-misclassification']
  },
  {
    id: 'severance-owbpa-releases',
    title: 'Severance Agreements, OWBPA / ADEA Waivers & NLRB Limits',
    category: 'employment_labor',
    riskRange: 'Tier 2–3 (21/45-Day OWBPA Clock)',
    defaultMaxTier: 2,
    jurisdictionScope: 'Federal OWBPA/ADEA (29 U.S.C. § 626(f)) + NLRB + State Release Rules',
    aliases: ['severance', 'separation agreement', 'OWBPA', '21 days', '45 days', '7 day revocation', 'McLaren Macomb', '1542 waiver'],
    summary:
      'Compliance and negotiation playbook for employee separation agreements: mandatory OWBPA age-40+ waiting/revocation periods, group layoff disclosures, NLRB non-disparagement limits, and state-specific release rules.',
    elementsOrTest: [
      'OWBPA Requirements (Age 40+, 29 U.S.C. § 626(f)): Plain-language waiver specifically referencing ADEA, extra consideration beyond earned wages, written advice to consult counsel, >=21 days to consider (or >=45 days + decisional-unit age/title chart for group layoffs of 2+), and mandatory 7-day post-signing revocation period.',
      'Protected Agency Carve-Outs: Release MUST NOT bar filing EEOC/SEC/NLRB charges, cooperating with government agencies, or collecting statutory whistleblower awards.',
      'NLRB McLaren Macomb (2023): Overbroad confidentiality and non-disparagement clauses offered to non-supervisory employees can violate NLRA § 7 unless narrowly tailored with clear NLRA carve-outs.'
    ],
    keyAuthorities: ['Older Workers Benefit Protection Act, 29 U.S.C. § 626(f)', 'McLaren Macomb, 372 NLRB No. 58 (2023)'],
    affirmativeDefenses: ['Defective OWBPA disclosure invalidates ADEA release (Oubre v. Entergy Operations — employee need not even tender back severance to sue under ADEA!)'],
    criticalDeadlinesAndTraps: [
      'Employers CANNOT withhold already-earned final wages or accrued payable PTO as leverage to force signing a severance release!',
      'Verify employee’s 21/45-day review deadline and 7-day revocation window.'
    ],
    intakeQuestions: ['Is the departing employee 40 or older, is this an individual exit or a group layoff (2+ employees), and in which state?'],
    discoveryChecklist: ['Draft severance agreement, offer letter/equity vesting schedule, OWBPA decisional-unit disclosure table'],
    draftingAndArgumentGuidance: ['Use tpl-severance-checklist and verify state rules (e.g., Cal. Civ. Code § 1542 & SB 331) via lookup_state_law.'],
    counterarguments: [{ label: 'Negotiable Lever Points', distinction: 'Employees often successfully negotiate COBRA subsidies, extended equity exercise windows, neutral reference wording, and mutual non-disparagement.' }],
    escalationCriteria: {
      criticalImmediate: ['Severance signing deadline or 7-day revocation period expires within <= 3 days'],
      highCounselUrgent: ['Reviewing severance release involving potential discrimination/retaliation claims or age 40+'],
      moderateActiveMatter: ['Negotiating severance package terms'],
      planningDrafting: ['Drafting OWBPA-compliant separation agreement'],
      informationalReference: ['Educational overview of OWBPA & severance']
    },
    practiceNotes: ['Always verify stock option post-termination exercise windows (often 90 days unless explicitly extended!).'],
    calculators: ['sol_tracker_calculator'],
    templateIds: ['tpl-severance-checklist'],
    relatedRuleIds: ['fre-408'],
    references: ['29 U.S.C. § 626(f)', 'McLaren Macomb (NLRB 2023)'],
    relatedIds: ['at-will-wrongful-termination', 'workplace-discrimination-title7']
  }
];
