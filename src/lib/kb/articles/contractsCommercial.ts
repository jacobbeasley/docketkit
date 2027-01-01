import type { LegalPlaybook } from '../../types/legal';

export const CONTRACTS_COMMERCIAL_PLAYBOOKS: LegalPlaybook[] = [
  {
    id: 'contract-formation-breach',
    title: 'Contract Formation, Material Breach, Cure Rights & Remedies',
    category: 'contracts_commercial',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'General U.S. Common Law (Restatement 2d Contracts) + State Statutes',
    aliases: ['breach of contract', 'material breach', 'cure period', 'contract formation', 'consideration', 'statute of frauds', 'expectation damages'],
    summary:
      'Core analytical framework for evaluating contract validity (offer, acceptance, consideration, Statute of Frauds), distinguishing material vs. minor breach, complying with notice-and-cure terms, and calculating expectation/consequential damages.',
    elementsOrTest: [
      'Four Prima Facie Breach Elements: (1) Valid enforceable contract; (2) Plaintiff performed or was excused; (3) Defendant breached a contractual duty; (4) Resulting calculable damages.',
      'Material vs. Minor Breach (Restatement 2d § 241): Only a material breach (depriving the non-breaching party of the substantial benefit bargained for) excuses further performance and justifies termination.',
      'Notice-and-Cure Prerequisite: If the contract requires written notice and a 15–30 day cure window, terminating early without notice can itself be a wrongful breach!',
      'Damages & Mitigation: Standard recovery is Expectation Damages (benefit of the bargain), capped by foreseeability (Hadley v. Baxendale), reasonable certainty, limitation-of-liability clauses, and the non-breaching party’s duty to mitigate.'
    ],
    keyAuthorities: ['Restatement (Second) of Contracts §§ 17, 71, 241, 347, 350, 351', 'Hadley v. Baxendale (1854)'],
    affirmativeDefenses: [
      'Statute of Frauds (lack of signed writing for >1-year contracts, real estate, guarantees, or >=$500 goods)',
      'Failure of condition precedent or prior material breach by plaintiff',
      'Waiver, estoppel, novation, or accord and satisfaction',
      'Impossibility, impracticability, frustration of purpose, or Force Majeure',
      'Unconscionability, duress, fraudulent inducement, or mutual mistake'
    ],
    criticalDeadlinesAndTraps: [
      'State statutes of limitations for written vs. oral contracts range from 2 to 10 years — ALWAYS verify via lookup_state_law and check whether the contract itself shortened the SOL!',
      'Never stop paying or terminate unilaterally without strictly following the contract’s Notice and Cure clause.'
    ],
    intakeQuestions: [
      'What state’s governing law applies, and is the agreement primarily for services (common law) or goods (UCC Art. 2)?',
      'Does the contract contain a written notice-and-cure clause, limitation of liability, or mandatory arbitration clause?'
    ],
    discoveryChecklist: [
      'Fully executed agreement, all amendments, SOWs, and change orders',
      'Written breach notices, cure communications, invoices, and proof of mitigation efforts'
    ],
    draftingAndArgumentGuidance: [
      'Compute damages, mitigation, and prejudgment interest via damages_and_interest_calculator.',
      'For pre-suit resolution, draft a measured FRE 408 demand letter via tpl-demand-letter.'
    ],
    counterarguments: [
      { label: 'Goods vs. Services Predominant Purpose', distinction: 'Hybrid software/hardware deals trigger UCC Art. 2 only if goods predominate.', playbookId: 'ucc-article2-goods' },
      { label: 'Limitation of Liability Bar', distinction: 'Even clear breach damages may be sharply capped by a valid liability cap or consequential waiver.', playbookId: 'indemnification-liability-caps', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Imminent SOL expiration (<= 30 days) or active termination threatening business continuity'],
      highCounselUrgent: ['Formal breach notice/demand letter received or high-dollar material breach'],
      moderateActiveMatter: ['Evaluating breach remedies, cure rights, or sending demand letter'],
      planningDrafting: ['Structuring clear milestones, acceptance criteria, and cure rights'],
      informationalReference: ['Educational overview of contract formation or breach elements']
    },
    practiceNotes: ['Under the American Rule, each party pays its own attorney fees unless a statute or explicit contract fee-shifting clause says otherwise.'],
    calculators: ['damages_and_interest_calculator', 'sol_tracker_calculator', 'contract_risk_scorer'],
    templateIds: ['tpl-demand-letter', 'tpl-msa', 'tpl-research-memo'],
    relatedRuleIds: ['ucc-2-201', 'ucc-2-725', 'fre-408'],
    references: ['Restatement (Second) of Contracts', 'UCC Article 2'],
    relatedIds: ['indemnification-liability-caps', 'ucc-article2-goods', 'settlement-demand-strategy']
  },
  {
    id: 'indemnification-liability-caps',
    title: 'Indemnification, Limitation of Liability & Commercial Contract Traps',
    category: 'contracts_commercial',
    riskRange: 'Tier 1–3 (Uncapped Exposure Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'General U.S. Commercial Law + State Anti-Indemnity Statutes',
    aliases: ['indemnification', 'limitation of liability', 'consequential damages', 'liability cap', 'contract redline', 'super-cap', 'cognovit', 'personal guarantee'],
    summary:
      'Audit framework for the highest-stakes financial risk clauses in B2B agreements: aggregate caps, consequential damages waivers, indemnity carve-outs, unilateral amendments, auto-renewals, and personal guarantees.',
    elementsOrTest: [
      'Three-Part Risk Interlock: (1) Consequential Damages Waiver; (2) Aggregate Liability Cap (market norm: 12 months fees); (3) Carve-Outs & Super-Caps (2x–3x for IP indemnity/data breach).',
      'The Silent Cap-Buster Trap: If an agreement caps liability at 12 months’ fees EXCEPT "any breach of Section X or any indemnity," and indemnity covers "any breach of this Agreement," the cap is functionally illusory!',
      'Defense Control & Settlement Consent: Indemnifying party needs prompt notice and defense control, while indemnified party must approve any settlement admitting fault or imposing injunctions.'
    ],
    keyAuthorities: ['Restatement (Second) of Contracts § 195 (gross negligence/willful misconduct cannot generally be disclaimed)', 'State Anti-Indemnity Statutes (construction/oilfield/consumer)'],
    affirmativeDefenses: [
      'Unconscionability or failure of essential purpose (UCC § 2-719)',
      'Public-policy invalidity of clauses waiving liability for fraud, willful misconduct, or gross negligence',
      'State anti-indemnity statutes voiding indemnity for the indemnitee’s own sole negligence'
    ],
    criticalDeadlinesAndTraps: [
      'Uncapped broad indemnity + no liability cap exposes a small business to company-ending liability.',
      'Confession-of-judgment (cognovit) clauses and personal guarantees place personal assets at immediate risk.',
      'Hidden hyperlink terms ("subject to Vendor’s online Terms updated unilaterally") can silently destroy negotiated caps.'
    ],
    intakeQuestions: [
      'Are you the Customer/Buyer or the Vendor/Provider, and what is the annual contract value?',
      'Are there any personal guarantees, uncapped indemnities, or data-breach carve-outs?'
    ],
    discoveryChecklist: [
      'Exact definitions of "Losses", "Claims", and "Excluded Claims"',
      'All incorporated URLs, DPAs, SLAs, and order forms'
    ],
    draftingAndArgumentGuidance: [
      'Always score contracts deterministically via run_legal_calculator("contract_risk_scorer", ...).',
      'Pull balanced drop-in redline language via search_templates_and_clauses (clause-liability-cap, clause-indemnification, clause-consequential-waiver) and save a Redline Report via save_work_product_draft.'
    ],
    counterarguments: [
      { label: 'Enterprise Super-Caps', distinction: 'Instead of fighting over uncapped indemnity vs. 1x cap, a 2x–3x annual-fee super-cap (or insurance-backed cap) resolves most B2B deadlocks.' }
    ],
    escalationCriteria: {
      criticalImmediate: ['Signing deadline imminent on contract with personal guarantee, cognovit clause, or uncapped indemnity'],
      highCounselUrgent: ['Contract Risk Score >= 32/100 or uncapped broad indemnity / IP seizure detected'],
      moderateActiveMatter: ['Standard B2B MSA or vendor redline negotiation'],
      planningDrafting: ['Drafting balanced MSA or clause playbook'],
      informationalReference: ['Educational explanation of liability caps and indemnities']
    },
    practiceNotes: ['Confirm whether commercial general liability / cyber / E&O insurance actually covers contractual indemnity assumptions.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-msa', 'tpl-saas-terms'],
    relatedRuleIds: ['ucc-2-316'],
    references: ['Restatement (Second) of Contracts § 195', 'UCC § 2-719'],
    relatedIds: ['contract-formation-breach', 'saas-software-licensing', 'nda-confidentiality']
  },
  {
    id: 'nda-confidentiality',
    title: 'Non-Disclosure Agreements (NDAs), Trade Secrets & Residuals Clauses',
    category: 'contracts_commercial',
    riskRange: 'Tier 3–5',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Federal (DTSA 18 U.S.C. § 1833) + State UTSA',
    aliases: ['NDA', 'non-disclosure agreement', 'confidentiality', 'residuals clause', 'compelled disclosure', 'DTSA notice'],
    summary:
      'Essential structure and risk audit for Mutual and One-Way NDAs: four standard exclusions, trade-secret survival, compelled-disclosure notice, dangerous "residuals" clauses, and hidden non-compete/non-solicit riders.',
    elementsOrTest: [
      'Four Standard Exclusions: Public domain without breach, prior rightful knowledge, independent development without reference, rightful third-party receipt.',
      'Dual Survival Rule: Fixed 2–5 year survival for ordinary Confidential Information, PLUS indefinite survival for Trade Secrets for as long as they remain legally protected trade secrets.',
      'DTSA Notice (18 U.S.C. § 1833(b)): Mandatory in individual employee/contractor NDAs to preserve federal exemplary damages and attorney fees.'
    ],
    keyAuthorities: ['Defend Trade Secrets Act, 18 U.S.C. §§ 1833(b), 1836', 'Uniform Trade Secrets Act (UTSA)'],
    affirmativeDefenses: [
      'Information was already public or failed reasonable-secrecy measures',
      'Overbroad confidentiality restricting statutory whistleblower/NLRB/EEOC disclosures'
    ],
    criticalDeadlinesAndTraps: [
      'Watch for "Residuals" clauses allowing the recipient to freely reuse ideas retained in unaided memory — dangerous for core technical IP!',
      'Watch for disguised non-compete, exclusivity, or broad IP license clauses buried inside a "standard NDA".'
    ],
    intakeQuestions: ['Is information flowing one way or mutually, and are any parties individual contractors/employees (triggering DTSA notice)?'],
    discoveryChecklist: ['Marking requirements (e.g., oral disclosures requiring 15–30 day written confirmation)', 'Return/destruction logs and archival backup carve-outs'],
    draftingAndArgumentGuidance: ['Instantiate tpl-mutual-nda or tpl-oneway-nda and save via save_work_product_draft.'],
    counterarguments: [
      { label: 'Strict Written Marking Traps', distinction: 'Requiring every confidential email or verbal statement to be stamped "CONFIDENTIAL" within 10 days creates accidental forfeiture risk; prefer a "reasonably understood to be confidential" standard.' }
    ],
    escalationCriteria: {
      criticalImmediate: ['Active unauthorized leak of trade secrets requiring immediate cease-and-desist or TRO'],
      highCounselUrgent: ['NDA contains hidden non-compete, broad residuals clause, or IP license'],
      moderateActiveMatter: ['Negotiating mutual/one-way NDA'],
      planningDrafting: ['Drafting clean Mutual or One-Way NDA'],
      informationalReference: ['Educational NDA review']
    },
    practiceNotes: ['Always include a routine automated IT backup archive carve-out in the destruction clause so compliance is technically feasible.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-mutual-nda', 'tpl-oneway-nda'],
    relatedRuleIds: ['usc-18-1836'],
    references: ['18 U.S.C. §§ 1833(b), 1836', 'Uniform Trade Secrets Act'],
    relatedIds: ['non-compete-trade-secrets', 'indemnification-liability-caps', 'ip-assignment-work-for-hire']
  },
  {
    id: 'saas-software-licensing',
    title: 'SaaS Subscriptions, Data Ownership, AI Training & Auto-Renewal Audit',
    category: 'contracts_commercial',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'U.S. Commercial Law + State Auto-Renewal & Privacy Laws',
    aliases: ['SaaS agreement', 'software license', 'AI training clause', 'SLA', 'auto-renewal', 'DPA', 'vendor suspension'],
    summary:
      'Commercial playbook for cloud software subscriptions: Customer Data rights, AI model-training bans, security/DPA obligations, uptime SLAs, renewal price caps, and unilateral suspension limits.',
    elementsOrTest: [
      'Customer Data & AI Rights: Customer owns Customer Data; strictly forbid vendor from training cross-customer AI models on confidential inputs/outputs without opt-in.',
      'Renewal & Price Protection: Require vendor to give price-increase notice (e.g., 60 days) BEFORE customer’s non-renewal opt-out deadline (e.g., 30 days), with a 5%–7% cap.',
      'Suspension & Export Rights: Prohibit abrupt suspension for good-faith disputed invoices and guarantee a 30-day post-termination data-export window.'
    ],
    keyAuthorities: ['State Automatic Renewal Laws (e.g., Cal. Bus. & Prof. Code § 17600, N.Y. Gen. Oblig. Law § 5-903)', 'State Comprehensive Privacy Statutes (CCPA/CPRA, VCDPA, CPA, TDPSA)'],
    affirmativeDefenses: ['Statutory unenforceability of concealed B2C/small-business auto-renewal terms lacking clear affirmative consent'],
    criticalDeadlinesAndTraps: [
      '90-day advance opt-out auto-renewal clauses silently lock buyers into unwanted multi-year renewals.',
      'Perpetual "feedback" and "usage data" licenses frequently sweep in proprietary customer prompts or business data.'
    ],
    intakeQuestions: ['Will the SaaS store personal data, regulated data (HIPAA/PCI), or confidential trade secrets?', 'What is the renewal notice window and annual fee?'],
    discoveryChecklist: ['Order Form, MSA, online URL Terms, SLA, and Data Processing Addendum (DPA)'],
    draftingAndArgumentGuidance: ['Use tpl-saas-terms + clause-data-privacy-ai + clause-auto-renewal for redlines.'],
    counterarguments: [
      { label: 'Service-Credit Sole Remedy', distinction: 'Vendor SLAs often make 5%–10% service credits the sole remedy; negotiate a chronic-outage termination right with pro-rata refund.' }
    ],
    escalationCriteria: {
      criticalImmediate: ['Auto-renewal opt-out window expiring within <= 7 days or vendor threatening shutdown'],
      highCounselUrgent: ['Vendor claims broad AI training rights over sensitive data or refuses DPA'],
      moderateActiveMatter: ['Redlining B2B SaaS agreement'],
      planningDrafting: ['Drafting SaaS Terms of Service'],
      informationalReference: ['Educational SaaS contracting guide']
    },
    practiceNotes: ['Check whether the vendor’s online terms can be unilaterally changed mid-term without notice.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-saas-terms', 'tpl-msa'],
    relatedRuleIds: ['ucc-2-316'],
    references: ['State Auto-Renewal Laws', 'CCPA/CPRA Service Provider Terms'],
    relatedIds: ['indemnification-liability-caps', 'data-privacy-breach-response', 'nda-confidentiality']
  },
  {
    id: 'ucc-article2-goods',
    title: 'UCC Article 2 Sale of Goods (Battle of Forms, Warranties & Remedies)',
    category: 'contracts_commercial',
    riskRange: 'Tier 3–4',
    defaultMaxTier: 3,
    jurisdictionScope: 'Uniform Commercial Code Article 2 (Adopted in 49 States; Louisiana uses Civil Code)',
    aliases: ['UCC', 'sale of goods', 'battle of the forms', 'UCC 2-207', 'merchantability', 'perfect tender', 'PO terms'],
    summary:
      'Governs contracts predominantly for movable goods: Statute of Frauds ($500+), Battle of the Forms (PO vs. invoice conflicts under § 2-207), express & implied warranties (§§ 2-313 to 2-316), perfect tender, and the 4-year SOL (§ 2-725).',
    elementsOrTest: [
      'Scope (Predominant Purpose Test): Applies to tangible movable goods (NOT real estate or pure services; Louisiana follows Civil Code).',
      'Statute of Frauds (§ 2-201): Goods >= $500 require signed writing with quantity, EXCEPT merchant confirmatory memo unobjected to within 10 days.',
      'Battle of the Forms (§ 2-207): Between merchants, conflicting terms knock out (majority rule) and material alterations (like arbitration or indemnity) do NOT silently enter.',
      'Implied Warranty Disclaimer (§ 2-316): Must conspicuously mention "MERCHANTABILITY" or use clear "AS IS" language.'
    ],
    keyAuthorities: ['UCC §§ 2-201, 2-207, 2-313, 2-314, 2-315, 2-316, 2-601, 2-715, 2-725'],
    affirmativeDefenses: ['Merchant failed to object within 10 days', 'Buyer failed to give seasonable notice of breach after accepting goods (§ 2-607(3)(a))', '4-year SOL from tender of delivery (§ 2-725)'],
    criticalDeadlinesAndTraps: [
      '10-day merchant objection clock on confirmatory purchase orders (§ 2-201(2)).',
      '4-year SOL accrues upon TENDER OF DELIVERY — even if buyer doesn’t discover a latent defect until year 3!'
    ],
    intakeQuestions: ['Are the parties merchants, and what forms (PO, quote, invoice, acknowledgment) were exchanged?'],
    discoveryChecklist: ['All POs, order acknowledgments, shipping receipts, inspection reports, and rejection/revocation notices'],
    draftingAndArgumentGuidance: ['Include explicit § 2-207(2)(a) limiting language ("Acceptance is expressly limited to the terms of this PO") in procurement forms.'],
    counterarguments: [{ label: 'Louisiana Exception', distinction: 'Louisiana has NOT adopted UCC Article 2 (governs sales under Louisiana Civil Code redhibition/sales articles).', critical: true }],
    escalationCriteria: {
      criticalImmediate: ['10-day merchant confirmation window or defective-goods rejection deadline imminent'],
      highCounselUrgent: ['Major supply-chain rejection, cover damages, or warranty claim'],
      moderateActiveMatter: ['Analyzing PO vs. vendor invoice conflict'],
      planningDrafting: ['Drafting supply/purchase terms'],
      informationalReference: ['Educational overview of UCC Article 2']
    },
    practiceNotes: ['For consumer goods with written warranties, federal Magnuson-Moss prohibits disclaiming implied warranties during the written warranty period.'],
    calculators: ['damages_and_interest_calculator', 'sol_tracker_calculator'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['ucc-2-201', 'ucc-2-207', 'ucc-2-316', 'ucc-2-725'],
    references: ['Uniform Commercial Code Article 2'],
    relatedIds: ['contract-formation-breach', 'consumer-udap-warranties']
  },
  {
    id: 'arbitration-forum-governing-law',
    title: 'Arbitration Clauses (FAA), Forum Selection & Choice of Law',
    category: 'contracts_commercial',
    riskRange: 'Tier 2–4',
    defaultMaxTier: 2,
    jurisdictionScope: 'Federal Arbitration Act (9 U.S.C. § 1 et seq.) + State Law',
    aliases: ['arbitration', 'FAA', 'JAMS', 'AAA', 'forum selection', 'choice of law', 'class action waiver', 'jury waiver'],
    summary:
      'Analyzes enforceability and strategic impact of binding arbitration clauses, class-action waivers, court forum-selection clauses (Atlantic Marine), and governing-law carve-outs.',
    elementsOrTest: [
      'Federal Arbitration Act (9 U.S.C. § 2): Written arbitration agreements in interstate commerce are valid and enforceable save upon general contract defenses (unconscionability, fraud in execution, lack of assent).',
      'FAA Carve-Outs: Transportation workers engaged in interstate commerce (§ 1 exemption); Ending Forced Arbitration of Sexual Assault and Sexual Harassment Act (EFAA, 9 U.S.C. § 402).',
      'Forum Selection (Atlantic Marine, 571 U.S. 49): Mandatory court forum clauses are enforced via 28 U.S.C. § 1404(a) transfer except in extraordinary circumstances.',
      'California Employee Choice-of-Law / Forum Protection (Cal. Lab. Code § 925): Employers cannot require employees who primarily reside and work in California to adjudicate claims outside California or apply non-California law — any such clause is VOIDABLE by the employee unless the employee was independently represented by legal counsel in negotiating the clause.'
    ],
    keyAuthorities: ['9 U.S.C. §§ 1–16, 401–402', 'AT&T Mobility LLC v. Concepcion, 563 U.S. 333 (2011)', 'Atlantic Marine Constr. Co. v. U.S. Dist. Ct., 571 U.S. 49 (2013)'],
    affirmativeDefenses: [
      'Procedural + substantive unconscionability (e.g., hidden browsewrap with no conspicuous assent, prohibitive consumer filing fees, one-sided mutuality)',
      'Waiver of arbitration by actively litigating in court (Morgan v. Sundance, 596 U.S. 411 (2022))',
      'EFAA statutory exemption for sexual harassment/assault disputes'
    ],
    criticalDeadlinesAndTraps: [
      'Arbitration awards are extraordinarily hard to appeal (9 U.S.C. § 10 vacatur limited to fraud, corruption, arbitrator bias, or exceeding powers — mere legal error is NOT enough!).',
      'Check short 30-day consumer/employee opt-out windows printed in onboarding or terms-of-service notices.'
    ],
    intakeQuestions: ['Is there a delegation clause ("arbitrator decides arbitrability") or a 30-day opt-out window?'],
    discoveryChecklist: ['Exact clickwrap/browsewrap assent screens, arbitration rules referenced (AAA/JAMS), and fee-allocation terms'],
    draftingAndArgumentGuidance: ['Always carve out provisional court injunctive relief (for IP/confidentiality) and small claims court from arbitration clauses.'],
    counterarguments: [{ label: 'California Pre-Dispute Jury Waiver Rule', distinction: 'Pre-dispute jury waivers OUTSIDE arbitration are void in California state courts (Grafton Partners), though valid FAA arbitration remains enforceable.' }],
    escalationCriteria: {
      criticalImmediate: ['30-day arbitration opt-out deadline or arbitration demand response deadline imminent'],
      highCounselUrgent: ['Motion to compel arbitration or mass-arbitration filing'],
      moderateActiveMatter: ['Negotiating dispute-resolution clause in B2B contract'],
      planningDrafting: ['Drafting balanced venue/arbitration provision'],
      informationalReference: ['Educational overview of FAA arbitration and venue']
    },
    practiceNotes: ['Under Morgan v. Sundance (2022), a party that litigates inconsistently with arbitration waives it without the opponent needing to prove prejudice.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-msa'],
    relatedRuleIds: ['usc-28-1391', 'frcp-12', 'usc-9-2-faa'],
    references: ['9 U.S.C. § 1 et seq.', 'Atlantic Marine (2013)', 'Morgan v. Sundance (2022)'],
    relatedIds: ['federal-jurisdiction-removal', 'indemnification-liability-caps']
  },
  {
    id: 'insurance-coverage-duty-to-defend',
    title: 'Commercial Insurance Coverage, Tender of Defense & Reservation of Rights',
    category: 'contracts_commercial',
    riskRange: 'Tier 2–3 (Late-Notice Forfeiture Risk)',
    defaultMaxTier: 2,
    jurisdictionScope: 'State Insurance Contract Law (CGL, D&O, E&O, Cyber, EPL)',
    aliases: ['insurance', 'duty to defend', 'reservation of rights', 'tender of defense', 'Cumis counsel', 'bad faith', 'claims-made', 'CGL', 'D&O'],
    summary:
      'Analyzes commercial liability policies (CGL, D&O, E&O, Cyber, EPL), the broad duty to defend vs. narrower duty to indemnify, strict claims-made notice cutoffs, reservation-of-rights conflicts, and insurer bad-faith exposure.',
    elementsOrTest: [
      'Duty to Defend Is Broader Than Duty to Indemnify: Under the "eight-corners" / potentiality rule in most states, an insurer MUST defend the entire suit if ANY single allegation in the complaint is potentially covered.',
      'Occurrence vs. Claims-Made Policies: Claims-made policies (D&O, E&O, Cyber, EPL) typically require notice BOTH during the policy period (or Extended Reporting Period) AND promptly after a "claim" (often including a demand letter or subpoena!).',
      'Reservation of Rights (ROR) & Independent Counsel: When an insurer defends under an ROR that creates an actual conflict of interest over covered vs. uncovered facts, many states (e.g., CA Civ. Code § 2860 Cumis counsel) entitle the policyholder to insurer-funded independent counsel.',
      'Ambiguities Construed Against Insurer (Contra Proferentem): Exclusions are interpreted narrowly and ambiguities generally resolved in favor of coverage.'
    ],
    keyAuthorities: [
      'State Insurance Codes (e.g., Cal. Civ. Code § 2860 — independent Cumis counsel)',
      'Restatement of the Law, Liability Insurance (persuasive reference)'
    ],
    affirmativeDefenses: [
      'Notice-Prejudice Rule: For occurrence policies (CGL), most states require the insurer to prove actual prejudice from late notice — BUT many states do NOT apply notice-prejudice to claims-made-and-reported policy expiration cutoffs!',
      'Voluntary-Payments Clause: Settling or incurring major legal fees BEFORE tendering to the insurer can forfeit pre-tender reimbursement.'
    ],
    criticalDeadlinesAndTraps: [
      'Tender EVERY lawsuit, written demand letter, EEOC charge, or regulatory subpoena immediately to ALL potentially responsive insurers (CGL, D&O, E&O, Cyber, EPL) — missing a claims-made policy renewal cutoff can permanently extinguish coverage!',
      'Check whether defense costs erode policy limits ("burning limits" / wasting policies common in D&O/E&O/Cyber).'
    ],
    intakeQuestions: [
      'Which insurance policies (CGL, E&O, D&O, Cyber, EPL, Umbrella) are active, and when do current claims-made policy periods expire?',
      'Has the insurer issued a Reservation of Rights letter or coverage denial?'
    ],
    discoveryChecklist: [
      'Complete policy declarations, endorsements, exclusions, notice-of-claim instructions, and all broker/insurer correspondence'
    ],
    draftingAndArgumentGuidance: [
      'Send a formal written Tender of Defense referencing policy number, date of first receipt of demand/complaint, and requesting immediate confirmation of defense.'
    ],
    counterarguments: [
      { label: 'Breach of Contract Exclusion', distinction: 'Standard CGL policies cover bodily injury, property damage, and personal/advertising injury, NOT pure breach of contract — check E&O / Professional Liability policies for service-performance claims.', critical: true }
    ],
    escalationCriteria: {
      criticalImmediate: ['Claims-made policy period expiring within days after receiving a claim/demand/lawsuit'],
      highCounselUrgent: ['Insurer denied defense or issued a Reservation of Rights letter on a high-exposure lawsuit'],
      moderateActiveMatter: ['Auditing indemnity + insurance requirements in vendor/customer MSA'],
      planningDrafting: ['Drafting tender notice or reviewing policy renewal endorsements'],
      informationalReference: ['Educational overview of duty to defend and insurance coverage']
    },
    practiceNotes: ['Never assume a vendor indemnity replaces insurance — check Additional Insured (AI) endorsements and Waiver of Subrogation clauses.'],
    calculators: ['contract_risk_scorer'],
    templateIds: ['tpl-demand-letter'],
    relatedRuleIds: ['frcp-26'],
    references: ['State Insurance Coverage Law', 'FRCP 26(a)(1)(A)(iv) (mandatory disclosure of insurance agreements)'],
    relatedIds: ['indemnification-liability-caps', 'data-privacy-breach-response', 'settlement-demand-strategy']
  }
];
