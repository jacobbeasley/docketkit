import type { LegalPlaybook } from '../../types/legal';

export const CRIMINAL_CONSTITUTIONAL_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'fourth-amendment-search-seizure',
    title: 'Fourth Amendment Search, Seizure, Warrants & Digital Device Privacy',
    category: 'criminal_constitutional',
    riskRange: 'Tier 1–2 (Immediate Criminal Rights Protection)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Constitution Amend. IV + State Constitutional Protections',
    aliases: ['Fourth Amendment', 'search warrant', 'police search', 'probable cause', 'cell phone search', 'traffic stop', 'suppress evidence'],
    summary:
      'Educational overview of Fourth Amendment protections against unreasonable searches and seizures, warrant particularity, major exceptions, and strong Supreme Court protections for smartphones and digital location data.',
    elementsOrTest: [
      'Warrant Requirement: Government searches of areas with a reasonable expectation of privacy (Katz) or physical trespass (Jones) generally require a judicial warrant supported by probable cause and particularized scope.',
      'Digital Protections: Police generally NEED a warrant to search a cell phone even incident to lawful arrest (Riley v. California, 573 U.S. 373 (2014)) and to acquire historical cell-site location records (Carpenter v. United States, 585 U.S. 296 (2018)).',
      'Major Exceptions: Voluntary consent (which may be politely refused!), search incident to lawful arrest (person/grab area, not phone contents), automobile exception (probable cause), exigent circumstances, plain view, Terry stop-and-frisk (reasonable suspicion).'
    ],
    keyAuthorities: ['U.S. Const. Amend. IV', 'Riley v. California, 573 U.S. 373 (2014)', 'Carpenter v. United States, 585 U.S. 296 (2018)', 'Terry v. Ohio, 392 U.S. 1 (1968)'],
    affirmativeDefenses: ['Motion to suppress evidence & fruit of the poisonous tree (Mapp v. Ohio / Wong Sun)', 'Franks hearing challenging knowingly false statements in warrant affidavit'],
    criticalDeadlinesAndTraps: [
      'IMMEDIATE TIER 1 GUIDANCE: If law enforcement is executing a search warrant or requesting consent to search, remain calm, do NOT physically interfere or obstruct, politely state you do NOT consent to searches beyond the warrant, request a copy of the warrant, and contact a licensed criminal defense attorney immediately.',
      'Never destroy, hide, or alter items/data upon learning of a warrant or investigation!'
    ],
    intakeQuestions: ['Was a signed judicial warrant presented, what areas/devices were specified, and is criminal defense counsel engaged?'],
    discoveryChecklist: ['Copy of search warrant, supporting probable-cause affidavit, property receipt/inventory, body-worn camera footage'],
    draftingAndArgumentGuidance: ['Strictly educational — prioritize immediate referral to licensed criminal defense counsel or public defender.'],
    counterarguments: [{ label: 'Good-Faith Exception (Leon)', distinction: 'Even if a warrant is later found lacking probable cause, evidence may survive suppression if officers relied in objective good faith unless the affidavit was bare-bones or misleading.' }],
    escalationCriteria: {
      criticalImmediate: ['Active police search, warrant execution, arrest, or device seizure occurring or just occurred'],
      highCounselUrgent: ['Pending criminal charges involving suppression issues'],
      moderateActiveMatter: ['Corporate readiness for government search warrant execution'],
      planningDrafting: ['Educational constitutional research memo'],
      informationalReference: ['Educational overview of Fourth Amendment doctrines']
    },
    practiceNotes: ['Several state constitutions (e.g., WA, NJ, MA, PA) provide broader privacy protections than the federal Fourth Amendment floor.'],
    calculators: [],
    templateIds: ['tpl-research-memo'],
    relatedRuleIds: ['const-amend-4'],
    references: ['U.S. Const. Amend. IV', 'Riley (2014)', 'Carpenter (2018)'],
    relatedIds: ['fifth-sixth-miranda-counsel', 'subpoena-investigation-response']
  },
  {
    id: 'fifth-sixth-miranda-counsel',
    title: 'Fifth & Sixth Amendments: Miranda Rights, Right to Silence & Right to Counsel',
    category: 'criminal_constitutional',
    riskRange: 'Tier 1 (Immediate Criminal Defense Escalation)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Constitution Amends. V & VI',
    aliases: ['Miranda', 'arrested', 'police questioning', 'right to remain silent', 'right to lawyer', 'interrogation', 'Fifth Amendment', 'Sixth Amendment'],
    summary:
      'Explains custodial interrogation Miranda triggers, how to unambiguously invoke the right to silence and counsel, Sixth Amendment right to defense counsel, and civil vs. criminal Fifth Amendment differences.',
    elementsOrTest: [
      'Miranda Trigger: Requires BOTH (1) Custody (reasonable person would not feel free to leave — formal arrest or functional equivalent) AND (2) Interrogation (express questioning or words/actions reasonably likely to elicit an incriminating response).',
      'Unambiguous Invocation Required: Merely staying quiet is NOT enough (Berghuis v. Thompkins) and saying "maybe I should talk to a lawyer" is NOT enough (Davis v. United States). One must state clearly and unambiguously: "I am invoking my right to remain silent and I want a lawyer."',
      'Effect of Invoking Counsel (Edwards v. Arizona): All police-initiated interrogation MUST stop immediately until counsel is present.'
    ],
    keyAuthorities: ['U.S. Const. Amends. V, VI', 'Miranda v. Arizona, 384 U.S. 436 (1966)', 'Edwards v. Arizona, 451 U.S. 477 (1981)', 'Berghuis v. Thompkins, 560 U.S. 370 (2010)'],
    affirmativeDefenses: ['Motion to suppress unwarned custodial statements or post-invocation questioning', 'Involuntary/coerced confession inadmissible for ANY purpose (even impeachment)'],
    criticalDeadlinesAndTraps: [
      'TIER 1 CRITICAL ACTION: If you or someone else is arrested, detained, or contacted by investigators for questioning, invoke the right to silence and counsel clearly and contact a licensed criminal defense attorney or public defender IMMEDIATELY — do NOT discuss facts over recorded jail phones or with investigators without counsel!',
      'In CIVIL litigation, unlike criminal trials, invoking the 5th Amendment can permit an adverse factual inference (Baxter v. Palmigiano).'
    ],
    intakeQuestions: ['Is someone currently detained, charged, or being contacted by police/investigators?'],
    discoveryChecklist: ['Police interrogation video/audio, signed Miranda waiver forms, booking timestamps, counsel appearance'],
    draftingAndArgumentGuidance: ['Always place immediate referral to licensed criminal defense counsel / public defender at the very top of any active custodial/criminal query.'],
    counterarguments: [{ label: 'Voluntary Non-Custodial Statements', distinction: 'Statements made voluntarily before custody (e.g., agreeing to a "casual" police interview without a lawyer) do NOT require Miranda warnings and are routinely used against the speaker!' }],
    escalationCriteria: {
      criticalImmediate: ['Active arrest, detention, custodial interrogation, criminal charges, or investigator contact'],
      highCounselUrgent: ['Parallel criminal exposure during a civil deposition or regulatory investigation'],
      moderateActiveMatter: ['Evaluating 5th Amendment implications in a civil proceeding'],
      planningDrafting: ['Educational constitutional memo'],
      informationalReference: ['Educational overview of Miranda and 5th/6th Amendments']
    },
    practiceNotes: ['Never advise a user on how to evade arrest, lie to investigators (18 U.S.C. § 1001 federal false statements!), or obstruct justice.'],
    calculators: [],
    templateIds: ['tpl-research-memo'],
    relatedRuleIds: ['const-amend-5', 'const-amend-6'],
    references: ['U.S. Const. Amends. V & VI', 'Miranda (1966)', 'Edwards (1981)'],
    relatedIds: ['fourth-amendment-search-seizure', 'subpoena-investigation-response']
  },
  {
    id: 'subpoena-investigation-response',
    title: 'Responding to Civil Subpoenas (FRCP 45) & Grand Jury / Regulatory Subpoenas',
    category: 'criminal_constitutional',
    riskRange: 'Tier 1–2 (Strict 14-Day Objection & Preservation Duties)',
    defaultMaxTier: 1,
    jurisdictionScope: 'FRCP 45 (Civil) + Fed. R. Crim. P. 17 (Grand Jury) + Agency Subpoena Law',
    aliases: ['subpoena', 'grand jury subpoena', 'CID', 'government investigation', 'motion to quash', 'FRCP 45', 'target letter'],
    summary:
      'Immediate triage protocol upon receiving a civil non-party subpoena, regulatory Civil Investigative Demand (CID), or criminal grand jury subpoena — covering preservation, deadlines, privilege, and counsel engagement.',
    elementsOrTest: [
      'Distinguish Civil vs. Criminal/Grand Jury Subpoena: A federal civil Rule 45 subpoena grants a 14-day window for written objections; a Grand Jury subpoena or target letter signals an active criminal inquiry requiring immediate white-collar defense counsel!',
      'Immediate Preservation: NEVER delete, alter, or conceal responsive records upon receiving a subpoena (triggers 18 U.S.C. § 1519 criminal obstruction & FRCP 37/45 contempt!). Issue an immediate Litigation Hold.',
      'Act-of-Production Privilege: Sole proprietors/individuals may have Fifth Amendment act-of-production protections in criminal subpoenas, whereas corporations/LLCs have NO Fifth Amendment privilege to refuse corporate records (Braswell v. United States).'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 45', 'Fed. R. Crim. P. 17', '18 U.S.C. § 1519 (Obstruction)', 'Braswell v. United States, 487 U.S. 99 (1988)'],
    affirmativeDefenses: ['Undue burden/expense or 100-mile geographic limit (FRCP 45(c)/(d))', 'Attorney–client privilege, work product, or trade-secret protective order', 'Negotiated scope narrowing & rolling production with issuing counsel/prosecutor'],
    criticalDeadlinesAndTraps: [
      'FRCP 45 Civil Subpoena: Serve written objections within 14 DAYS of service (or before compliance date if earlier) or risk waiving objections!',
      'Grand Jury / DOJ / SEC / FTC Subpoena: Engage experienced defense counsel IMMEDIATELY before calling investigators or producing documents.'
    ],
    intakeQuestions: ['Who issued the subpoena (private civil litigant, state/federal prosecutor, grand jury, or regulatory agency), and what is the return/compliance date?'],
    discoveryChecklist: ['Copy of subpoena & proof of service, Litigation Hold issuance, privilege review protocol, confidentiality protective order'],
    draftingAndArgumentGuidance: ['Compute 14-day Rule 45 objection deadline via frcp_deadline_calculator and generate an immediate hold via tpl-litigation-hold.'],
    counterarguments: [{ label: 'Cost Shifting for Non-Parties', distinction: 'Under FRCP 45(d)(2)(B)(ii), courts MUST protect non-parties from significant expense resulting from compliance.' }],
    escalationCriteria: {
      criticalImmediate: ['Grand jury subpoena, target letter, criminal warrant, or compliance deadline <= 7 days'],
      highCounselUrgent: ['Civil Rule 45 subpoena or regulatory CID received'],
      moderateActiveMatter: ['Negotiating scope/protective order for third-party subpoena'],
      planningDrafting: ['Drafting Litigation Hold or Rule 45 objection outline'],
      informationalReference: ['Educational overview of subpoena procedure']
    },
    practiceNotes: ['Never ignore a valid subpoena — failure to object or respond can result in civil or criminal contempt of court.'],
    calculators: ['frcp_deadline_calculator'],
    templateIds: ['tpl-litigation-hold', 'tpl-privilege-log'],
    relatedRuleIds: ['frcp-45', 'const-amend-5', 'fre-502'],
    references: ['Fed. R. Civ. P. 45', 'Fed. R. Crim. P. 17', 'Braswell (1988)'],
    relatedIds: ['ediscovery-spoliation-37e', 'fifth-sixth-miranda-counsel', 'privilege-work-product-fre502']
  },
  {
    id: 'first-amendment-due-process',
    title: 'First Amendment Speech Frameworks & Fourteenth Amendment Due Process',
    category: 'criminal_constitutional',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 4,
    jurisdictionScope: 'U.S. Constitution Amends. I, V, XIV',
    aliases: ['First Amendment', 'free speech', 'due process', 'equal protection', 'strict scrutiny', 'state action', 'prior restraint'],
    summary:
      'Clarifies the state-action threshold, constitutional scrutiny tiers (strict scrutiny, intermediate scrutiny, rational basis), unprotected speech categories, and procedural due process notice-and-hearing rights.',
    elementsOrTest: [
      'State Action Threshold: The First and Fourteenth Amendments restrict GOVERNMENT actors — NOT private employers, private homeowners, or private websites (unless a specific state statute applies).',
      'Speech Scrutiny: Content-based government restrictions trigger Strict Scrutiny (compelling government interest + narrowly tailored / least restrictive means); content-neutral time/place/manner rules trigger Intermediate Scrutiny.',
      'Narrow Unprotected Categories: Incitement to imminent lawless action (Brandenburg), true threats (Counterman v. Colorado — recklessness mens rea), defamation (NYT v. Sullivan), fraud, obscenity.',
      'Procedural Due Process (Mathews v. Eldridge): Notice and meaningful opportunity to be heard before government deprives life, liberty, or protected property.'
    ],
    keyAuthorities: ['U.S. Const. Amends. I, V, XIV', 'Brandenburg v. Ohio, 395 U.S. 444 (1969)', 'Mathews v. Eldridge, 424 U.S. 319 (1976)'],
    affirmativeDefenses: ['Absence of state action (private actor)', 'Content-neutral time/place/manner regulation leaving open ample alternative channels'],
    criticalDeadlinesAndTraps: ['42 U.S.C. § 1983 civil rights claims borrow the forum state’s personal-injury statute of limitations (typically 2–3 years — verify via lookup_state_law!).'],
    intakeQuestions: ['Is the restricting actor a government agency/official or a private entity/employer?'],
    discoveryChecklist: ['Written government policy/order, notice/hearing records, comparator enforcement evidence'],
    draftingAndArgumentGuidance: ['Confirm state action first before applying First or Fourteenth Amendment scrutiny frameworks.'],
    counterarguments: [{ label: 'Private Speech Protections', distinction: 'Even without First Amendment state action, NLRA § 7 (concerted workplace activity) or state off-duty conduct/political-speech laws may protect private employees.' }],
    escalationCriteria: {
      criticalImmediate: ['Imminent government prior restraint or administrative hearing without notice'],
      highCounselUrgent: ['Government censorship, license revocation without hearing, or § 1983 claim'],
      moderateActiveMatter: ['Evaluating constitutional challenge to municipal/state ordinance'],
      planningDrafting: ['Drafting constitutional research memo'],
      informationalReference: ['Educational overview of First Amendment & Due Process']
    },
    practiceNotes: ['Prior restraints (government orders forbidding speech in advance) carry a heavy presumption of unconstitutionality.'],
    calculators: ['sol_tracker_calculator'],
    templateIds: ['tpl-research-memo'],
    relatedRuleIds: ['const-amend-1', 'const-amend-5'],
    references: ['U.S. Const. Amends. I & XIV', 'Brandenburg (1969)', 'Mathews v. Eldridge (1976)'],
    relatedIds: ['defamation-anti-slapp', 'fourth-amendment-search-seizure']
  }
];
