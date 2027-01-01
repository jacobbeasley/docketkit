import type { LegalPlaybook } from '../../types/legal';

export const EVIDENCE_PROCEDURE_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'hearsay-exceptions-fre801',
    title: 'Hearsay Analysis, Exclusions & Exceptions (FRE 801–807)',
    category: 'evidence_procedure',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 3,
    jurisdictionScope: 'Federal Rules of Evidence (FRE 801–807) + State Equivalents',
    aliases: ['hearsay', 'FRE 801', 'FRE 803', 'business records', 'opposing party statement', 'excited utterance', 'double hearsay', 'Crawford'],
    summary:
      'Step-by-step evidentiary analysis of out-of-court statements: non-hearsay purposes, Rule 801(d) exclusions, Rule 803/804 exceptions, nested double hearsay (FRE 805), and criminal Confrontation Clause bars.',
    elementsOrTest: [
      'Step 1 (FRE 801(c)): Is it an out-of-court statement offered to prove the truth of the matter asserted? (Verbal acts, notice, effect on listener, and impeachment are NOT hearsay.)',
      'Step 2 (FRE 801(d) Exclusions): Opposing-party statements (including authorized agent/employee within scope, 801(d)(2)(D)) and certain prior witness statements are defined as NOT hearsay.',
      'Step 3 (FRE 803 / 804 Exceptions): Business Records (803(6)), Present Sense Impression (803(1)), Excited Utterance (803(2)), State of Mind (803(3)), Public Records (803(8)), or Unavailable Declarant exceptions (804).',
      'Step 4 (FRE 805 & Crawford): Audit EVERY layer of hearsay-within-hearsay (e.g., third-party quote inside an email), and in criminal cases check Sixth Amendment Confrontation Clause (Crawford v. Washington).'
    ],
    keyAuthorities: ['Fed. R. Evid. 801–807, 902(11)', 'Crawford v. Washington, 541 U.S. 36 (2004)'],
    affirmativeDefenses: [
      'Lack of business-record foundation (email sent casually is NOT automatically a 803(6) business record!)',
      'Double hearsay where an internal email quotes an outside vendor or bystander without an independent exception',
      'Unfair prejudice under FRE 403 even if a hearsay exception technically applies'
    ],
    criticalDeadlinesAndTraps: [
      'To self-authenticate business records via FRE 902(11), the proponent MUST give reasonable advance written notice before trial/hearing.',
      'On summary judgment (FRCP 56(c)(2)), hearsay may be considered ONLY if capable of being presented in admissible form at trial (e.g., live declarant testimony).'
    ],
    intakeQuestions: ['Who made the statement, to whom, in what medium (email, text, report), and exactly what fact is it offered to prove?'],
    discoveryChecklist: ['Custodian FRE 902(11) certifications', 'Agency/employment scope evidence for FRE 801(d)(2)(D)', 'Unavailability proof for FRE 804'],
    draftingAndArgumentGuidance: ['Run run_legal_calculator("hearsay_triage_tree", ...) on every contested evidentiary exhibit during discovery extraction or motion-in-limine drafting.'],
    counterarguments: [{ label: 'Business Email Trap', distinction: 'Courts routinely reject blanket 803(6) claims for routine business emails unless showing a regular business duty to record and report.', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['Criminal testimonial hearsay Confrontation Clause issue at imminent hearing/trial'],
      highCounselUrgent: ['Dispositive MSJ or trial motion in limine turning on contested hearsay exhibit'],
      moderateActiveMatter: ['Tagging admissibility risks during discovery review'],
      planningDrafting: ['Preparing motions in limine or 902(11) certifications'],
      informationalReference: ['Educational overview of FRE 801–807']
    },
    practiceNotes: ['Always pair a hearsay objection with authentication (FRE 901) and personal knowledge (FRE 602) checks.'],
    calculators: ['hearsay_triage_tree'],
    templateIds: ['tpl-motion-brief', 'tpl-deposition-outline'],
    relatedRuleIds: ['fre-801', 'fre-803', 'fre-804', 'fre-901', 'const-amend-6'],
    references: ['Fed. R. Evid. 801–807', 'Crawford v. Washington (2004)'],
    relatedIds: ['authentication-best-evidence', 'relevance-prejudice-fre403', 'summary-judgment-frcp56']
  },
  {
    id: 'relevance-prejudice-fre403',
    title: 'Relevance (FRE 401), Rule 403 Balancing & Exclusionary Policy Rules (404/408)',
    category: 'evidence_procedure',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 4,
    jurisdictionScope: 'Federal Rules of Evidence (FRE 401–411)',
    aliases: ['FRE 403', 'unfair prejudice', 'FRE 408', 'settlement privilege', 'prior bad acts', 'FRE 404(b)', 'motion in limine'],
    summary:
      'Governs threshold relevance, Rule 403 unfair-prejudice balancing, propensity bans and Rule 404(b) MIMIC uses, subsequent remedial measures (FRE 407), and settlement-negotiation protection (FRE 408).',
    elementsOrTest: [
      'FRE 401/402: Any tendency to make a fact of consequence more or less probable.',
      'FRE 403: Exclude only if danger of unfair prejudice, confusion, or waste of time SUBSTANTIALLY outweighs probative value.',
      'FRE 404(b): Bars propensity ("bad person"), allows non-propensity MIMIC (Motive, Intent, Mistake absence, Identity, Common plan).',
      'FRE 408: Bars settlement offers/statements to prove liability or amount of a disputed claim (does NOT shield preexisting business records).'
    ],
    keyAuthorities: ['Fed. R. Evid. 401, 402, 403, 404, 407, 408, 411'],
    affirmativeDefenses: ['Limiting instructions under FRE 105', 'FRE 408 exception when offered to prove bias, undue delay, or obstruction rather than liability'],
    criticalDeadlinesAndTraps: ['Stamping "FRE 408" on a letter does NOT shield it if there is no existing disputed claim yet, nor does it shield underlying invoices/contracts.'],
    intakeQuestions: ['What exact improper emotional inference or policy rule makes this exhibit objectionable?'],
    discoveryChecklist: ['Pretrial motions in limine schedule', 'Proposed limiting instructions'],
    draftingAndArgumentGuidance: ['Frame Rule 403 arguments around specific unfair prejudice AND alternative less-prejudicial proof (Old Chief principle).'],
    counterarguments: [{ label: 'Abuse-of-Discretion Review', distinction: 'Trial judges have wide latitude on FRE 403 rulings; winning in limine before the trial judge is decisive.' }],
    escalationCriteria: {
      criticalImmediate: ['Trial/hearing imminent with highly prejudicial exhibit offered'],
      highCounselUrgent: ['Preparing pretrial motions in limine'],
      moderateActiveMatter: ['Evaluating FRE 408 protection for demand/settlement letters'],
      planningDrafting: ['Drafting settlement correspondence or MILs'],
      informationalReference: ['Educational FRE 401–408 overview']
    },
    practiceNotes: ['Preserving evidentiary errors for appeal requires a timely, specific objection on the record under FRE 103.'],
    calculators: [],
    templateIds: ['tpl-demand-letter', 'tpl-motion-brief'],
    relatedRuleIds: ['fre-401', 'fre-403', 'fre-404', 'fre-408'],
    references: ['Fed. R. Evid. 401–408'],
    relatedIds: ['hearsay-exceptions-fre801', 'settlement-demand-strategy']
  },
  {
    id: 'authentication-best-evidence',
    title: 'Document & ESI Authentication (FRE 901/902) and Best Evidence Rule (FRE 1002)',
    category: 'evidence_procedure',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 4,
    jurisdictionScope: 'Federal Rules of Evidence (FRE 901, 902, 1002–1006)',
    aliases: ['authentication', 'FRE 901', 'FRE 902(11)', 'FRE 902(14)', 'best evidence', 'FRE 1006 summary', 'ESI metadata'],
    summary:
      'Establishes foundation requirements for admitting emails, texts, social media posts, contracts, and voluminous data summaries cleanly without unnecessary trial witnesses.',
    elementsOrTest: [
      'FRE 901(a): Produce evidence sufficient to support a finding that the item is what the proponent claims (witness with knowledge, distinctive metadata/context under 901(b)(4)).',
      'FRE 902(11)/(13)/(14): Self-authenticate business records and hash-verified electronic copies via qualified certification + reasonable pretrial written notice.',
      'FRE 1002/1003: Original writing/recording required to prove content, though duplicates are admissible unless authenticity is genuinely questioned.',
      'FRE 1006: Admissible summary charts/tables of voluminous records when underlying records are admissible and made available.'
    ],
    keyAuthorities: ['Fed. R. Evid. 901, 902(11), 902(13), 902(14), 1002, 1003, 1006'],
    affirmativeDefenses: ['Screenshots lacking metadata/URLs/author proof can fail FRE 901 authentication if opponent disputes authorship (e.g., spoofed social media/text messages).'],
    criticalDeadlinesAndTraps: ['Preserve native files and SHA-256 hash values during forensic collection to leverage FRE 902(14) self-authentication.'],
    intakeQuestions: ['Was the electronic evidence collected in native format with metadata/hashes, or only as a cropped screenshot?'],
    discoveryChecklist: ['FRCP 36 Requests for Admission of genuineness of documents', 'FRE 902(11)/(14) certifications', 'Underlying documents supporting any FRE 1006 chronology/damages chart'],
    draftingAndArgumentGuidance: ['Use FRCP 36 RFAs early in discovery to lock in authenticity of key opposing exhibits cleanly.'],
    counterarguments: [{ label: 'FRE 1006 vs. Pedagogical Demonstratives (FRE 107)', distinction: 'FRE 1006 summaries go into evidence as substantive proof; illustrative trial slides (FRE 107) generally do not.' }],
    escalationCriteria: {
      criticalImmediate: ['Contested authenticity of dispositive digital evidence at imminent trial'],
      highCounselUrgent: ['Preparing FRE 902 pretrial notices and exhibit list stipulations'],
      moderateActiveMatter: ['Planning forensic ESI collection and exhibit foundation'],
      planningDrafting: ['Drafting RFAs on genuineness or FRE 1006 summaries'],
      informationalReference: ['Educational overview of FRE 901–1006']
    },
    practiceNotes: ['Documents produced by an opposing party during discovery are frequently treated as self-authenticated when offered against that producing party (act-of-production doctrine).'],
    calculators: [],
    templateIds: ['tpl-discovery-requests', 'tpl-deposition-outline'],
    relatedRuleIds: ['fre-901', 'fre-1002', 'frcp-36'],
    references: ['Fed. R. Evid. 901, 902, 1002–1006'],
    relatedIds: ['hearsay-exceptions-fre801', 'ediscovery-spoliation-37e']
  },
  {
    id: 'expert-testimony-daubert',
    title: 'Expert Witness Admissibility & Daubert Challenges (FRE 702)',
    category: 'evidence_procedure',
    riskRange: 'Tier 3–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Federal (FRE 702 as amended Dec 2023) + State Daubert/Frye',
    aliases: ['Daubert', 'FRE 702', 'expert witness', 'expert report', 'Frye standard', 'junk science'],
    summary:
      'Governs qualifying expert witnesses, FRCP 26(a)(2) written expert reports, and challenging unreliable expert opinions under the tightened 2023 amendment to FRE 702.',
    elementsOrTest: [
      '2023 FRE 702 Burden: Proponent MUST demonstrate to the court by a preponderance of the evidence (FRE 104(a)) all four prongs.',
      'Four Prongs: (a) Specialized knowledge helps trier of fact; (b) Sufficient facts or data; (c) Reliable principles and methods (testability, peer review, error rate, general acceptance); (d) Expert’s opinion reflects a RELIABLE APPLICATION of methods to the facts.',
      'FRCP 26(a)(2)(B): Retained experts must serve complete written reports disclosing all opinions, bases, data considered, exhibits, qualifications, prior testimony, and compensation.'
    ],
    keyAuthorities: ['Fed. R. Evid. 702 (2023 Amendment)', 'Daubert v. Merrell Dow Pharms., Inc., 509 U.S. 579 (1993)', 'Kumho Tire Co. v. Carmichael, 526 U.S. 137 (1999)'],
    affirmativeDefenses: ['Analytical gap ("ipse dixit") between data and conclusion (General Electric Co. v. Joiner)', 'Undisclosed new opinions barred automatically under FRCP 37(c)(1) unless substantially justified or harmless'],
    criticalDeadlinesAndTraps: ['FRCP 26(a)(2)(D): Absent court order, expert disclosures due >= 90 days before trial (rebuttal experts within 30 days).', 'Under 2023 FRE 702, courts can no longer dismiss methodological flaws as "going to weight rather than admissibility."'],
    intakeQuestions: ['Is the case in federal court (Daubert / 2023 FRE 702) or a Frye state court (e.g., CA Sargon, NY, IL, WA)?'],
    discoveryChecklist: ['Complete FRCP 26(a)(2)(B) report', 'All data/assumptions provided by counsel (discoverable under FRCP 26(b)(4)(C), while draft reports are protected)'],
    draftingAndArgumentGuidance: ['Target Daubert briefs at concrete factual-basis gaps and overstatements beyond what the methodology supports (FRE 702(d)).'],
    counterarguments: [{ label: 'Draft Expert Reports Protected', distinction: 'FRCP 26(b)(4)(B)–(C) protects draft expert reports and most counsel-expert communications, EXCEPT facts/data/assumptions counsel provided for the expert to rely on.' }],
    escalationCriteria: {
      criticalImmediate: ['Expert disclosure or Daubert motion deadline within <= 7 days'],
      highCounselUrgent: ['Excluding or defending a case-dispositive damages or causation expert'],
      moderateActiveMatter: ['Vetting expert methodology and FRCP 26(a)(2) scope'],
      planningDrafting: ['Drafting Daubert motion or expert deposition outline'],
      informationalReference: ['Educational overview of FRE 702 / Daubert']
    },
    practiceNotes: ['Never ask an expert to opine on pure ultimate legal conclusions ("Defendant breached the contract") — courts exclude legal opinions disguised as expert testimony.'],
    calculators: ['frcp_deadline_calculator'],
    templateIds: ['tpl-motion-brief', 'tpl-deposition-outline'],
    relatedRuleIds: ['fre-702', 'frcp-26'],
    references: ['Fed. R. Evid. 702 (2023)', 'Daubert (1993)', 'Kumho Tire (1999)'],
    relatedIds: ['summary-judgment-frcp56', 'discovery-scope-proportionality']
  },
  {
    id: 'privilege-work-product-fre502',
    title: 'Attorney–Client Privilege, Work Product & FRE 502 Clawbacks',
    category: 'evidence_procedure',
    riskRange: 'Tier 1–2 (Waiver Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (FRE 501, 502; FRCP 26(b)(3)/(5)) + State Privilege Law',
    aliases: ['attorney-client privilege', 'work product', 'privilege log', 'clawback', 'FRE 502', 'privilege waiver', 'AI confidentiality'],
    summary:
      'Protects confidential legal communications and litigation preparation materials, explains how third-party disclosure (including unapproved public AI tools!) can waive privilege, and details FRCP 26(b)(5) privilege logs and FRE 502(d) clawbacks.',
    elementsOrTest: [
      'Attorney–Client Privilege: (1) Communication; (2) between privileged persons (client & licensed counsel); (3) in confidence; (4) for the primary purpose of seeking or rendering legal advice.',
      'Work Product (FRCP 26(b)(3)): Materials prepared in anticipation of litigation by/for a party or representative (even non-lawyers!).',
      'Third-Party Waiver Danger: Voluntarily sharing privileged communications with non-privileged third parties — including consumer cloud AI services without confidentiality/no-training agreements — can WAIVE privilege!',
      'FRE 502(d) Shield: Entry of a federal Rule 502(d) order prevents inadvertent production from waiving privilege in federal AND state proceedings.'
    ],
    keyAuthorities: ['Upjohn Co. v. United States, 449 U.S. 383 (1981)', 'Hickman v. Taylor, 329 U.S. 495 (1947)', 'Fed. R. Evid. 501, 502', 'Fed. R. Civ. P. 26(b)(3), 26(b)(5)'],
    affirmativeDefenses: [
      'Crime-fraud exception (communications furthering ongoing/future crime or fraud are NEVER privileged)',
      'Business-advice vs. legal-advice distinction (merely CC’ing in-house counsel does NOT make a business email privileged!)',
      'Common-interest / joint-defense doctrine when aligned parties share privileged strategy'
    ],
    criticalDeadlinesAndTraps: [
      'In diversity cases (FRE 501), STATE privilege law governs attorney–client privilege (while federal FRCP 26(b)(3) still governs work product!).',
      'Sending privileged client documents to consumer cloud LLMs or external search MCPs may waive privilege — use local Ollama / WebLLM / Chrome AI for strictly privileged files!'
    ],
    intakeQuestions: ['Was a licensed attorney involved for legal (not purely business) advice, and was any non-privileged third party copied?'],
    discoveryChecklist: ['Counsel roster (in-house & outside)', 'FRCP 26(b)(5) Privilege Log', 'Stipulated FRE 502(d) Clawback Order'],
    draftingAndArgumentGuidance: ['Screen uploaded Vault exhibits for PRIVILEGED markers and propose structured Privilege Log rows via propose_project_update.'],
    counterarguments: [{ label: 'Underlying Facts Never Privileged', distinction: 'Privilege protects the COMMUNICATION with counsel, never the underlying business facts themselves (Upjohn).', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['Inadvertent production of privileged documents just occurred — invoke FRE 502(b)/(d) clawback immediately!'],
      highCounselUrgent: ['Opposing party challenging privilege log or asserting crime-fraud / AI waiver'],
      moderateActiveMatter: ['Screening discovery exhibits for privilege log'],
      planningDrafting: ['Drafting FRE 502(d) order or Privilege Log'],
      informationalReference: ['Educational overview of privilege and work product']
    },
    practiceNotes: ['DocketKit runs 100% locally in your browser; pairing it with local Ollama/WebLLM keeps sensitive privileged files entirely on your own machine.'],
    calculators: [],
    templateIds: ['tpl-privilege-log', 'tpl-litigation-hold'],
    relatedRuleIds: ['fre-502', 'frcp-26'],
    references: ['Upjohn (1981)', 'Hickman v. Taylor (1947)', 'Fed. R. Evid. 502'],
    relatedIds: ['discovery-scope-proportionality', 'ediscovery-spoliation-37e']
  },
  {
    id: 'commercial-subpoena-third-party',
    title: 'Third-Party Civil Subpoena Response & Objections (FRCP 45)',
    category: 'evidence_procedure',
    riskRange: 'Tier 2 (Strict 14-Day Written Objection Cutoff)',
    defaultMaxTier: 2,
    jurisdictionScope: 'U.S. Federal (FRCP 45) + State Subpoena Rules (UIDDA)',
    aliases: ['Rule 45', 'FRCP 45', 'third party subpoena', 'subpoena duces tecum', '14 day objection', 'motion to quash', 'nonparty subpoena', '100 mile rule'],
    summary:
      'Guides nonparties served with civil subpoenas for documents or testimony (FRCP 45): strict 14-day written objection window, mandatory protection against undue burden/expense, 100-mile geographic limit, and motions to quash.',
    elementsOrTest: [
      'Strict 14-Day Written Objection Cutoff (FRCP 45(d)(2)(B)): Objections to a document subpoena MUST be served BEFORE the earlier of the compliance date or 14 days after service — serving timely written objections pauses production until the issuer obtains a court order!',
      'Heightened Nonparty Protection (FRCP 45(d)(1) & (d)(2)(B)(ii)): Issuing party must take reasonable steps to avoid imposing undue burden or expense on a nonparty; courts MUST protect nonparties from significant compliance expense (cost shifting).',
      '100-Mile Geographic Limit (FRCP 45(c)): Compliance (deposition or document production) generally cannot be commanded more than 100 miles from where the nonparty resides, is employed, or regularly transacts business in person.',
      'Mandatory Grounds to Quash/Modify (FRCP 45(d)(3)(A)): Fails to allow reasonable time to comply, violates 100-mile limit, requires disclosure of privileged/protected matter, or subjects nonparty to undue burden.'
    ],
    keyAuthorities: ['Fed. R. Civ. P. 45', 'Fed. R. Civ. P. 26(b)(1)', 'Uniform Interstate Depositions and Discovery Act (UIDDA)'],
    affirmativeDefenses: [
      'Requesting party can obtain the same documents more conveniently from a party to the lawsuit (FRCP 26(b)(2)(C))',
      'Trade secrets / confidential commercial information protection requiring protective order or AEO designation (FRCP 45(d)(3)(B)(i))',
      'Defective service or failure to tender witness/mileage fees for attendance subpoenas (FRCP 45(b)(1))'
    ],
    criticalDeadlinesAndTraps: [
      'Missing the 14-day Rule 45(d)(2)(B) written objection deadline generally WAIVES objections (other than privilege/undue burden in rare cases)!',
      'Motions to quash or enforce are heard in the court for the DISTRICT WHERE COMPLIANCE IS REQUIRED (FRCP 45(d)(3)), not necessarily the issuing court!'
    ],
    intakeQuestions: [
      'On what exact date was the subpoena served, what is the stated compliance date, and which district is listed as the place of compliance?',
      'Does any NDA or customer agreement require prior notice to a third party before producing confidential records?'
    ],
    discoveryChecklist: [
      'Subpoena face sheet, proof of service date, any governing NDA compelled-disclosure notice clauses, and estimated ESI vendor/review cost'
    ],
    draftingAndArgumentGuidance: [
      'Calculate the exact 14-day objection cutoff via run_legal_calculator (frcp_deadline_calculator) and draft objections using tpl-subpoena-objection.',
      'Immediately notify any party whose confidential information is implicated per NDA compelled-disclosure terms.'
    ],
    counterarguments: [
      { label: 'Contempt Sanctions (FRCP 45(g))', distinction: 'Simply ignoring a valid federal subpoena without serving timely objections or moving to quash risks civil contempt sanctions.', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Compliance date or 14-day Rule 45(d)(2)(B) objection deadline within <= 5 days'],
      highCounselUrgent: ['Served with civil subpoena seeking sensitive records, source code, or executive testimony'],
      moderateActiveMatter: ['Negotiating narrowed scope, AEO protective order, and cost reimbursement with issuing counsel'],
      planningDrafting: ['Drafting Rule 45 written objections'],
      informationalReference: ['Educational overview of FRCP 45 nonparty subpoenas']
    },
    practiceNotes: ['Preservation still applies once served — suspend auto-deletion on responsive records while negotiating scope.'],
    calculators: ['frcp_deadline_calculator', 'discovery_proportionality_scorer'],
    templateIds: ['tpl-subpoena-objection', 'tpl-litigation-hold', 'tpl-privilege-log'],
    relatedRuleIds: ['frcp-45', 'frcp-26', 'frcp-6', 'fre-502'],
    references: ['Fed. R. Civ. P. 45 (2013 Amendments Advisory Notes)'],
    relatedIds: ['discovery-scope-proportionality', 'subpoena-investigation-response', 'privilege-work-product-fre502']
  }
];
