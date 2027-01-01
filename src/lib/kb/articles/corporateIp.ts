import type { LegalPlaybook } from '../../types/legal';

export const CORPORATE_IP_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'entity-formation-fiduciary',
    title: 'Entity Formation (LLC vs. C-Corp), Fiduciary Duties & Veil Piercing',
    category: 'corporate_ip',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 4,
    jurisdictionScope: 'Delaware DGCL / DLLCA + State Business Entity Statutes',
    aliases: ['LLC vs C-Corp', 'fiduciary duty', 'operating agreement', 'piercing corporate veil', 'business judgment rule', 'Delaware corporation'],
    summary:
      'Compares LLC vs. Delaware C-Corp structuring, fiduciary duties of Care and Loyalty, Business Judgment Rule protections, and avoiding personal alter-ego veil piercing.',
    elementsOrTest: [
      'LLC vs. C-Corp: LLC offers pass-through taxation, flexible Operating Agreement, and lower formalities; Delaware C-Corp is standard for institutional VC financing, QSBS (§ 1202), and stock-option plans.',
      'Fiduciary Duties: Duty of Care (informed business decision-making, shielded by Business Judgment Rule absent gross negligence) and Duty of Loyalty (no self-dealing, conflicted transactions, or usurping corporate opportunities; subject to Entire Fairness review).',
      'Veil Piercing Prevention: Maintain separate bank accounts, adequate capitalization, signed Operating Agreement/Bylaws, annual minutes/filings, and sign contracts strictly in official entity capacity.'
    ],
    keyAuthorities: ['Del. Code Ann. tit. 8 (DGCL)', 'Del. Code Ann. tit. 6, ch. 18 (DLLCA)', 'Revlon / Caremark / Business Judgment Rule doctrines'],
    affirmativeDefenses: ['DGCL § 102(b)(7) charter exculpation for monetary Duty of Care claims', 'Disinterested board/stockholder approval cleansing conflicted transactions (DGCL § 144)'],
    criticalDeadlinesAndTraps: [
      '83(b) Election Trap: Founders receiving restricted stock subject to vesting MUST mail an IRS § 83(b) election within STRICTLY 30 CALENDAR DAYS of grant — zero extensions exist!',
      'Foreign Qualification: Forming in Delaware while operating physically in another state (e.g., CA or TX) usually requires registering as a foreign entity and paying franchise taxes in BOTH states.'
    ],
    intakeQuestions: ['Are you raising institutional VC capital or bootstrapping, how many founders are involved, and in which state do founders physically work?'],
    discoveryChecklist: ['Certificate of Incorporation/Formation, Operating Agreement/Bylaws, Cap Table, founder IP assignments, bank separation records'],
    draftingAndArgumentGuidance: ['Always include founder vesting schedules (4-year / 1-year cliff) and written IP Assignment Agreements upon formation.'],
    counterarguments: [{ label: 'LLC Fiduciary Waivers (Delaware)', distinction: 'Unlike corporations, Delaware LLC Operating Agreements can contractually modify or eliminate fiduciary duties (except the implied covenant of good faith and fair dealing).' }],
    escalationCriteria: {
      criticalImmediate: ['Founder IRS § 83(b) 30-day election deadline expiring within <= 7 days or deadlock/freeze-out'],
      highCounselUrgent: ['Alleged breach of fiduciary duty, minority shareholder oppression, or veil-piercing claim'],
      moderateActiveMatter: ['Structuring co-founder equity split and Operating Agreement'],
      planningDrafting: ['Choosing LLC vs. C-Corp and governance checklist'],
      informationalReference: ['Educational overview of business entities and fiduciary duties']
    },
    practiceNotes: ['Never forget to verify federal CTA/BOI reporting status and state annual report deadlines for every formed entity.'],
    calculators: [],
    templateIds: ['tpl-mutual-nda', 'tpl-research-memo'],
    relatedRuleIds: ['usc-28-1332'],
    references: ['Delaware General Corporation Law (DGCL)', 'Delaware LLC Act'],
    relatedIds: ['ip-assignment-work-for-hire', 'contract-formation-breach']
  },
  {
    id: 'ip-assignment-work-for-hire',
    title: 'Intellectual Property Assignment, Work Made for Hire & Open-Source Risks',
    category: 'corporate_ip',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Copyright Act (17 U.S.C. §§ 101, 204) + Patent Act + State Employee Invention Laws',
    aliases: ['work made for hire', 'IP assignment', 'PIIA', 'CIIA', 'contractor owns code', 'background IP', 'Cal Lab Code 2870'],
    summary:
      'Prevents catastrophic chain-of-title IP gaps when hiring founders, employees, or independent contractors — explaining why paying a contractor does NOT automatically transfer copyright ownership without a signed written assignment!',
    elementsOrTest: [
      'Employee Rule (17 U.S.C. § 101): Works created by W-2 employees within the scope of employment automatically vest in the employer as "work made for hire."',
      'Independent Contractor Trap: Paying a contractor/agency does NOT give the company copyright ownership! "Work made for hire" applies to contractors ONLY if (a) it fits one of 9 narrow statutory categories (software rarely fits!) AND (b) there is a signed written agreement.',
      'Golden Rule — Present Assignment Clause: ALWAYS include a present-tense written assignment ("Contractor HEREBY ASSIGNS all right, title, and interest...") alongside Background IP carve-outs.',
      'State Employee Invention Carve-Outs: States like CA (Lab. Code § 2870), WA, IL, MN, DE, NC, KS, UT void clauses claiming employee inventions made entirely on own time using own equipment unrelated to company business.'
    ],
    keyAuthorities: ['17 U.S.C. §§ 101, 204(a)', 'Community for Creative Non-Violence v. Reid, 490 U.S. 730 (1989)', 'Stanford Univ. v. Roche Molecular Sys., 563 U.S. 776 (2011) ("hereby assigns" vs. "agrees to assign")'],
    affirmativeDefenses: ['Implied non-exclusive license to use paid deliverables for intended purpose (still does NOT allow selling/suing third parties as owner!)', 'State statutory employee invention carve-out'],
    criticalDeadlinesAndTraps: [
      'Use "HEREBY ASSIGNS" (present assignment) rather than merely "agrees to assign" (future promise — Stanford v. Roche trap!).',
      'California caution: Overbroad "work made for hire" boilerplate in an independent contractor agreement can trigger statutory employee status under Cal. Lab. Code § 3351.5(c)!'
    ],
    intakeQuestions: ['Was the creator a W-2 employee or an independent contractor, and is there a signed written IP assignment?'],
    discoveryChecklist: ['Signed PIIA/CIIA, contractor agreements, SOWs, git commit attribution, open-source license audit (GPL/AGPL vs. MIT/Apache)'],
    draftingAndArgumentGuidance: ['Ground contractor drafts in tpl-independent-contractor + clause-ip-ownership.'],
    counterarguments: [{ label: 'Missing Chain of Title in M&A', distinction: 'Unassigned contractor code or founder pre-incorporation IP is one of the most common deal-breakers during startup due diligence.' }],
    escalationCriteria: {
      criticalImmediate: ['Former contractor/co-founder claiming ownership of core product IP or threatening takedown'],
      highCounselUrgent: ['Missing written IP assignments discovered prior to financing or launch'],
      moderateActiveMatter: ['Auditing vendor/contractor IP clauses'],
      planningDrafting: ['Drafting contractor agreement with clean Background/Foreground IP split'],
      informationalReference: ['Educational overview of work made for hire & IP assignment']
    },
    practiceNotes: ['Copyright transfers require a writing signed by the owner under 17 U.S.C. § 204(a); oral transfers are legally invalid.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-independent-contractor', 'tpl-msa'],
    relatedRuleIds: ['usc-17-107', 'usc-18-1836'],
    references: ['17 U.S.C. §§ 101, 204(a)', 'CCNV v. Reid (1989)', 'Stanford v. Roche (2011)'],
    relatedIds: ['copyright-fair-use', 'entity-formation-fiduciary', 'nda-confidentiality']
  },
  {
    id: 'copyright-fair-use',
    title: 'Copyright Infringement, Fair Use (17 U.S.C. § 107) & DMCA Takedowns',
    category: 'corporate_ip',
    riskRange: 'Tier 2–4 (Statutory Damages up to $150k/Work)',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Federal Copyright Act (17 U.S.C. §§ 106, 107, 411, 504, 512)',
    aliases: ['copyright', 'fair use', 'DMCA', 'takedown notice', 'Warhol', 'statutory damages', '17 USC 107'],
    summary:
      'Framework for copyright infringement claims, registration prerequisites (Fourth Estate), statutory damages, DMCA § 512 safe harbors/counter-notices, and post-Warhol 4-factor Fair Use evaluation.',
    elementsOrTest: [
      'Infringement Elements: (1) Ownership of a valid copyright (federal registration required BEFORE filing suit under 17 U.S.C. § 411(a) / Fourth Estate); (2) Copying of constituent elements of the work that are original (access + substantial similarity).',
      'Four Fair Use Factors (17 U.S.C. § 107): (1) Purpose & character (transformative vs. commercial substitution — Warhol v. Goldsmith, 2023); (2) Nature of copyrighted work; (3) Amount & substantiality used ("heart of the work"); (4) Effect on potential market (often heaviest factor).',
      'DMCA § 512 Safe Harbor: Service providers receive immunity by designating a DMCA agent and expeditiously removing content upon compliant notice; uploaders may submit a § 512(g) counter-notice (restoring content in 10–14 business days unless claimant sues).'
    ],
    keyAuthorities: ['17 U.S.C. §§ 107, 411, 412, 504, 512', 'Campbell v. Acuff-Rose Music, 510 U.S. 569 (1994)', 'Andy Warhol Found. v. Goldsmith, 598 U.S. 508 (2023)'],
    affirmativeDefenses: ['Fair use (17 U.S.C. § 107)', 'Independent creation, scenes a faire, merger doctrine, or uncopyrightable facts/ideas (§ 102(b))', '3-year Copyright Act statute of limitations (§ 507(b))', 'License or First Sale doctrine (§ 109)'],
    criticalDeadlinesAndTraps: [
      '17 U.S.C. § 412 Registration Trap: Statutory damages ($750–$30,000, up to $150,000 willful) and attorney fees are generally UNAVAILABLE unless the work was registered BEFORE infringement began (or within 3 months of first publication)!',
      'DMCA § 512(f) requires considering fair use in good faith BEFORE sending a takedown notice (Lenz v. Universal Music).'
    ],
    intakeQuestions: ['Is the work registered with the U.S. Copyright Office, is the secondary use commercial, and does it compete in the original’s licensing market?'],
    discoveryChecklist: ['Copyright registration certificates & deposit copies', 'Side-by-side comparison of copied expression', 'Licensing history & market-harm evidence'],
    draftingAndArgumentGuidance: ['Run run_legal_calculator("fair_use_four_factor_matrix", ...) to evaluate § 107 risk deterministically.'],
    counterarguments: [{ label: 'Ideas vs. Expression (§ 102(b))', distinction: 'Copyright protects original expression, NEVER underlying ideas, facts, procedures, or systems.' }],
    escalationCriteria: {
      criticalImmediate: ['Federal copyright complaint or DMCA counter-notice 10-day filing window active'],
      highCounselUrgent: ['Cease & desist letter demanding statutory damages or platform takedown'],
      moderateActiveMatter: ['Evaluating fair use risk before commercial release'],
      planningDrafting: ['Drafting measured Cease & Desist or licensing request'],
      informationalReference: ['Educational overview of 17 U.S.C. § 107 Fair Use']
    },
    practiceNotes: ['For smaller claims (<= $30,000), the Copyright Claims Board (CCB) offers a voluntary streamlined tribunal (respondents may opt out within 60 days).'],
    calculators: ['fair_use_four_factor_matrix', 'sol_tracker_calculator'],
    templateIds: ['tpl-cease-desist', 'tpl-research-memo'],
    relatedRuleIds: ['usc-17-107', 'frcp-12'],
    references: ['17 U.S.C. §§ 107, 412, 504, 512', 'Warhol v. Goldsmith (2023)'],
    relatedIds: ['ip-assignment-work-for-hire', 'trademark-infringement']
  },
  {
    id: 'trademark-infringement',
    title: 'Trademark Infringement, Likelihood of Confusion & Lanham Act Remedies',
    category: 'corporate_ip',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'Federal Lanham Act (15 U.S.C. §§ 1114, 1125(a)) + State Trademark/Unfair Competition',
    aliases: ['trademark', 'Lanham Act', 'likelihood of confusion', 'Sleekcraft', 'Polaroid factors', 'brand infringement', 'UDRP domain'],
    summary:
      'Governs brand/logo protection (common-law use vs. USPTO federal registration), multi-factor likelihood-of-confusion analysis, nominative/descriptive fair use, and cybersquatting (ACPA/UDRP).',
    elementsOrTest: [
      'Infringement Elements: (1) Valid, protectable mark with priority of use in commerce (distinctiveness spectrum: Fanciful > Arbitrary > Suggestive > Descriptive w/ secondary meaning > Generic [unprotectable]); (2) Defendant’s use in commerce creates a Likelihood of Confusion.',
      'Multi-Factor Confusion Test (Polaroid / Sleekcraft / DuPont): Strength of mark, similarity of marks (sight/sound/meaning), proximity of goods/services, evidence of actual confusion, marketing channels, buyer sophistication, defendant’s intent.',
      'Expressive Use Limit (Jack Daniel’s v. VIP Products, 2023): Rogers First Amendment test does NOT apply when defendant uses a trademark as a source identifier for its own commercial goods.'
    ],
    keyAuthorities: ['15 U.S.C. §§ 1114, 1125(a), 1125(c), 1125(d)', 'Jack Daniel’s Properties, Inc. v. VIP Products LLC, 599 U.S. 140 (2023)'],
    affirmativeDefenses: ['Priority of first use in commerce (senior user)', 'Classic descriptive fair use (§ 1115(b)(4)) or nominative fair use (referring accurately to brand)', 'Genericness, abandonment (3 years non-use), or laches'],
    criticalDeadlinesAndTraps: [
      'Sending an aggressive C&D letter can trigger a preemptive Declaratory Judgment suit in the recipient’s home district!',
      'USPTO Office Action deadlines (typically 3 months) and Opposition deadlines (30 days from Official Gazette publication) are strict.'
    ],
    intakeQuestions: ['Who used the mark first in commerce, are either marks federally registered with the USPTO, and is there any evidence of actual customer confusion?'],
    discoveryChecklist: ['First-use dates & specimens, USPTO registrations/filings, customer misdirection emails, channel overlap'],
    draftingAndArgumentGuidance: ['Use tpl-cease-desist calibrated to avoid unnecessary declaratory-judgment threats.'],
    counterarguments: [{ label: 'Common-Law Priority', distinction: 'In the U.S., trademark rights arise from ACTUAL USE IN COMMERCE, not merely registering a domain or LLC name — an unregistered prior local user can beat a later federal registrant in their geographic area!' }],
    escalationCriteria: {
      criticalImmediate: ['Active counterfeiting/TRO or USPTO 30-day opposition deadline imminent'],
      highCounselUrgent: ['Trademark cease & desist received or active brand confusion in market'],
      moderateActiveMatter: ['Evaluating brand clearance or drafting measured C&D'],
      planningDrafting: ['Preparing trademark clearance memo'],
      informationalReference: ['Educational overview of Lanham Act trademark law']
    },
    practiceNotes: ['For exact-match bad-faith domain hijacking, a UDRP arbitration proceeding is typically far faster and cheaper than federal litigation.'],
    calculators: [],
    templateIds: ['tpl-cease-desist', 'tpl-research-memo'],
    relatedRuleIds: ['frcp-65'],
    references: ['15 U.S.C. §§ 1114, 1125', 'Jack Daniel’s v. VIP Products (2023)'],
    relatedIds: ['copyright-fair-use', 'tro-preliminary-injunction']
  },
  {
    id: 'data-privacy-breach-response',
    title: 'Data Privacy Compliance (State Comprehensive Laws) & Breach Notification',
    category: 'corporate_ip',
    riskRange: 'Tier 1–3 (30–60 Day Breach Notice Clocks)',
    defaultMaxTier: 2,
    jurisdictionScope: '50-State Data Breach Statutes + CCPA/CPRA & Emerging State Privacy Laws + FTC § 5',
    aliases: ['data breach', 'CCPA', 'CPRA', 'privacy law', 'ransomware', 'security incident', 'wiretapping', 'recording consent'],
    summary:
      'Incident-response legal checklist for data breaches (50-state notification clocks, Attorney General notices, HIPAA/SEC triggers, forensic privilege) and state consumer privacy / recording-consent compliance.',
    elementsOrTest: [
      '50-State Breach Notification: All 50 U.S. states and D.C. mandate notifying affected residents (commonly 30–60 days or "most expedient time possible") and often State Attorneys General when unencrypted personal information (name + SSN/driver’s license/financial account/credentials) is acquired without authorization.',
      'State Comprehensive Privacy Laws (Growing Rapidly — verify via lookup_state_law): CA (CCPA/CPRA — uniquely has a PRIVATE RIGHT OF ACTION for certain data breaches with $100–$750 statutory damages per consumer!), VA, CO, CT, UT, TX, OR, MT, FL, DE, NJ, TN, MN, MD, etc.',
      'Privilege in Incident Response: Retain outside breach counsel FIRST to engage the forensic firm so investigation reports have a stronger work-product claim (though courts closely scrutinize "dual-purpose" reports — see In re Rutter’s / Capital One).'
    ],
    keyAuthorities: ['Cal. Civ. Code § 1798.100 et seq. (CCPA/CPRA)', 'State Data Breach Notification Statutes', 'FTC Act Section 5 (15 U.S.C. § 45)'],
    affirmativeDefenses: ['Encryption safe harbor (data encrypted and encryption keys NOT compromised)', 'Good-faith risk-of-harm assessment (where permitted by state statute)'],
    criticalDeadlinesAndTraps: [
      'Contractual SaaS/DPA breach notice clauses are often MUCH shorter (24–72 hours!) than statutory 30–60 day windows.',
      'Never pay a ransomware demand without OFAC sanctions screening and experienced cyber counsel!',
      'Verify one-party vs. all-party recording consent via lookup_state_law before recording calls or deploying session-replay / wiretap-sensitive trackers.'
    ],
    intakeQuestions: ['What data types were exposed, were they encrypted, in which states do affected individuals reside, and do customer DPAs impose 48–72h notice duties?'],
    discoveryChecklist: ['Forensic timeline & exfiltration evidence, affected-resident state breakdown, cyber insurance policy notice deadlines, customer DPAs'],
    draftingAndArgumentGuidance: ['Check affected states via lookup_state_law and preserve incident logs immediately.'],
    counterarguments: [{ label: 'CCPA Private Right of Action', distinction: 'Most state comprehensive privacy laws are AG-enforced only, EXCEPT California’s CPRA allows consumer class actions for non-encrypted data breaches caused by unreasonable security.', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['Active ransomware/data exfiltration or 24–72h contractual/HIPAA/GDPR breach clock running'],
      highCounselUrgent: ['Suspected unauthorized access to unencrypted PII or state AG inquiry'],
      moderateActiveMatter: ['Auditing website privacy policy, DPA, or state privacy applicability'],
      planningDrafting: ['Drafting SaaS privacy/security clauses'],
      informationalReference: ['Educational overview of U.S. state privacy & breach laws']
    },
    practiceNotes: ['Notify your cyber-liability insurer promptly — late notice can jeopardize coverage.'],
    calculators: [],
    templateIds: ['tpl-saas-terms', 'tpl-dpa-privacy-addendum', 'tpl-litigation-hold'],
    relatedRuleIds: ['fre-502'],
    references: ['CCPA/CPRA (Cal. Civ. Code § 1798.100)', '50-State Breach Notification Statutes'],
    relatedIds: ['saas-software-licensing', 'privilege-work-product-fre502']
  },
  {
    id: 'corporate-ma-due-diligence',
    title: 'M&A & Financing Legal Due Diligence Checklist',
    category: 'corporate_ip',
    riskRange: 'Tier 3–4 (Deal-Blocking Diligence Red Flags)',
    defaultMaxTier: 3,
    jurisdictionScope: 'Delaware Corporate / General U.S. Commercial & IP Law',
    aliases: ['due diligence', 'M&A', 'acquisition', 'change of control', 'anti-assignment', 'cap table', 'PIIA', 'open source', 'reps and warranties'],
    summary:
      'Structured legal due diligence checklist for mergers, acquisitions, and venture financings covering IP chain-of-title (PIIA/contractor assignments), change-of-control anti-assignment traps, open-source copyleft exposure, cap-table defects, and litigation/employment liabilities.',
    elementsOrTest: [
      'IP Chain-of-Title Audit: Verify signed present-tense IP assignments ("hereby assigns") from EVERY founder, employee, and independent contractor — missing contractor assignments leave copyright with the freelancer under 17 U.S.C. § 204(a)!',
      'Material Contracts & Change-of-Control Traps: Audit top customer/vendor agreements and leases for anti-assignment clauses triggered by a merger or >50% ownership change (requiring pre-closing third-party consents).',
      'Open-Source Software (OSS) License Audit: Flag viral copyleft licenses (GPL/AGPL) linked into proprietary distributed/SaaS code.',
      'Corporate & Cap-Table Hygiene: Reconcile charter/bylaws, board & stockholder consents, 83(b) elections, 409A valuations, SAFEs/convertible notes, and foreign state qualifications.'
    ],
    keyAuthorities: [
      'Delaware General Corporation Law (DGCL §§ 251, 271)',
      '17 U.S.C. §§ 101, 204(a) (Copyright Assignments)',
      'HSR Act (15 U.S.C. § 18a — antitrust pre-merger threshold verification)'
    ],
    affirmativeDefenses: [
      'Pre-closing curative confirmatory IP assignments & founder releases',
      'Disclosure Schedules carving known exceptions out of Representations & Warranties',
      'Specific Indemnities, Escrow Holdbacks, and Representation & Warranty Insurance (RWI)'
    ],
    criticalDeadlinesAndTraps: [
      'Stock/reverse-triangular mergers vs. asset purchases trigger anti-assignment clauses differently depending on Delaware vs. California contract language ("by operation of law" / "change of control").',
      'Unresolved worker misclassification (1099 contractors), unpaid sales tax nexus, or missing California/state non-compete repeal notices can trigger purchase-price adjustments or special escrows.'
    ],
    intakeQuestions: [
      'Is the transaction structured as an asset purchase, stock purchase, or reverse triangular merger?',
      'Which Vault contracts or corporate records need change-of-control, IP assignment, or liability-cap review?'
    ],
    discoveryChecklist: [
      'Signed PIIAs & contractor IP assignments for all contributors, top-20 customer/vendor contracts, cap table & 409A, pending disputes/threatened claims, and data privacy/DPAs'
    ],
    draftingAndArgumentGuidance: [
      'Compile findings into a structured Red-Flag Diligence Report Matrix (Issue, Bates/Doc Ref, Severity, Pre-Closing Cure vs. Disclosure Schedule vs. Special Indemnity) and save via save_work_product_draft.'
    ],
    counterarguments: [
      { label: 'Sandbagging & Knowledge Qualifiers', distinction: 'Delaware generally permits pro-sandbagging (buyer can recover for known rep breaches unless expressly disclaimed); negotiate express anti-sandbagging and materiality-scrape language carefully.' }
    ],
    escalationCriteria: {
      criticalImmediate: ['Signing or closing within days with unaddressed IP title gap, required third-party consent, or undisclosed lawsuit'],
      highCounselUrgent: ['Active LOI/term sheet signed and formal diligence room open'],
      moderateActiveMatter: ['Pre-sale / pre-financing cleanup audit'],
      planningDrafting: ['Building diligence request list or disclosure schedule outline'],
      informationalReference: ['Educational overview of M&A legal due diligence']
    },
    practiceNotes: ['Use DocketKit’s Discovery Vault to batch-upload diligence room contracts and search across all exhibits for "change of control", "assign", "exclusiv", or "uncapped".'],
    calculators: ['contract_risk_scorer', 'worker_classification_check'],
    templateIds: ['tpl-mutual-nda', 'tpl-msa', 'tpl-independent-contractor'],
    relatedRuleIds: ['usc-17-101-204-wmfh', 'usc-18-1836'],
    references: ['DGCL §§ 251, 271', '17 U.S.C. § 204(a)'],
    relatedIds: ['entity-formation-fiduciary', 'ip-assignment-work-for-hire', 'indemnification-liability-caps']
  }
];
