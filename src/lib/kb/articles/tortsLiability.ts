import type { LegalPlaybook } from '../../types/legal';

export const TORTS_LIABILITY_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'negligence-comparative-fault',
    title: 'Negligence Elements, Comparative vs. Contributory Fault & Tort Damages',
    category: 'torts_liability',
    riskRange: 'Tier 2–4 (Short Personal Injury SOLs & Contributory Bars)',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. State Tort Law (Restatement 3d Torts + State Comparative Fault Statutes)',
    aliases: ['negligence', 'personal injury', 'slip and fall', 'car accident', 'comparative fault', 'contributory negligence', 'duty breach causation damages'],
    summary:
      'Structured tort liability evaluation: Duty, Breach, Actual & Proximate Causation, Damages, plus decisive state-by-state comparative vs. pure contributory negligence bars.',
    elementsOrTest: [
      'Four Prima Facie Elements: (1) Legal Duty of reasonable care (or statutory standard under negligence per se); (2) Breach of duty; (3) Causation (actual "but-for" cause AND proximate/foreseeable legal cause); (4) Cognizable Damages.',
      'State Fault Rules (CRITICAL — verify via lookup_state_law!): Pure Comparative (CA, NY, WA — recovers even at 90% fault); Modified 50% Bar (CO, GA, UT — barred at >=50%); Modified 51% Bar (TX, FL, IL, PA — barred at >=51%); Pure Contributory Negligence (VA, NC, MD, AL, DC — even 1% plaintiff fault can BAR ALL RECOVERY!).'
    ],
    keyAuthorities: ['Restatement (Third) of Torts: Liability for Physical and Emotional Harm', 'State Comparative Fault & Tort Reform Statutes'],
    affirmativeDefenses: [
      'Contributory/comparative negligence',
      'Express assumption of risk (written liability waiver — enforceability varies widely by state and generally cannot waive gross negligence!)',
      'Superseding intervening cause breaking proximate causation',
      'Government Tort Claims Act short notice bar (often 60–180 days!)'
    ],
    criticalDeadlinesAndTraps: [
      'Personal injury SOLs are as short as 1 YEAR (KY, TN; LA extended to 2 years for torts after July 2024!) or 2 years (CA, TX, FL, IL, PA) — ALWAYS verify via lookup_state_law!',
      'Claims against cities, counties, public transit, or state agencies often require filing an administrative notice of claim within 60–180 DAYS!'
    ],
    intakeQuestions: ['In which state and on what exact date did the injury occur, is any government entity involved, and is plaintiff fault disputed?'],
    discoveryChecklist: ['Incident/police reports, surveillance video preservation demand, medical bills & subrogation liens, witness statements, insurance policy limits'],
    draftingAndArgumentGuidance: ['Run lookup_state_law + damages_and_interest_calculator(state_code=...) + sol_tracker_calculator.'],
    counterarguments: [{ label: 'Medical Lien & Subrogation Deductions', distinction: 'Health insurers, Medicare/Medicaid, and workers’ comp carriers often hold statutory reimbursement liens against tort settlements — model net recovery via settlement_net_recovery_calculator!' }],
    escalationCriteria: {
      criticalImmediate: ['Government tort notice deadline or personal injury SOL expiring within <= 30 days, or video evidence about to be overwritten'],
      highCounselUrgent: ['Serious bodily injury, disputed liability in a contributory-negligence state, or insurance carrier denying claim'],
      moderateActiveMatter: ['Evaluating damages, fault split, or settlement offer'],
      planningDrafting: ['Preparing preservation notice or demand package'],
      informationalReference: ['Educational overview of negligence & comparative fault']
    },
    practiceNotes: ['Send an immediate video/evidence preservation notice after premises or vehicle incidents — commercial CCTV routinely overwrites in 7–30 days.'],
    calculators: ['damages_and_interest_calculator', 'sol_tracker_calculator', 'settlement_net_recovery_calculator'],
    templateIds: ['tpl-demand-letter', 'tpl-litigation-hold'],
    relatedRuleIds: ['fre-408'],
    references: ['Restatement (Third) of Torts', 'State Comparative Fault Statutes'],
    relatedIds: ['settlement-demand-strategy', 'ediscovery-spoliation-37e']
  },
  {
    id: 'defamation-anti-slapp',
    title: 'Defamation (Libel & Slander), First Amendment Limits & Anti-SLAPP Risks',
    category: 'torts_liability',
    riskRange: 'Tier 2–3 (Short 1-Year SOL & Fee-Shifting Anti-SLAPP Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'State Defamation & Anti-SLAPP Statutes + U.S. Const. Amend. I',
    aliases: ['defamation', 'libel', 'slander', 'anti-SLAPP', 'actual malice', 'online review', 'Section 230', 'false statement'],
    summary:
      'Evaluates defamation claims, constitutional protections for opinion and public-figure speech (New York Times v. Sullivan), Section 230 platform immunity, short 1-year SOLs, and the severe financial risk of triggering a mandatory fee-shifting Anti-SLAPP motion.',
    elementsOrTest: [
      'Four Core Elements: (1) False and defamatory statement of FACT (pure opinion & rhetorical hyperbole are protected!); (2) Unprivileged publication to a third party; (3) Fault (negligence for private figure; "Actual Malice" — knowledge of falsity or reckless disregard — for public officials/figures); (4) Special damages (unless defamation per se: crime, loathsome disease, business/professional unfitness, etc.).',
      'Anti-SLAPP Risk Check (verify via lookup_state_law!): Filing a weak defamation suit over public-interest speech or online reviews in a strong Anti-SLAPP state (CA, TX, NY, WA, OR, NV, etc.) can lead to rapid dismissal AND mandatory payment of the defendant’s attorney fees!',
      'Communications Decency Act § 230 (47 U.S.C. § 230): Shields interactive platforms (Google, Yelp, Reddit) from liability for third-party user posts — claims target the actual speaker/author.'
    ],
    keyAuthorities: ['New York Times Co. v. Sullivan, 376 U.S. 254 (1964)', 'Gertz v. Robert Welch, Inc., 418 U.S. 323 (1974)', '47 U.S.C. § 230', 'State Anti-SLAPP Statutes'],
    affirmativeDefenses: ['Substantial truth (absolute defense)', 'Protected opinion / hyperbole', 'Absolute litigation privilege (court filings/testimony) & fair-report privilege', '1-year single-publication rule SOL (common in CA, NY, TX, IL, etc.)'],
    criticalDeadlinesAndTraps: [
      'Many states impose a SHORT 1-YEAR statute of limitations for defamation running from FIRST publication (single-publication rule)!',
      'Several states require serving a prompt written retraction demand before recovering punitive/general damages against news publishers.'
    ],
    intakeQuestions: ['Is the statement a provably false assertion of fact or subjective opinion, is the target a public figure, and does the governing state have a strong Anti-SLAPP law?'],
    discoveryChecklist: ['Archived/timestamped copies of exact publications (URLs + screenshots), retraction demand, proof of falsity, proof of lost contracts/reputation'],
    draftingAndArgumentGuidance: ['ALWAYS check antiSlappStrength via lookup_state_law before recommending filing a defamation suit or aggressive threat letter.'],
    counterarguments: [{ label: 'Streisand Effect & Fee-Shifting', distinction: 'A heavy-handed threat over a negative consumer review can both amplify publicity and trigger mandatory Anti-SLAPP attorney fees.' }],
    escalationCriteria: {
      criticalImmediate: ['1-year defamation SOL expiring within <= 30 days or served with Anti-SLAPP motion'],
      highCounselUrgent: ['Active viral false factual allegations harming business or received defamation threat'],
      moderateActiveMatter: ['Evaluating retraction demand or Anti-SLAPP defense'],
      planningDrafting: ['Drafting measured retraction/cease-and-desist letter'],
      informationalReference: ['Educational overview of defamation & Anti-SLAPP']
    },
    practiceNotes: ['Remember that federal circuits split on whether state Anti-SLAPP procedural mechanisms apply in federal diversity court (e.g., 9th Cir. applies portions of CA Anti-SLAPP; 2nd/5th/11th/D.C. Circuits largely reject state procedural provisions as conflicting with FRCP 12/56).'],
    calculators: ['sol_tracker_calculator'],
    templateIds: ['tpl-cease-desist', 'tpl-research-memo'],
    relatedRuleIds: ['const-amend-1', 'frcp-12'],
    references: ['NYT v. Sullivan (1964)', '47 U.S.C. § 230', 'State Anti-SLAPP Statutes'],
    relatedIds: ['first-amendment-due-process', 'pleadings-rule12b6']
  },
  {
    id: 'fraud-misrepresentation',
    title: 'Fraud, Fraudulent Inducement & Negligent Misrepresentation (FRCP 9(b))',
    category: 'torts_liability',
    riskRange: 'Tier 2–3 (Heightened Pleading & Clear-and-Convincing Burden)',
    defaultMaxTier: 2,
    jurisdictionScope: 'State Tort Law + FRCP 9(b) Heightened Pleading',
    aliases: ['fraud', 'fraudulent inducement', 'misrepresentation', 'Rule 9(b)', 'economic loss rule', 'scienter'],
    summary:
      'Analyzes intentional fraud and negligent misrepresentation claims, strict FRCP 9(b) particularity pleading, the economic-loss rule separating tort fraud from ordinary contract breach, and integration-clause anti-reliance traps.',
    elementsOrTest: [
      'Five Fraud Elements: (1) False representation (or omission under duty to disclose) of a MATERIAL PAST OR PRESENT FACT; (2) Scienter (knowledge of falsity or reckless disregard); (3) Intent to induce reliance; (4) Justifiable/reasonable reliance; (5) Resulting damages.',
      'FRCP 9(b) Particularity: Complaint MUST specify the exact "who, what, when, where, and how" of every fraudulent statement — general allegations fail Rule 12(b)(6)!',
      'Heightened Burden: Most states require proving intentional fraud by CLEAR AND CONVINCING evidence.'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 9(b)', 'Restatement (Second) of Torts §§ 525–552'],
    affirmativeDefenses: [
      'Economic Loss Rule (bars dressing up a broken contractual promise as a tort unless independent duty or pre-contract fraudulent inducement)',
      'Explicit Non-Reliance / Anti-Reliance Clause in an integrated contract (e.g., Delaware Abry Partners rule)',
      'Future predictions/opinions/puffery are NOT actionable fraud unless made with zero present intent to perform'
    ],
    criticalDeadlinesAndTraps: [
      'A broken promise to do something in the future is BREACH OF CONTRACT, not fraud — unless proving the speaker never intended to perform at the moment of promising.',
      'Check state fraud SOL & discovery-rule accrual via lookup_state_law.'
    ],
    intakeQuestions: ['What exact statement was made, by whom, on what date, in what document/email, and does the signed contract contain an express non-reliance clause?'],
    discoveryChecklist: ['Pre-signing pitch decks, emails, financial statements, signed contract merger/non-reliance clauses, internal documents showing contemporaneous knowledge of falsity'],
    draftingAndArgumentGuidance: ['Build a Rule 9(b) particularity chart mapping each misstatement to Speaker | Date | Exhibit/Bates | Exact Quote | Why False When Made.'],
    counterarguments: [{ label: 'Fraud Carve-Out Beats Liability Caps', distinction: 'Well-pleaded intentional fraud generally cannot be disclaimed by a contract’s Limitation of Liability cap as a matter of public policy!' }],
    escalationCriteria: {
      criticalImmediate: ['Active financial fraud / asset dissipation requiring emergency freeze or SOL <= 30 days'],
      highCounselUrgent: ['Substantial fraudulent inducement dispute or Rule 9(b) motion to dismiss'],
      moderateActiveMatter: ['Evaluating fraud vs. contract breach pleading strategy'],
      planningDrafting: ['Drafting Rule 9(b) particularity chart or research memo'],
      informationalReference: ['Educational overview of fraud & FRCP 9(b)']
    },
    practiceNotes: ['If fraud is alleged in a commercial deal, preserve pre-contract communications immediately — they are the primary proof of scienter.'],
    calculators: ['damages_and_interest_calculator', 'sol_tracker_calculator'],
    templateIds: ['tpl-motion-brief', 'tpl-demand-letter'],
    relatedRuleIds: ['frcp-9', 'frcp-12'],
    references: ['Fed. R. Civ. P. 9(b)', 'Restatement (Second) of Torts §§ 525–552'],
    relatedIds: ['contract-formation-breach', 'pleadings-rule12b6', 'consumer-udap-warranties']
  },
  {
    id: 'settlement-demand-strategy',
    title: 'Settlement Valuation (BATNA / EV), FRE 408 Demands & Release Terms',
    category: 'torts_liability',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 3,
    jurisdictionScope: 'FRE 408 + FRCP 68 + State Contract/Release Law',
    aliases: ['settlement', 'BATNA', 'expected value', 'demand letter', 'general release', 'Rule 68 offer of judgment', 'mediation'],
    summary:
      'Quantitative and tactical framework for evaluating settlement offers against litigation expected value (fees, costs, liens, probability, delay), leveraging FRE 408 and FRCP 68, and avoiding release drafting traps.',
    elementsOrTest: [
      'Net Expected Value (BATNA): Compare Risk-Adjusted Trial EV (`Win% × Expected Verdict - Fees - Costs - Expected Liens`) against Net Settlement (`Offer - Fees - Liens`) plus time/stress/collectability.',
      'FRCP 68 Leverage: A defending party serving a Rule 68 Offer of Judgment >= 14 days before trial shifts post-offer taxable costs if the plaintiff rejects and fails to beat the offer at trial.',
      'Key Settlement Agreement Terms: Payment schedule + default acceleration, scope of Mutual vs. One-Way Release (known/unknown claims — e.g., Cal. Civ. Code § 1542!), dismissal with prejudice (FRCP 41(a)), tax allocation (1099 vs. W-2 vs. § 104(a)(2) physical injury), confidentiality & non-disparagement.'
    ],
    keyAuthorities: ['Fed. R. Evid. 408', 'Fed. R. Civ. P. 41(a), 68', 'IRC § 104(a)(2)'],
    affirmativeDefenses: ['Binding settlement reached in email/mediation can be enforced even before formal long-form agreement unless conditioned explicitly on signed final writing!'],
    criticalDeadlinesAndTraps: [
      'FRCP 68 Offer of Judgment expires after 14 days — calculate exposure carefully before rejecting!',
      'Confirm whether Medicare/Medicaid or ERISA health-plan liens must be satisfied out of settlement proceeds.'
    ],
    intakeQuestions: ['What is the realistic liability probability, likely verdict range, current settlement offer, fee structure (contingency vs. hourly), and any liens?'],
    discoveryChecklist: ['Itemized damages summary, insurance policy limits, lien payoff letters, fee agreement'],
    draftingAndArgumentGuidance: ['Run run_legal_calculator("settlement_net_recovery_calculator", ...) and draft demand correspondence using tpl-demand-letter.'],
    counterarguments: [{ label: 'Collectability & Insolvency Risk', distinction: 'A $500,000 judgment against an uninsured or judgment-proof LLC may be worth far less than a $100,000 guaranteed cash settlement.' }],
    escalationCriteria: {
      criticalImmediate: ['FRCP 68 14-day offer or settlement deadline expiring within <= 3 days'],
      highCounselUrgent: ['Evaluating formal settlement agreement or mediation bracket strategy'],
      moderateActiveMatter: ['Drafting FRE 408 demand letter or modeling trial EV'],
      planningDrafting: ['Preparing settlement term sheet'],
      informationalReference: ['Educational overview of settlement valuation & releases']
    },
    practiceNotes: ['Never threaten criminal prosecution in a civil settlement demand — doing so violates attorney ethics rules and risks extortion claims.'],
    calculators: ['settlement_net_recovery_calculator', 'damages_and_interest_calculator'],
    templateIds: ['tpl-demand-letter', 'tpl-severance-checklist'],
    relatedRuleIds: ['fre-408', 'frcp-68'],
    references: ['Fed. R. Evid. 408', 'Fed. R. Civ. P. 68'],
    relatedIds: ['contract-formation-breach', 'negligence-comparative-fault']
  }
];
