import type { LegalPlaybook } from '../../types/legal';

export const REAL_ESTATE_CONSUMER_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'commercial-residential-leases',
    title: 'Commercial & Residential Lease Review (Habitability, CAM, Defaults & Guarantees)',
    category: 'real_estate_consumer',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'State Landlord–Tenant & Real Property Statutes (Highly State-Specific)',
    aliases: ['lease review', 'commercial lease', 'residential lease', 'habitability', 'mold', 'broken heat', 'CAM charges', 'constructive eviction'],
    summary:
      'Contrasts commercial lease traps (NNN/CAM escalations, personal guarantees, continuous-operation clauses, holdover 200% penalties) with residential tenant protections (implied warranty of habitability, repair-and-deduct, anti-retaliation).',
    elementsOrTest: [
      'Residential Implied Warranty of Habitability: Almost every state (Arkansas is a notable outlier) implies a non-waivable landlord duty to maintain essential heat, water, plumbing, weatherproofing, and safe electrical systems.',
      'Constructive Eviction: Substantial interference making premises uninhabitable/unusable + written notice & reasonable opportunity to cure + tenant ACTUALLY VACATES within a reasonable time.',
      'Commercial Lease Risk Pillars: Triple-Net (NNN) CAM audit rights & caps, personal guarantee burn-off / "Good Guy" clause, assignment/sublease consent ("not unreasonably withheld"), default cure periods (5–10 days monetary / 30 days non-monetary), and holdover rate caps.'
    ],
    keyAuthorities: ['State Residential Landlord–Tenant Acts (URLTA analogues)', 'State Commercial Real Property Codes'],
    affirmativeDefenses: ['Tenant caused damage beyond normal wear and tear', 'Failure to give written notice before withholding rent (withholding rent improperly can trigger eviction in many states!)'],
    criticalDeadlinesAndTraps: [
      'WARNING: Withholding rent unilaterally without following your state’s EXACT statutory escrow/repair-and-deduct procedure can lead to an eviction filing — check lookup_state_law first!',
      'Commercial personal guarantees expose a business owner’s personal home/savings if the LLC defaults.'
    ],
    intakeQuestions: ['Is this a residential or commercial lease, which state/city is the property in (local rent-control ordinances often apply!), and has written notice been sent?'],
    discoveryChecklist: ['Executed lease & addenda, timestamped repair photos/inspection reports, written maintenance requests, rent payment ledger'],
    draftingAndArgumentGuidance: ['Check state habitability and deposit rules via lookup_state_law; score commercial lease traps via contract_risk_scorer.'],
    counterarguments: [{ label: 'Municipal Ordinances', distinction: 'Major cities (NYC, SF, LA, Seattle, Chicago, DC) enforce local tenant protections far stricter than statewide baselines.' }],
    escalationCriteria: {
      criticalImmediate: ['Active lockout, utility shutoff, or imminent eviction hearing within <= 7 days'],
      highCounselUrgent: ['Severe habitability failure, lease default notice, or commercial personal guarantee'],
      moderateActiveMatter: ['Negotiating commercial lease redlines or sending written repair demand'],
      planningDrafting: ['Reviewing lease before signing'],
      informationalReference: ['Educational overview of lease law']
    },
    practiceNotes: ['Self-help evictions (changing locks, removing doors, shutting off utilities) are illegal for residential landlords in virtually every U.S. state.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['fre-408'],
    references: ['Uniform Residential Landlord and Tenant Act (URLTA)', 'State Property Codes'],
    relatedIds: ['security-deposits-eviction', 'indemnification-liability-caps']
  },
  {
    id: 'security-deposits-eviction',
    title: 'Security Deposit Return Statutes, Eviction Notices & Unlawful Detainer',
    category: 'real_estate_consumer',
    riskRange: 'Tier 1–3 (Short 3–14 Day Eviction Clocks)',
    defaultMaxTier: 2,
    jurisdictionScope: 'State Landlord–Tenant Statutes (Strictly State-Specific)',
    aliases: ['security deposit', 'eviction', 'unlawful detainer', 'pay or quit', 'wrongful withholding', 'small claims landlord'],
    summary:
      'Governs strict statutory deadlines for landlords to itemize and return residential security deposits (often carrying 2x–3x statutory bad-faith penalties!) and rapid eviction notice/court procedures.',
    elementsOrTest: [
      'Security Deposit Rules (Verify Exact State Days via lookup_state_law): Most states cap deposits (1–2 months’ rent) and mandate returning the deposit + itemized receipts within 14–60 days after move-out; deductions are limited to unpaid rent and damage BEYOND normal wear and tear.',
      'Statutory Multipliers: Bad-faith withholding or missing the statutory return deadline often triggers automatic forfeiture of deductions AND double or treble (2x–3x) damages + attorney fees in Small Claims Court.',
      'Eviction / Unlawful Detainer: Landlords must serve proper statutory notice (e.g., 3-, 5-, 7-, or 14-day Pay or Quit) and obtain a court judgment — NEVER ignore an eviction summons, as answer windows are often only 5–10 days!'
    ],
    keyAuthorities: ['State Security Deposit & Unlawful Detainer Statutes (check Tier 5 State Law KB)'],
    affirmativeDefenses: ['Defective statutory notice (wrong day count, improper service, overstated rent)', 'Retaliatory eviction (filed shortly after tenant reported code violations)', 'Warranty of habitability offset'],
    criticalDeadlinesAndTraps: [
      'Eviction court summons answer windows are dramatically shorter than regular civil suits (e.g., 5 court days in California!).',
      'Always provide a written forwarding address upon move-out — several states toll the landlord’s return clock until the tenant supplies a forwarding address.'
    ],
    intakeQuestions: ['Which state is the rental located in, when did you vacate/surrender keys (or receive the eviction notice), and what is the deposit amount?'],
    discoveryChecklist: ['Move-in and move-out timestamped photos/video, lease, forwarding address proof, itemized deduction letter & receipts'],
    draftingAndArgumentGuidance: ['Call lookup_state_law for exact state deposit cap, return deadline, eviction notice days, and Small Claims Court dollar limit; use tpl-demand-letter for deposit demands.'],
    counterarguments: [{ label: 'Normal Wear and Tear vs. Damage', distinction: 'Faded paint, minor nail holes, and normal carpet wear are NOT deductible; pet stains, broken fixtures, and unapproved paint colors typically are.' }],
    escalationCriteria: {
      criticalImmediate: ['Eviction summons served or court hearing within <= 7 days or illegal landlord lockout'],
      highCounselUrgent: ['Pay-or-quit eviction notice received'],
      moderateActiveMatter: ['Landlord missed statutory security deposit deadline — preparing demand / small claims filing'],
      planningDrafting: ['Drafting move-out documentation or deposit demand letter'],
      informationalReference: ['Educational overview of security deposits & eviction procedure']
    },
    practiceNotes: ['Most security deposit disputes fit neatly inside Small Claims Court — check your state’s small claims cap via lookup_state_law.'],
    calculators: ['damages_and_interest_calculator'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['fre-408'],
    references: ['State Residential Security Deposit & Eviction Statutes'],
    relatedIds: ['commercial-residential-leases', 'consumer-udap-warranties']
  },
  {
    id: 'debt-collection-fdcpa',
    title: 'Fair Debt Collection Practices Act (FDCPA) & Debt Validation Rights',
    category: 'real_estate_consumer',
    riskRange: 'Tier 2–4 (30-Day Validation Window & 1-Year SOL)',
    defaultMaxTier: 3,
    jurisdictionScope: 'Federal FDCPA (15 U.S.C. § 1692) + FCRA + State Debt Collection Acts',
    aliases: ['debt collector', 'FDCPA', 'debt validation', 'zombie debt', 'harassing calls', 'time-barred debt', 'credit report'],
    summary:
      'Protects consumers from abusive, deceptive, or unfair third-party debt collection practices, establishes the 30-day written debt validation right (§ 1692g), and warns against reviving time-barred "zombie debt."',
    elementsOrTest: [
      'FDCPA Scope: Applies to third-party debt collectors (and debt buyers/collection law firms) collecting personal/household debts (some state laws like California’s Rosenthal Act ALSO cover original creditors!).',
      'Debt Validation Right (15 U.S.C. § 1692g): Within 30 days of initial written notice, consumer may dispute the debt in writing — collector MUST cease collection until mailing verification.',
      'Prohibited Practices (§§ 1692c–f): Calling before 8am/after 9pm, contacting after written cease-communication request, threatening arrest or lawsuits they cannot legally file (e.g., suing on time-barred debt), or adding unauthorized fees.',
      'Strict 1-Year SOL (§ 1692k(d)): Consumer must sue for FDCPA violations within 1 year of the violation (occurrence rule, Rotkiske v. Klemm — NOT discovery rule!).'
    ],
    keyAuthorities: ['15 U.S.C. §§ 1692–1692p (FDCPA)', '12 C.F.R. Part 1006 (Regulation F)', 'Rotkiske v. Klemm, 589 U.S. 8 (2019)'],
    affirmativeDefenses: ['Bona fide error defense (§ 1692k(c))', 'Original creditor exemption under federal FDCPA (check state Rosenthal/UDAP equivalents!)'],
    criticalDeadlinesAndTraps: [
      'ZOMBIE DEBT TRAP: Making even a $5 partial payment or written acknowledgment on an expired time-barred debt can RESTART the statute of limitations in many states!',
      '1-year strict FDCPA SOL from date of violation.'
    ],
    intakeQuestions: ['Is the collector a third-party agency/debt buyer or original creditor, when was the last payment on the debt, and did you receive a collection lawsuit summons?'],
    discoveryChecklist: ['Initial collection letter / Reg F validation notice, call logs/voicemails, credit report pulls, payment history'],
    draftingAndArgumentGuidance: ['Check state written-contract SOL via lookup_state_law to assess whether the debt is time-barred; never ignore a debt-collection court summons!'],
    counterarguments: [{ label: 'Lawsuit Summons Overrides Validation Letter', distinction: 'If already sued in court, sending a validation letter does NOT pause your court Answer deadline — you must file an Answer to prevent default judgment!', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['Debt collection lawsuit summons served or wage garnishment/bank levy pending'],
      highCounselUrgent: ['Collector threatening suit on time-barred debt or 30-day validation window closing'],
      moderateActiveMatter: ['Sending written debt validation / cease-contact letter'],
      planningDrafting: ['Auditing credit report disputes'],
      informationalReference: ['Educational overview of FDCPA rights']
    },
    practiceNotes: ['FDCPA provides statutory damages up to $1,000 per action + actual damages + mandatory reasonable attorney fees for prevailing consumers.'],
    calculators: ['sol_tracker_calculator'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['frcp-12'],
    references: ['15 U.S.C. § 1692 et seq.', '12 C.F.R. Part 1006'],
    relatedIds: ['consumer-udap-warranties', 'pleadings-rule12b6']
  },
  {
    id: 'consumer-udap-warranties',
    title: 'Consumer Protection (State UDAP / FTC Act) & Magnuson-Moss Warranties',
    category: 'real_estate_consumer',
    riskRange: 'Tier 3–4 (Pre-Suit Notice & Treble Damages)',
    defaultMaxTier: 3,
    jurisdictionScope: 'State UDAP Statutes (e.g., CA UCL/CLRA, TX DTPA, MA Ch. 93A, NY GBL § 349) + Federal Magnuson-Moss',
    aliases: ['UDAP', 'consumer fraud', 'deceptive trade practices', 'DTPA', 'CLRA', 'lemon law', 'Magnuson-Moss', 'warranty'],
    summary:
      'Governs unfair and deceptive commercial practices, mandatory state pre-suit statutory demand notices (30–60 days!), treble damages & fee-shifting, and consumer warranty rights.',
    elementsOrTest: [
      'State UDAP Core Elements: (1) Deceptive or unfair commercial act/practice (misrepresentation, hidden junk fees, bait-and-switch, material omission); (2) In trade or commerce; (3) Causation & ascertainable consumer loss (many states require NO proof of intent to defraud!).',
      'Mandatory Pre-Suit Demand Trap: Several powerful UDAP statutes (e.g., Massachusetts Ch. 93A — 30 days; California CLRA — 30 days; Texas DTPA — 60 days) REQUIRE serving a formal written pre-suit demand letter before suing for damages!',
      'Magnuson-Moss Warranty Act (15 U.S.C. § 2301): Prohibits tie-in repair voids ("warranty void if repaired by third party") and bars disclaiming implied warranties while a written consumer warranty applies.'
    ],
    keyAuthorities: ['15 U.S.C. § 45 (FTC Act — no federal private right of action)', '15 U.S.C. § 2301 (Magnuson-Moss)', 'State UDAP Statutes (see Tier 5 State Law KB)'],
    affirmativeDefenses: ['Puffery (non-actionable vague marketing opinion vs. verifiable factual claim)', 'Failure to send mandatory statutory pre-suit demand letter', 'Timely reasonable cure/settlement offer cutting off treble damages'],
    criticalDeadlinesAndTraps: [
      'Check exact state UDAP statute name and pre-suit notice period via lookup_state_law!',
      'Federal FTC Act § 5 has NO private right of action — consumers sue under STATE UDAP statutes.'
    ],
    intakeQuestions: ['Which state did the transaction occur in, what specific written representation was false or omitted, and what out-of-pocket loss occurred?'],
    discoveryChecklist: ['Advertisements/screenshots, checkout screens, receipts, written warranty booklet, customer support transcripts'],
    draftingAndArgumentGuidance: ['Use lookup_state_law to identify the exact state UDAP statute and draft a compliant pre-suit demand via tpl-demand-letter.'],
    counterarguments: [{ label: 'B2B Standing Varies by State', distinction: 'Some state UDAP laws (e.g., MA Ch. 93A § 11, CA UCL) allow business-to-business claims, while others (e.g., CA CLRA) cover individual consumers only.' }],
    escalationCriteria: {
      criticalImmediate: ['Statutory SOL or warranty expiration imminent (<= 30 days)'],
      highCounselUrgent: ['Substantial deceptive-practice loss, defective vehicle/product, or regulator inquiry'],
      moderateActiveMatter: ['Drafting mandatory statutory UDAP pre-suit demand letter'],
      planningDrafting: ['Reviewing marketing claims & consumer warranty compliance'],
      informationalReference: ['Educational overview of UDAP and Magnuson-Moss']
    },
    practiceNotes: ['State UDAP laws frequently authorize 2x–3x treble damages for knowing/willful violations plus mandatory plaintiff attorney fees.'],
    calculators: ['damages_and_interest_calculator', 'sol_tracker_calculator'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['ucc-2-316'],
    references: ['15 U.S.C. §§ 45, 2301', 'State UDAP Statutes'],
    relatedIds: ['ucc-article2-goods', 'fraud-misrepresentation', 'debt-collection-fdcpa']
  }
];
