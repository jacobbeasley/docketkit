import type { LegalPlaybook } from '../../types/legal';

export const CIVIL_LITIGATION_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'pleadings-rule12b6',
    title: 'Civil Pleadings, Answer Deadlines & FRCP 12(b)(6) Motions to Dismiss',
    category: 'civil_litigation',
    riskRange: 'Tier 1–3 (21-Day Default Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (FRCP 8, 9, 12) + State Analogues',
    aliases: ['motion to dismiss', 'Rule 12(b)(6)', 'Twombly', 'Iqbal', 'answer complaint', 'summons served', 'default judgment'],
    summary:
      'Governs initial civil complaints, the 21-day federal answer/motion clock, plausibility pleading under Twombly/Iqbal, heightened fraud particularity under Rule 9(b), and mandatory waiver traps for personal jurisdiction and venue defenses.',
    elementsOrTest: [
      'FRCP 8(a)(2) Plausibility Standard (Twombly/Iqbal): Non-conclusory factual allegations must nudge claims across the line from conceivable to plausible.',
      'FRCP 12(b)(6) Review Lens: Court accepts well-pleaded facts as true and draws reasonable inferences for plaintiff, while disregarding bare legal conclusions.',
      'FRCP 9(b) Fraud Particularity: Must plead the "who, what, when, where, and how" of any alleged misrepresentation.',
      'FRCP 12(h)(1) Waiver Trap: Personal jurisdiction (12(b)(2)), improper venue (12(b)(3)), and defective service (12(b)(4)-(5)) are PERMANENTLY WAIVED if omitted from the first Rule 12 motion or responsive pleading.'
    ],
    keyAuthorities: [
      'Fed. R. Civ. P. 8, 9(b), 12(a)–(h), 15(a), 55',
      'Bell Atl. Corp. v. Twombly, 550 U.S. 544 (2007)',
      'Ashcroft v. Iqbal, 556 U.S. 662 (2009)'
    ],
    affirmativeDefenses: [
      'Statute of limitations apparent on the face of the complaint',
      'Lack of Article III standing or subject-matter jurisdiction (FRCP 12(b)(1) — never waived)',
      'Binding arbitration clause or forum-selection clause',
      'Failure to plead required pre-suit notice, demand, or administrative exhaustion (e.g., EEOC right-to-sue)'
    ],
    criticalDeadlinesAndTraps: [
      'Federal Answer / Rule 12 deadline is 21 days from service (60 days if domestic waiver signed under FRCP 4(d)); state courts vary (typically 20–30 days — check lookup_state_law!).',
      'Missing the response deadline exposes defendant to clerk entry of default and default judgment under FRCP 55.',
      'Attaching extrinsic evidence outside the complaint converts a 12(b)(6) motion into a premature FRCP 56 summary judgment motion (unless incorporated by reference or judicially noticeable).'
    ],
    intakeQuestions: [
      'Exactly when and how (personal, mail, waiver, registered agent) was the summons and complaint served?',
      'Which court (federal district or specific state court) issued the summons?',
      'Are there any forum-selection, arbitration, or threshold jurisdiction/venue defenses?'
    ],
    discoveryChecklist: [
      'Proof of service / summons date stamp to verify exact Rule 6(a) deadline',
      'All contracts expressly referenced in or attached to the complaint (incorporation-by-reference doctrine)',
      'Public judicial records eligible for judicial notice under FRE 201'
    ],
    draftingAndArgumentGuidance: [
      'Compute exact response deadline deterministically via run_legal_calculator("frcp_deadline_calculator", ...).',
      'Organize Rule 12(b)(6) brief in CREAC order targeting threshold dispositive bars (jurisdiction/SOL/arbitration) before element-by-element plausibility defects.',
      'If opposing dismissal, request leave to amend under FRCP 15(a)(2) in the alternative.'
    ],
    counterarguments: [
      { label: 'Liberal Leave to Amend (FRCP 15(a))', distinction: 'First-time dismissal is usually without prejudice unless amendment would be legally futile.', critical: true },
      { label: 'Summary Judgment vs. 12(b)(6)', distinction: 'Factual disputes requiring extrinsic evidence must wait for FRCP 56.', playbookId: 'summary-judgment-frcp56' }
    ],
    escalationCriteria: {
      criticalImmediate: ['Answer/response deadline within <= 7 days or default already entered'],
      highCounselUrgent: ['Active summons/complaint served (21–30 day clock running)'],
      moderateActiveMatter: ['Evaluating draft complaint or pre-filing 12(b)(6) vulnerabilities'],
      planningDrafting: ['Drafting motion brief skeleton or affirmative defense checklist'],
      informationalReference: ['Educational overview of Twombly/Iqbal or FRCP 12']
    },
    practiceNotes: [
      'Check local district rules for mandatory pre-motion conferral letters (common in S.D.N.Y., E.D.N.Y., C.D. Cal. L.R. 7-3) before filing a Rule 12(b)(6) motion.'
    ],
    calculators: ['frcp_deadline_calculator', 'diversity_jurisdiction_check'],
    templateIds: ['tpl-motion-brief', 'tpl-litigation-hold'],
    relatedRuleIds: ['frcp-4', 'frcp-6', 'frcp-8', 'frcp-9', 'frcp-12', 'frcp-15', 'frcp-55'],
    references: ['Fed. R. Civ. P. 8, 9, 12, 15, 55', 'Twombly, 550 U.S. 544 (2007)', 'Iqbal, 556 U.S. 662 (2009)'],
    relatedIds: ['federal-jurisdiction-removal', 'summary-judgment-frcp56', 'ediscovery-spoliation-37e']
  },
  {
    id: 'federal-jurisdiction-removal',
    title: 'Federal Subject-Matter Jurisdiction, Diversity (§ 1332) & Removal (§ 1446)',
    category: 'civil_litigation',
    riskRange: 'Tier 2–3 (Strict 30-Day Removal Clock)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (28 U.S.C. §§ 1331, 1332, 1367, 1441, 1446)',
    aliases: ['diversity jurisdiction', 'federal question', 'removal', 'remand', 'amount in controversy', '75000', 'LLC citizenship'],
    summary:
      'Determines whether a civil dispute belongs in federal district court under federal-question (§ 1331) or diversity (§ 1332) jurisdiction, and governs the strict 30-day state-to-federal removal procedure.',
    elementsOrTest: [
      'Federal Question (28 U.S.C. § 1331): Federal law creates the cause of action on the face of plaintiff’s well-pleaded complaint (federal defenses do NOT confer jurisdiction).',
      'Diversity (28 U.S.C. § 1332(a)): Complete diversity (no plaintiff shares state citizenship with any defendant) AND amount in controversy STRICTLY EXCEEDS $75,000 (exact $75,000 fails!).',
      'Entity Citizenship: Corporations have dual citizenship (state of incorporation + principal place of business "nerve center"); LLCs/partnerships inherit the citizenship of EVERY member/partner.',
      'Removal Limits (§ 1441 / § 1446): Must file within 30 days of service, obtain unanimous consent of all served defendants, and clear the Forum-Defendant Rule (§ 1441(b)(2)).'
    ],
    keyAuthorities: [
      '28 U.S.C. §§ 1331, 1332, 1367, 1391, 1404, 1441, 1446, 1447',
      'Strawbridge v. Curtiss, 7 U.S. 267 (1806) (complete diversity)',
      'Hertz Corp. v. Friend, 559 U.S. 77 (2010) (corporate nerve center)',
      'Carden v. Arkoma Assocs., 494 U.S. 185 (1990) (unincorporated entity citizenship)'
    ],
    affirmativeDefenses: [
      'Forum-defendant rule bar (§ 1441(b)(2))',
      'Untimely removal (>30 days after service or >1 year in diversity cases absent bad faith)',
      'Lack of unanimity among served defendants',
      'Remand motion under § 1447(c) (must file within 30 days for procedural defects; anytime for lack of SMJ)'
    ],
    criticalDeadlinesAndTraps: [
      'Exact $75,000.00 demand FAILS § 1332(a) — must be at least $75,000.01 exclusive of interest and costs.',
      'Forgetting to trace sub-tier LLC members causes sua sponte dismissal/remand even years into litigation!',
      'Strict 30-day removal deadline under 28 U.S.C. § 1446(b) and 30-day remand deadline for procedural defects.'
    ],
    intakeQuestions: [
      'What are the domicile states of every individual, the incorporation + HQ states of every corporation, and the citizenships of EVERY member of any LLC/partnership?',
      'What is the exact good-faith amount in controversy exclusive of interest and costs?',
      'When was the defendant formally served with the state-court complaint?'
    ],
    discoveryChecklist: [
      'Secretary of State filings & corporate HQ evidence',
      'LLC operating agreement / member citizenship disclosures (FRCP 7.1(a)(2) diversity disclosure statement)',
      'Pre-suit demand letters or itemized damages establishing > $75,000'
    ],
    draftingAndArgumentGuidance: [
      'Always run run_legal_calculator("diversity_jurisdiction_check", ...) and frcp_deadline_calculator(rule_preset="removal_30").',
      'Remember FRCP 7.1(a)(2) requires every party in a diversity action to file a disclosure statement naming and identifying the citizenship of every attributed individual/entity.'
    ],
    counterarguments: [
      { label: 'Snap Removal Debate', distinction: 'Circuits split on whether an unserved forum defendant can remove before service ("snap removal"); verify controlling circuit precedent.', critical: true },
      { label: 'Supplemental Jurisdiction (§ 1367)', distinction: 'Related state claims may ride along with a valid federal claim if sharing a common nucleus of operative fact.' }
    ],
    escalationCriteria: {
      criticalImmediate: ['30-day removal or remand deadline within <= 7 days'],
      highCounselUrgent: ['State complaint served within last 30 days and federal removal desired'],
      moderateActiveMatter: ['Pre-filing forum selection between state and federal court'],
      planningDrafting: ['Drafting Notice of Removal or Motion to Remand'],
      informationalReference: ['General explanation of diversity or federal-question jurisdiction']
    },
    practiceNotes: ['Never overlook Class Action Fairness Act (CAFA, § 1332(d)): minimal diversity + >$5M aggregate + >=100 class members.'],
    calculators: ['diversity_jurisdiction_check', 'frcp_deadline_calculator'],
    templateIds: ['tpl-motion-brief', 'tpl-research-memo'],
    relatedRuleIds: ['usc-28-1331', 'usc-28-1332', 'usc-28-1367', 'usc-28-1391', 'usc-28-1441', 'frcp-12'],
    references: ['28 U.S.C. §§ 1331–1447', 'Hertz Corp. v. Friend (2010)', 'Carden v. Arkoma (1990)'],
    relatedIds: ['pleadings-rule12b6', 'arbitration-forum-governing-law']
  },
  {
    id: 'discovery-scope-proportionality',
    title: 'Civil Discovery Scope, Proportionality (FRCP 26), RFPs, Rogs & Depositions',
    category: 'civil_litigation',
    riskRange: 'Tier 2–4 (30-Day RFA Admission Trap)',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Federal (FRCP 26, 30, 33, 34, 36, 45)',
    aliases: ['discovery', 'FRCP 26', 'proportionality', 'RFPs', 'interrogatories', 'requests for admission', 'depositions', 'subpoena objections'],
    summary:
      'Framework for planning, drafting, and responding to civil discovery: Rule 26(b)(1) proportionality, Rule 33/34/36 limits and 30-day deadlines, Rule 30(b)(6) corporate depositions, and Rule 45 non-party subpoenas.',
    elementsOrTest: [
      'FRCP 26(b)(1) Scope: Nonprivileged, relevant to any party’s claim or defense, AND proportional to the needs of the case (6 factors).',
      'Presumptive Limits: 25 Interrogatories (FRCP 33), 10 Depositions per side / 7 hours each (FRCP 30), 30-day response window (FRCP 33/34/36).',
      'FRCP 34(b)(2) Anti-Boilerplate Rule: Objections must state grounds with specificity and state whether responsive documents are being withheld.',
      'FRCP 36 Deemed Admissions Trap: Failing to respond to Requests for Admission within 30 days automatically admits every requested fact!'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 26, 30, 33, 34, 36, 37, 45'],
    affirmativeDefenses: [
      'Undue burden / disproportionality under FRCP 26(b)(1) (supported by concrete volume/cost metrics)',
      'Attorney–client privilege and FRCP 26(b)(3) work product (must serve FRCP 26(b)(5) Privilege Log)',
      'Protective order for trade secrets / commercial confidentiality (FRCP 26(c))',
      'Rule 45 100-mile geographic limit and non-party undue-burden protection (14-day objection window!)'
    ],
    criticalDeadlinesAndTraps: [
      'FRCP 36 RFAs: Silence for 30 days = AUTOMATIC CONCLUSIVE ADMISSIONS.',
      'FRCP 45 Subpoena: Non-party written objections due within 14 days of service (or earlier compliance date).',
      'Always seek an FRE 502(d) non-waiver clawback order before producing large ESI volumes.'
    ],
    intakeQuestions: [
      'What discovery instruments were served or need to be drafted, and on what exact date were they served?',
      'What is the amount in controversy versus the estimated volume of custodian emails/files?'
    ],
    discoveryChecklist: [
      'Custodian map, data-source inventory, and narrow date windows',
      'ESI protocol with native/Bates specs and FRE 502(d) clawback order',
      'Claim-by-claim element matrix tying every RFP/Interrogatory to disputed facts'
    ],
    draftingAndArgumentGuidance: [
      'Run discovery_proportionality_scorer to quantify burden vs. stakes before conferral.',
      'Anchor deposition outlines directly to Bates-stamped Vault exhibits using [[doc:id:pN]].'
    ],
    counterarguments: [
      { label: 'Privilege Waiver Risk', distinction: 'Withholding documents without a timely FRCP 26(b)(5) privilege log risks court-ordered waiver.', playbookId: 'privilege-work-product-fre502', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['RFA 30-day deadline or Rule 45 14-day subpoena objection deadline within <= 5 days'],
      highCounselUrgent: ['Active motion to compel, Rule 45 subpoena received, or RFA response clock running'],
      moderateActiveMatter: ['Drafting first-set RFPs, interrogatories, or deposition outlines'],
      planningDrafting: ['Building discovery plan and custodian search terms'],
      informationalReference: ['General explanation of civil discovery rules']
    },
    practiceNotes: ['Never raise bare boilerplate "overbroad and unduly burdensome" objections without specific facts showing burden.'],
    calculators: ['discovery_proportionality_scorer', 'frcp_deadline_calculator'],
    templateIds: ['tpl-discovery-requests', 'tpl-deposition-outline', 'tpl-privilege-log'],
    relatedRuleIds: ['frcp-26', 'frcp-30', 'frcp-33', 'frcp-34', 'frcp-36', 'frcp-37', 'frcp-45', 'fre-502'],
    references: ['Fed. R. Civ. P. 26–37, 45', 'Sedona Principles on Electronic Document Production'],
    relatedIds: ['ediscovery-spoliation-37e', 'privilege-work-product-fre502', 'summary-judgment-frcp56']
  },
  {
    id: 'ediscovery-spoliation-37e',
    title: 'E-Discovery Preservation, Litigation Holds & Spoliation Sanctions (FRCP 37(e))',
    category: 'civil_litigation',
    riskRange: 'Tier 1–2 (Immediate Preservation Duty)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Federal (FRCP 37(e)) + State Spoliation Rules',
    aliases: ['spoliation', 'litigation hold', 'preservation letter', 'deleted emails', 'auto-delete Slack', 'FRCP 37(e)'],
    summary:
      'Governs the immediate legal duty to preserve electronically stored information (ESI) when litigation is pending or reasonably anticipated, and the two-tier sanctions framework under FRCP 37(e).',
    elementsOrTest: [
      'Trigger: Duty to preserve arises as soon as litigation is pending OR reasonably anticipated (e.g., demand letter, threat to sue, EEOC charge, subpoena).',
      'Reasonable Steps: Issue written Litigation Hold, suspend automated deletion policies (email/Slack/Teams/texts), and preserve departing employee laptops.',
      'FRCP 37(e)(1) Prejudice Measures: If lost ESI cannot be restored and causes prejudice, court orders curative measures no greater than necessary.',
      'FRCP 37(e)(2) Severe Sanctions: Adverse-inference jury instruction, dismissal, or default judgment ONLY if the spoliating party acted with INTENT TO DEPRIVE.'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 37(e)', 'Zubulake v. UBS Warburg LLC, 220 F.R.D. 212 (S.D.N.Y. 2003)'],
    affirmativeDefenses: [
      'Lost ESI was restored or replaced through backup/other custodians',
      'Reasonable preservation steps were taken in good faith',
      'No prejudice to opposing party and zero intent to deprive'
    ],
    criticalDeadlinesAndTraps: [
      'IMMEDIATE ACTION: Suspend 30/90-day auto-purge rules on Slack, Teams, Gmail/M365, and mobile phones the moment a dispute is anticipated.',
      'NEVER advise or assist anyone in deleting, hiding, or backdating discoverable records — doing so triggers severe sanctions and criminal obstruction exposure.'
    ],
    intakeQuestions: [
      'When was the first threat of litigation, demand letter, or agency notice received?',
      'Which custodians and messaging/cloud systems have automated deletion or retention policies enabled?'
    ],
    discoveryChecklist: [
      'Written Litigation Hold & custodian acknowledgment receipts',
      'IT confirmation ticket verifying auto-delete suspension',
      'Forensic collection logs and SHA-256 hashes (FRE 902(14))'
    ],
    draftingAndArgumentGuidance: ['Generate and circulate an immediate Litigation Hold Notice using tpl-litigation-hold via save_work_product_draft.'],
    counterarguments: [
      { label: 'State-Court Spoliation Variance', distinction: 'Some state courts still impose adverse inferences for gross negligence (lower than FRCP 37(e)(2) intent-to-deprive).', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Active threat of litigation/subpoena with auto-delete running or suspected recent deletion'],
      highCounselUrgent: ['Preservation demand letter received or pending Rule 37(e) sanctions motion'],
      moderateActiveMatter: ['Auditing company retention policies before anticipated dispute'],
      planningDrafting: ['Drafting Litigation Hold template and ESI protocol'],
      informationalReference: ['Educational overview of FRCP 37(e) spoliation law']
    },
    practiceNotes: ['Mobile text messages (SMS/WhatsApp/Signal) and Slack ephemeral retention are the most frequent source of modern FRCP 37(e) sanctions.'],
    calculators: ['discovery_proportionality_scorer'],
    templateIds: ['tpl-litigation-hold'],
    relatedRuleIds: ['frcp-26', 'frcp-34', 'frcp-37', 'fre-901'],
    references: ['Fed. R. Civ. P. 37(e) Advisory Committee Notes (2015)', 'Zubulake v. UBS Warburg'],
    relatedIds: ['discovery-scope-proportionality', 'subpoena-investigation-response']
  },
  {
    id: 'summary-judgment-frcp56',
    title: 'Summary Judgment Strategy & Opposition (FRCP 56)',
    category: 'civil_litigation',
    riskRange: 'Tier 2–3 (Case-Dispositive Motion)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (FRCP 56) + State Analogues',
    aliases: ['summary judgment', 'MSJ', 'FRCP 56', 'genuine dispute', 'Celotex', 'Anderson v Liberty Lobby'],
    summary:
      'Governs case-dispositive motions for summary judgment after discovery, shifting burdens under Celotex, record-citation mandates under Rule 56(c), and Rule 56(d) affidavits to defer premature motions.',
    elementsOrTest: [
      'FRCP 56(a) Standard: No genuine dispute as to any material fact AND movant is entitled to judgment as a matter of law.',
      'Celotex Burden Shifting: Movant without trial burden may point to an absence of evidence on an essential element; non-movant must then come forward with admissible record evidence creating a triable jury issue.',
      'No Credibility Weighing: Court views facts and reasonable inferences in light most favorable to non-movant (Anderson v. Liberty Lobby).',
      'Pinpoint Record Cites (FRCP 56(c)): Courts are not required to scour the record — cite exact Bates/deposition lines.'
    ],
    keyAuthorities: [
      'Fed. R. Civ. P. 56',
      'Celotex Corp. v. Catrett, 477 U.S. 317 (1986)',
      'Anderson v. Liberty Lobby, Inc., 477 U.S. 242 (1986)',
      'Matsushita Elec. Indus. Co. v. Zenith Radio Corp., 475 U.S. 574 (1986)'
    ],
    affirmativeDefenses: [
      'FRCP 56(d) Affidavit: Specific showing that essential discovery has not yet been completed',
      'Evidentiary objections under FRCP 56(c)(2) (inadmissible hearsay / unauthenticated exhibits)',
      'Sham-affidavit doctrine barring a party from contradicting their own clear prior deposition testimony'
    ],
    criticalDeadlinesAndTraps: [
      'Local rules strictly enforce Separate Statements of Undisputed Material Facts (e.g., S.D.N.Y. Local Rule 56.1) — failing to specifically controvert a paragraph can deem it ADMITTED!',
      'Every exhibit cited on MSJ must be capable of presentation in admissible form at trial (authenticate via declaration/FRE 902(11)).'
    ],
    intakeQuestions: [
      'Is discovery closed, and which specific claim elements lack admissible supporting evidence?',
      'Which Vault documents or deposition admissions establish or defeat each material fact?'
    ],
    discoveryChecklist: [
      'Admissions from FRCP 36 RFAs and deposition transcripts',
      'Authenticated Bates-numbered key exhibits',
      'Sworn 28 U.S.C. § 1746 declarations based on personal knowledge (FRE 602)'
    ],
    draftingAndArgumentGuidance: [
      'Cross-reference every fact in the Statement of Undisputed Facts directly to [[doc:id:pN]] Bates exhibits.',
      'Use tpl-motion-brief via save_work_product_draft to generate the structured MSJ brief.'
    ],
    counterarguments: [
      { label: 'Partial Summary Judgment', distinction: 'Even if a full dismissal fails, courts may narrow specific claims or damages categories under FRCP 56(g).' }
    ],
    escalationCriteria: {
      criticalImmediate: ['MSJ opposition or Separate Statement due within <= 7 days'],
      highCounselUrgent: ['Opposing party served Motion for Summary Judgment'],
      moderateActiveMatter: ['Evaluating dispositive MSJ arguments near close of discovery'],
      planningDrafting: ['Drafting MSJ brief or Statement of Material Facts'],
      informationalReference: ['Educational overview of FRCP 56 standards']
    },
    practiceNotes: ['Appellate review of a grant of summary judgment is de novo.'],
    calculators: ['frcp_deadline_calculator', 'hearsay_triage_tree'],
    templateIds: ['tpl-motion-brief'],
    relatedRuleIds: ['frcp-56', 'usc-28-1746', 'fre-801', 'fre-901', 'frap-4'],
    references: ['Fed. R. Civ. P. 56', 'Celotex (1986)', 'Anderson (1986)'],
    relatedIds: ['pleadings-rule12b6', 'hearsay-exceptions-fre801', 'discovery-scope-proportionality']
  },
  {
    id: 'tro-preliminary-injunction',
    title: 'Temporary Restraining Orders (TRO) & Preliminary Injunctions (FRCP 65)',
    category: 'civil_litigation',
    riskRange: 'Tier 1–2 (Emergency Equitable Relief)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Federal (FRCP 65, Winter v. NRDC) + State Analogues',
    aliases: ['TRO', 'restraining order', 'preliminary injunction', 'irreparable harm', 'emergency injunction', 'FRCP 65'],
    summary:
      'Governs urgent emergency court orders freezing the status quo (e.g., trade secret theft, wrongful eviction/foreclosure, trademark counterfeiting) under the four Winter factors and FRCP 65.',
    elementsOrTest: [
      'Four-Factor Winter Test (Winter v. NRDC, 555 U.S. 7 (2008)): (1) Likely to succeed on the merits; (2) Likely to suffer irreparable harm absent preliminary relief; (3) Balance of equities tips in movant’s favor; (4) Injunction is in the public interest.',
      'Irreparable Harm Gate: Purely compensable monetary damages generally do NOT constitute irreparable harm.',
      'Ex Parte TRO Safeguards (FRCP 65(b)): Verified complaint/affidavit showing immediate injury before opponent can be heard, attorney certification of notice efforts, automatic expiration within <= 14 days.',
      'Security Bond (FRCP 65(c)): Movant must generally post bond covering damages if wrongfully enjoined.'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 65', 'Winter v. Natural Resources Defense Council, Inc., 555 U.S. 7 (2008)'],
    affirmativeDefenses: [
      'Unreasonable delay by movant undermines claim of immediate irreparable harm',
      'Adequate remedy at law (calculable money damages)',
      'Unclean hands or disproportionate hardship on defendant/public'
    ],
    criticalDeadlinesAndTraps: [
      'An emergency TRO hearing can be scheduled within 24–72 hours — consult licensed litigation counsel immediately.',
      'Ex parte TROs expire automatically after 14 days unless extended for good cause or converted to a Preliminary Injunction.'
    ],
    intakeQuestions: [
      'Has a TRO/injunction motion already been filed or served, and when is the hearing date?',
      'Why would money damages after trial be inadequate to repair the imminent harm?'
    ],
    discoveryChecklist: [
      'Sworn 28 U.S.C. § 1746 declarations with firsthand facts',
      'Forensic/documentary proof of imminent ongoing harm (e.g., exfiltration logs, imminent sale notice)'
    ],
    draftingAndArgumentGuidance: ['Pair every Winter factor with specific sworn facts and narrowly tailored injunctive scope (FRCP 65(d)).'],
    counterarguments: [
      { label: 'Mandatory vs. Prohibitory Injunctions', distinction: 'Mandatory injunctions compelling affirmative action face an even higher judicial burden than prohibitory status-quo orders.', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Active TRO served, emergency hearing within days, or active trade-secret exfiltration occurring now'],
      highCounselUrgent: ['Evaluating emergency injunctive relief within 1–2 weeks'],
      moderateActiveMatter: ['Pre-dispute planning for equitable relief clauses'],
      planningDrafting: ['Drafting injunction brief structure'],
      informationalReference: ['Educational overview of FRCP 65 & Winter test']
    },
    practiceNotes: ['Orders granting or denying preliminary injunctions are immediately appealable as of right under 28 U.S.C. § 1292(a)(1).'],
    calculators: ['frcp_deadline_calculator'],
    templateIds: ['tpl-motion-brief', 'tpl-cease-desist'],
    relatedRuleIds: ['frcp-65', 'usc-28-1746', 'usc-18-1836'],
    references: ['Fed. R. Civ. P. 65', 'Winter v. NRDC, 555 U.S. 7 (2008)'],
    relatedIds: ['non-compete-trade-secrets', 'pleadings-rule12b6']
  },
  {
    id: 'bankruptcy-automatic-stay',
    title: 'Bankruptcy Automatic Stay (11 U.S.C. § 362) & Creditor Deadlines',
    category: 'civil_litigation',
    riskRange: 'Tier 1–2 (Immediate Federal Stay & Sanctions)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Federal Bankruptcy Code (Title 11 U.S.C.) — Nationwide',
    aliases: ['automatic stay', 'bankruptcy', '11 USC 362', 'Chapter 7', 'Chapter 11', 'Chapter 13', 'stay violation', 'proof of claim'],
    summary:
      'Governs the immediate, self-executing federal injunction under 11 U.S.C. § 362(a) halting virtually all lawsuits, foreclosures, garnishments, evictions, and collection calls the instant a bankruptcy petition is filed.',
    elementsOrTest: [
      'Automatic & Immediate (§ 362(a)): Takes effect at the exact minute a Chapter 7, 11, or 13 petition is filed — even before creditors receive formal mailed notice.',
      'Actions Stayed: Commencement or continuation of civil lawsuits, enforcement of prepetition judgments, wage garnishments, repossessions, foreclosures, and collection letters/calls.',
      'Statutory Exceptions (§ 362(b)): Criminal prosecutions, domestic support obligations (child support/alimony), police/regulatory enforcement actions, and certain tax audits.',
      'Willful Violation Sanctions (§ 362(k)): Individual debtors injured by a willful stay violation SHALL recover actual damages, attorney’s fees, and in appropriate cases punitive damages.'
    ],
    keyAuthorities: [
      '11 U.S.C. § 362(a), (b), (d), (k)',
      '11 U.S.C. § 501–502 (Proof of Claim)',
      'City of Chicago v. Fulton, 592 U.S. 154 (2021)'
    ],
    affirmativeDefenses: [
      'Motion for Relief from Stay under 11 U.S.C. § 362(d) for "cause" (including lack of adequate protection) or lack of debtor equity in property unnecessary for reorganization',
      'Non-dischargeability adversary proceeding under 11 U.S.C. § 523(a) (fraud, willful/malicious injury, fiduciary defalcation — strict 60-day Rule 4007(c) bar date!)'
    ],
    criticalDeadlinesAndTraps: [
      'NEVER continue litigating, sending demand letters, or executing a judgment after learning of a bankruptcy filing without first obtaining bankruptcy-court relief from stay — actions taken in violation of § 362 are generally VOID or voidable and risk sanctions!',
      'Creditor Proof of Claim bar dates (typically 70 days in Ch. 7/13) and § 523(c) nondischargeability deadlines (60 days after first § 341 meeting of creditors) are strictly enforced.'
    ],
    intakeQuestions: [
      'When was the bankruptcy petition filed, under which Chapter (7, 11, or 13), and what is the bankruptcy case number?',
      'Are you a creditor needing to pause collection and file a Proof of Claim, or a debtor facing a stay violation?'
    ],
    discoveryChecklist: [
      'PACER bankruptcy petition filing timestamp and Notice of § 341 Meeting of Creditors',
      'Exact Proof of Claim bar date and any post-petition collection communications'
    ],
    draftingAndArgumentGuidance: [
      'Immediately file a Suggestion of Bankruptcy in any pending civil litigation to halt docket activity cleanly.',
      'Evaluate whether non-debtor co-defendants or guarantors remain outside the automatic stay (except Ch. 13 co-debtor stay under § 1301).'
    ],
    counterarguments: [
      { label: 'Repeat-Filer Stay Limits (§ 362(c)(3)–(4))', distinction: 'If a debtor had 1 prior bankruptcy dismissed within 1 year, the stay terminates after 30 days unless extended; with 2+ dismissed cases within 1 year, NO automatic stay goes into effect absent court order.', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Active foreclosure, repossession, garnishment, or lawsuit continuing AFTER a bankruptcy petition was filed'],
      highCounselUrgent: ['Creditor Proof of Claim or 60-day § 523(c) fraud nondischargeability deadline approaching'],
      moderateActiveMatter: ['Evaluating Chapter 7/11/13 impact on pending commercial dispute'],
      planningDrafting: ['Drafting Suggestion of Bankruptcy or claim accounting'],
      informationalReference: ['Educational overview of 11 U.S.C. § 362']
    },
    practiceNotes: ['Consult a licensed bankruptcy practitioner promptly — bankruptcy deadlines follow the Federal Rules of Bankruptcy Procedure (FRBP), not standard FRCP windows.'],
    calculators: ['frcp_deadline_calculator'],
    templateIds: ['tpl-litigation-hold'],
    relatedRuleIds: ['usc-11-362-stay', 'frcp-62'],
    references: ['11 U.S.C. § 362', 'Fed. R. Bankr. P. 3002, 4007'],
    relatedIds: ['debt-collection-fdcpa', 'security-deposits-eviction', 'settlement-demand-strategy']
  },
  {
    id: 'appellate-preservation-frap',
    title: 'Federal Appeals, FRAP 4 Deadlines & Error Preservation',
    category: 'civil_litigation',
    riskRange: 'Tier 1–2 (Strict Jurisdictional Cutoffs)',
    defaultMaxTier: 1,
    jurisdictionScope: 'U.S. Federal Courts of Appeals (FRAP) + State Analogues',
    aliases: ['appeal', 'notice of appeal', 'FRAP 4', '30 days appeal', 'JMOL', 'FRCP 50', 'standard of review', 'stay pending appeal'],
    summary:
      'Covers mandatory jurisdictional Notice of Appeal deadlines under FRAP 4(a), trial error preservation traps (FRCP 50(a)/(b) JMOL & Rule 51 jury instructions), standards of appellate review, and FRCP 62 judgment stays.',
    elementsOrTest: [
      'FRAP 4(a)(1)(A) Civil Deadline: 30 days after entry of final judgment (60 days if the U.S. or a federal officer/agency is a party) — mandatory and JURISDICTIONAL (Bowles v. Russell, 551 U.S. 205 (2007)).',
      'FRAP 4(a)(4) Tolling Motions: Timely post-judgment motions under FRCP 50(b), 52(b), 59, or Rule 60 (within 28 days!) toll the 30-day appeal clock until the order disposing of the last motion.',
      'Trial Preservation Mandate: Issues not raised below are forfeited; sufficiency-of-evidence challenges to a jury verdict REQUIRE both a pre-verdict FRCP 50(a) motion AND a renewed post-verdict FRCP 50(b) motion (Unitherm Food Sys. v. Swift-Eckrich).',
      'Standards of Review: Legal questions (12(b)(6), MSJ, statutory interpretation) = De Novo; evidentiary/discovery/sanctions = Abuse of Discretion; bench-trial fact findings = Clearly Erroneous (FRCP 52(a)(6)).'
    ],
    keyAuthorities: [
      'Fed. R. App. P. 4, 26, 28',
      'Fed. R. Civ. P. 50, 59, 62',
      '28 U.S.C. §§ 1291, 1292',
      'Bowles v. Russell, 551 U.S. 205 (2007)'
    ],
    affirmativeDefenses: [
      'FRAP 4(a)(5) motion for extension upon excusable neglect or good cause (must be filed within 30 days AFTER original deadline expires)',
      'Interlocutory appeals as of right for injunctions (28 U.S.C. § 1292(a)(1)) or certified controlling questions (§ 1292(b))'
    ],
    criticalDeadlinesAndTraps: [
      'FRCP 50(b) / 59(e) 28-day post-trial motion deadlines CANNOT be extended by the district court (FRCP 6(b)(2))!',
      'Filing a Notice of Appeal does NOT automatically stay judgment enforcement beyond 30 days — obtain a supersedeas bond/stay under FRCP 62(b).'
    ],
    intakeQuestions: [
      'On what exact date was the separate Final Judgment (FRCP 58) entered on the docket?',
      'Is the federal government a party (60 days vs. 30 days), and were timely post-trial motions filed?'
    ],
    discoveryChecklist: [
      'Final judgment entry date & docket sheet, trial transcript objections, FRCP 50(a)/(b) motions, and FRCP 51 jury-instruction objections'
    ],
    draftingAndArgumentGuidance: [
      'Lead every appellate issue with its Standard of Review (FRAP 28(a)(8)(B)) and cite exact record-preservation pages.',
      'Calculate the exact Notice of Appeal deadline via run_legal_calculator (frcp_deadline_calculator).'
    ],
    counterarguments: [
      { label: 'Harmless Error Rule (FRCP 61 / 28 U.S.C. § 2111)', distinction: 'Even a clear trial-court mistake will not yield reversal unless the appellant proves the error affected substantial rights (prejudice).', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Final judgment entered and <= 14 days remain on the 30-day FRAP 4(a) jurisdictional Notice of Appeal clock (or 14-day criminal FRAP 4(b) window)'],
      highCounselUrgent: ['Final judgment or appealable injunction order just entered — engage appellate counsel immediately'],
      moderateActiveMatter: ['Evaluating preservation and post-trial motions before final judgment'],
      planningDrafting: ['Structuring appellate issue list and standard-of-review outline'],
      informationalReference: ['Educational overview of federal appellate procedure']
    },
    practiceNotes: ['Criminal appeals carry an even shorter 14-day deadline under FRAP 4(b)(1)(A)!'],
    calculators: ['frcp_deadline_calculator'],
    templateIds: ['tpl-motion-brief', 'tpl-research-memo'],
    relatedRuleIds: ['frap-4', 'frap-26', 'frap-28', 'frcp-50', 'frcp-59', 'frcp-62'],
    references: ['Fed. R. App. P. 4, 28', 'Bowles v. Russell, 551 U.S. 205 (2007)'],
    relatedIds: ['summary-judgment-frcp56', 'pleadings-rule12b6', 'tro-preliminary-injunction']
  }
];
