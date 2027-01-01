#!/usr/bin/env node
/**
 * Generates Tier 4 Public-Domain Legal Glossary (U.S. Courts Glossary concepts)
 * & The Indigo Book (CC0) Citation Format Rules into `public/data/legal-glossary.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '..', 'public', 'data', 'legal-glossary.json');

function g(id, term, aliases, category, definition, exampleOrFormat, relatedTerms = [], sourceUrl = 'https://www.uscourts.gov/glossary') {
  return {
    id,
    term,
    aliases,
    category,
    definition,
    ...(exampleOrFormat ? { exampleOrFormat } : {}),
    ...(relatedTerms.length ? { relatedTerms } : {}),
    sourceUrl
  };
}

const ENTRIES = [
  // Citation Format Rules (Indigo Book — CC0 Public Domain)
  g('gloss-cite-us-supreme', 'U.S. Supreme Court Case Citation (Indigo Book)', ['SCOTUS citation', 'U.S. reporter', 'Bluebook SCOTUS'], 'citation_rule',
    'Cite official United States Reports (U.S.) when available: Case Name (italicized), Volume U.S. FirstPage, PinpointPage (Year). Never fabricate volume or page numbers.',
    'Bell Atl. Corp. v. Twombly, 550 U.S. 544, 570 (2007).', ['gloss-cite-fed-appellate'], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),
  g('gloss-cite-fed-appellate', 'Federal Appellate & District Case Citation (Indigo Book)', ['F.3d', 'F.4th', 'F. Supp. 3d', 'circuit citation'], 'citation_rule',
    'Cite Federal Reporter (F.2d, F.3d, F.4th) for U.S. Courts of Appeals and Federal Supplement (F. Supp. 2d/3d) for U.S. District Courts, always including the court and year in the parenthetical.',
    'Smith v. Jones, 912 F.3d 410, 415 (9th Cir. 2019); Doe v. Roe, 450 F. Supp. 3d 120, 124 (S.D.N.Y. 2020).', ['gloss-cite-us-supreme'], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),
  g('gloss-cite-usc', 'United States Code (U.S.C.) Statutory Citation', ['U.S.C. citation', 'federal statute format'], 'citation_rule',
    'Format federal statutes as: Title U.S.C. § Section (optional Year). Use §§ for multiple sections.',
    '28 U.S.C. § 1332(a); 17 U.S.C. § 107.', ['gloss-cite-cfr'], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),
  g('gloss-cite-cfr', 'Code of Federal Regulations (C.F.R.) Citation', ['CFR citation', 'federal regulation format'], 'citation_rule',
    'Format federal agency regulations as: Title C.F.R. § Section (Year).',
    '29 C.F.R. § 541.100 (2024).', ['gloss-cite-usc'], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),
  g('gloss-cite-rules', 'Federal Rules Citation (FRCP / FRE / FRAP)', ['Fed. R. Civ. P.', 'Fed. R. Evid.', 'rule citation'], 'citation_rule',
    'Abbreviate current federal rules without a date: Fed. R. Civ. P. 12(b)(6), Fed. R. Evid. 803(6), Fed. R. App. P. 4(a).',
    'Fed. R. Civ. P. 56(a); Fed. R. Evid. 702.', [], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),
  g('gloss-cite-signals', 'Introductory Citation Signals (See, Cf., Contra, But see)', ['citation signals', 'see also', 'cf.', 'contra'], 'citation_rule',
    'No signal = authority directly states proposition; See = directly supports proposition; See also = additional support; Cf. = analogous support (requires parenthetical); Contra = directly contradicts; But see = contradicts by inference.',
    'See Celotex Corp. v. Catrett, 477 U.S. 317, 322 (1986) (explaining movant burden under Rule 56).', [], 'https://law.resource.org/pub/us/code/blue/IndigoBook.html'),

  // Standards of Review & Burdens of Proof
  g('gloss-de-novo', 'De Novo Review', ['de novo', 'standard of review', 'plenary review'], 'procedure',
    'Appellate review of legal questions (such as statutory interpretation, Rule 12(b)(6) dismissals, and summary judgment rulings) from scratch with ZERO deference to the trial court’s legal conclusion.',
    'Legal rulings on motions to dismiss and summary judgment are reviewed de novo.', ['gloss-abuse-of-discretion', 'gloss-clear-error']),
  g('gloss-abuse-of-discretion', 'Abuse of Discretion', ['abuse of discretion', 'discretionary review'], 'procedure',
    'Deferential appellate standard applied to trial court evidentiary rulings, discovery orders, scheduling decisions, and sanctions; reversed only if the court applied the wrong legal standard or made a clearly unreasonable judgment call.',
    'Evidentiary exclusions under FRE 403 and discovery sanctions under FRCP 37 are reviewed for abuse of discretion.', ['gloss-de-novo', 'gloss-clear-error']),
  g('gloss-clear-error', 'Clearly Erroneous Standard', ['clear error', 'factual findings review', 'FRCP 52(a)'], 'procedure',
    'Highly deferential review of a trial judge’s bench-trial factual findings (FRCP 52(a)(6)); reversed only when the reviewing court is left with a definite and firm conviction that a mistake has been committed.',
    '', ['gloss-de-novo', 'gloss-abuse-of-discretion']),
  g('gloss-preponderance', 'Preponderance of the Evidence', ['preponderance', 'more likely than not', 'civil burden'], 'evidence',
    'Standard burden of proof in most civil litigation: the proposition is more likely true than not true (> 50% probability).',
    'Applies to breach of contract, negligence, and Rule 104(a)/FRE 702 admissibility determinations.', ['gloss-clear-convincing', 'gloss-beyond-reasonable-doubt']),
  g('gloss-clear-convincing', 'Clear and Convincing Evidence', ['clear and convincing', 'heightened civil burden'], 'evidence',
    'Intermediate elevated burden of proof requiring that the fact is highly and substantially more probable to be true than not; commonly required for fraud, punitive damages, patent invalidity, and public-figure actual malice.',
    '', ['gloss-preponderance']),
  g('gloss-beyond-reasonable-doubt', 'Beyond a Reasonable Doubt', ['reasonable doubt', 'criminal burden'], 'evidence',
    'Highest legal standard of proof, constitutionally required for the prosecution to prove every element of a criminal offense.',
    '', ['gloss-preponderance', 'gloss-clear-convincing']),

  // Civil Procedure, Discovery & Litigation
  g('gloss-bates-number', 'Bates Numbering (Bates Stamp)', ['Bates stamp', 'Bates range', 'production numbering'], 'litigation',
    'Sequential unique alphanumeric identifiers stamped onto every page of produced discovery documents (e.g., ACME-00001) so parties, witnesses, and courts can cite exact pages unambiguously.',
    'Ex. 4 (ACME-00012–ACME-00015).'),
  g('gloss-spoliation', 'Spoliation of Evidence', ['spoliation', 'destruction of evidence', 'FRCP 37(e)'], 'litigation',
    'Destruction, material alteration, or failure to preserve relevant physical or electronic evidence once litigation is pending or reasonably anticipated; can result in curative measures or adverse-inference sanctions under FRCP 37(e).',
    'Issuing an immediate Litigation Hold suspending auto-delete policies prevents spoliation.'),
  g('gloss-summary-judgment', 'Summary Judgment (MSJ)', ['MSJ', 'FRCP 56', 'no genuine dispute'], 'procedure',
    'Dispositive pretrial ruling granting judgment without trial when record evidence shows no genuine dispute of material fact and the movant is entitled to judgment as a matter of law.',
    'Movant must cite specific Bates documents, admissions, or sworn declarations under FRCP 56(c).'),
  g('gloss-res-judicata', 'Res Judicata (Claim Preclusion)', ['claim preclusion', 'res judicata'], 'procedure',
    'Bars relitigating the same claim (or claims that could have been brought from the same transaction) between the same parties or their privies after a final judgment on the merits.',
    '', ['gloss-collateral-estoppel']),
  g('gloss-collateral-estoppel', 'Collateral Estoppel (Issue Preclusion)', ['issue preclusion', 'collateral estoppel'], 'procedure',
    'Prevents relitigating a specific factual or legal issue that was actually litigated, necessarily decided, and essential to a valid final judgment in a prior proceeding.',
    '', ['gloss-res-judicata']),
  g('gloss-standing', 'Article III Standing', ['standing', 'injury in fact', 'Lujan'], 'procedure',
    'Constitutional threshold requiring a federal plaintiff to show: (1) concrete, particularized, actual or imminent injury in fact; (2) traceability to defendant’s conduct; and (3) redressability by a favorable judicial decision.',
    'Lack of standing deprives a federal court of subject-matter jurisdiction (FRCP 12(b)(1)).'),
  g('gloss-personal-jurisdiction', 'Personal Jurisdiction (General & Specific)', ['personal jurisdiction', 'minimum contacts', 'International Shoe'], 'procedure',
    'Court’s power over a particular defendant: General jurisdiction (where defendant is "at home" — domicile, state of incorporation, or PPB) or Specific jurisdiction (purposeful availment + claim arises out of forum contacts + fair play).',
    'Waived if omitted from a defendant’s first FRCP 12 motion or answer!'),
  g('gloss-anti-slapp', 'Anti-SLAPP Statute', ['anti-SLAPP', 'SLAPP', 'strategic lawsuit against public participation'], 'litigation',
    'State statute allowing rapid early dismissal (and often mandatory attorney-fee shifting) of meritless lawsuits targeting protected speech or petitioning on matters of public interest. Strength varies widely by state (e.g., very strong in CA, TX, NY; absent in several states).',
    'Check lookup_state_law for state-specific anti-SLAPP strength and federal-court applicability splits.'),
  g('gloss-default-judgment', 'Default Judgment', ['default', 'FRCP 55', 'failure to answer'], 'litigation',
    'Binding judgment entered against a defendant who fails to timely file an Answer or Rule 12 motion (typically 21 days in federal court, 20–30 days in state courts) after proper service of process.',
    'Never ignore a served summons — even a meritorious defense can be lost to default.'),
  g('gloss-tro-pi', 'Temporary Restraining Order (TRO) & Preliminary Injunction', ['TRO', 'preliminary injunction', 'irreparable harm'], 'litigation',
    'Emergency court orders preserving the status quo before trial. Require showing likelihood of success on the merits, likely irreparable harm absent relief, favorable balance of equities, and public interest (Winter v. NRDC).',
    'Federal ex parte TROs expire within 14 days under FRCP 65(b).'),
  g('gloss-privilege-log', 'Privilege Log', ['privilege log', 'FRCP 26(b)(5)', 'attorney-client privilege'], 'litigation',
    'Itemized schedule of documents withheld from discovery on attorney-client privilege or work-product grounds, listing date, author, recipients, document type, and specific basis so the opposing party/court can evaluate the claim without exposing privileged content.',
    'Failure to serve a timely, sufficiently detailed privilege log can risk waiver.'),
  g('gloss-work-product', 'Attorney Work-Product Doctrine', ['work product', 'Hickman v Taylor', 'FRCP 26(b)(3)'], 'evidence',
    'Qualified protection for documents and tangible things prepared in anticipation of litigation by or for a party or its representative. Fact work product requires substantial need + undue hardship to overcome; opinion work product (mental impressions/legal theories) is nearly absolute.',
    'Distinct from attorney-client privilege — work product applies even to non-communications prepared for litigation.'),
  g('gloss-hearsay', 'Hearsay', ['hearsay', 'FRE 801', 'out of court statement'], 'evidence',
    'An out-of-court statement offered in evidence to prove the truth of the matter asserted. Presumptively inadmissible under FRE 802 unless excluded as non-hearsay (e.g., opposing-party statement under 801(d)(2)) or covered by an exception (e.g., business records under 803(6)).',
    'Run run_legal_calculator("hearsay_triage_tree", ...) for structured FRE 801–807 routing.'),
  g('gloss-daubert', 'Daubert Standard (Expert Reliability)', ['Daubert', 'FRE 702', 'gatekeeping'], 'evidence',
    'Federal gatekeeping standard (FRE 702) requiring trial judges to verify by a preponderance of the evidence that expert testimony rests on testable, peer-reviewed, reliable methodology reliably applied to case facts.',
    'Some states still apply the Frye "general acceptance" test in state court.'),
  g('gloss-motion-in-limine', 'Motion in Limine', ['motion in limine', 'MIL', 'pretrial exclusion'], 'litigation',
    'Pretrial motion requesting the judge to exclude prejudicial, irrelevant, or inadmissible evidence (e.g., FRE 403/404/408/802) before the jury hears it.',
    ''),

  // Contracts, Commercial & Corporate
  g('gloss-consideration', 'Consideration', ['consideration', 'bargained-for exchange'], 'contracts',
    'Bargained-for legal value (a promise, performance, or forbearance) exchanged by each party; required to form an enforceable bilateral or unilateral contract (distinguished from gratuitous gifts or past consideration).',
    ''),
  g('gloss-material-breach', 'Material Breach', ['material breach', 'substantial performance', 'discharge'], 'contracts',
    'A breach going to the root of the contract that deprives the non-breaching party of the substantial benefit it reasonably expected; excuses the non-breaching party’s remaining performance and permits termination (versus a minor/partial breach, which yields only damages).',
    'Check contractual notice-and-cure clauses (e.g., 30 days written notice) before terminating!'),
  g('gloss-indemnification', 'Indemnification', ['indemnity', 'hold harmless', 'duty to defend'], 'contracts',
    'Contractual promise by one party to defend, reimburse, and hold another party harmless from specified losses or third-party legal claims. Duty to defend is broader than duty to indemnify.',
    'Watch whether indemnification sits outside the Agreement’s Liability Cap!'),
  g('gloss-consequential-damages', 'Consequential (Special) Damages', ['consequential damages', 'lost profits', 'Hadley v Baxendale'], 'contracts',
    'Indirect downstream losses (such as lost profits from third-party contracts or reputational harm) recoverable only if reasonably foreseeable to both parties at contract formation and not waived by a limitation-of-liability clause.',
    ''),
  g('gloss-liquidated-damages', 'Liquidated Damages vs. Unenforceable Penalty', ['liquidated damages', 'penalty clause'], 'contracts',
    'Contractually pre-agreed damages amount enforceable ONLY when actual damages are difficult to calculate at signing AND the fixed sum is a reasonable forecast of anticipated loss rather than a punitive penalty.',
    ''),
  g('gloss-parol-evidence', 'Parol Evidence Rule', ['parol evidence', 'integration clause', 'merger clause'], 'contracts',
    'Prevents introducing prior or contemporaneous oral/written statements to contradict or add to a fully integrated final written contract (typically signaled by an Entire Agreement / Merger clause), with exceptions for fraud, duress, ambiguity, or subsequent modifications.',
    ''),
  g('gloss-statute-of-frauds', 'Statute of Frauds', ['statute of frauds', 'writing requirement'], 'contracts',
    'Requires specific categories of agreements (real estate transfers, contracts incapable of performance within 1 year, suretyship/guarantees, and UCC sales of goods >= $500) to be evidenced by a signed writing to be enforceable.',
    ''),
  g('gloss-force-majeure', 'Force Majeure', ['force majeure', 'impossibility', 'impracticability'], 'contracts',
    'Contractual clause allocating risk when extraordinary, unforeseeable events outside a party’s reasonable control (natural disasters, war, government shutdowns) prevent performance. Courts construe force majeure clauses narrowly.',
    ''),
  g('gloss-cognovit', 'Confession of Judgment (Cognovit Clause)', ['confession of judgment', 'cognovit note'], 'contracts',
    'Extreme debtor-hostile clause authorizing a creditor to enter an immediate court judgment against a borrower/guarantor without prior notice or hearing. Banned in consumer transactions by FTC rule and restricted/prohibited in many states.',
    'High-severity Tier 2 contract trap — always flag for immediate counsel review.'),
  g('gloss-fiduciary-duty', 'Fiduciary Duty (Care & Loyalty)', ['fiduciary duty', 'duty of care', 'duty of loyalty', 'business judgment rule'], 'doctrine',
    'Highest legal standard of trust owed by corporate officers, directors, managing LLC members, trustees, and agents: Duty of Care (informed decisions, protected by the Business Judgment Rule) and Duty of Loyalty (no self-dealing or usurping corporate opportunities).',
    ''),
  g('gloss-piercing-veil', 'Piercing the Corporate Veil', ['veil piercing', 'alter ego', 'limited liability'], 'doctrine',
    'Equitable doctrine holding LLC members or corporate shareholders personally liable when the entity is an "alter ego" (commingled funds, failure to observe formalities, severe undercapitalization) used to perpetrate fraud or injustice.',
    ''),

  // Torts, Employment, IP & Constitutional
  g('gloss-comparative-fault', 'Comparative vs. Contributory Negligence', ['comparative fault', 'contributory negligence', '50% bar', '51% bar'], 'doctrine',
    'State tort rules governing plaintiff’s own fault: Pure Comparative (reduces recovery by plaintiff % even at 99% fault, e.g., CA/NY/WA), Modified 50% Bar (barred at >=50%, e.g., CO/GA/UT), Modified 51% Bar (barred at >=51%, e.g., TX/FL/IL/PA), or Pure Contributory (ANY plaintiff fault bars recovery, e.g., VA/NC/MD/AL/DC).',
    'Always verify state rule via lookup_state_law and damages_and_interest_calculator.'),
  g('gloss-abc-test', 'ABC Worker Classification Test', ['ABC test', 'Dynamex', 'AB 5', 'independent contractor'], 'doctrine',
    'Strict worker-classification test (California, Massachusetts, New Jersey, etc.) presuming a worker is an EMPLOYEE unless the hiring entity proves ALL three prongs: (A) free from control, (B) work outside the usual course of business, and (C) independently established trade/business.',
    'Contrast with federal FLSA Economic Realities totality-of-circumstances test.'),
  g('gloss-one-party-consent', 'One-Party vs. All-Party Recording Consent', ['recording consent', 'wiretap', 'two-party consent', 'eavesdropping'], 'evidence',
    'Federal Wiretap Act (18 U.S.C. § 2511) allows recording a conversation if ONE party consents, but ~11–13 states (including CA, FL, IL, MA, MD, PA, WA) require ALL-PARTY consent for confidential communications — secret recordings can be a crime and inadmissible!',
    'Always verify state recording law via lookup_state_law before advising on recorded calls.'),
  g('gloss-at-will', 'At-Will Employment', ['at-will', 'wrongful termination'], 'doctrine',
    'Default U.S. employment rule (except Montana post-probation) allowing employer or employee to terminate employment at any time for any lawful reason — EXCEPT illegal discrimination/retaliation (Title VII/ADA/ADEA/FMLA), public-policy violations, or express/implied contract promises.',
    ''),
  g('gloss-work-made-for-hire', 'Work Made for Hire (17 U.S.C. § 101)', ['work made for hire', 'copyright ownership'], 'doctrine',
    'Copyright vests initially in the employer ONLY for (1) works created by employees within the scope of employment, OR (2) specially ordered works by independent contractors falling within 9 narrow statutory categories WITH a signed written agreement. Always include a backup "hereby assigns" clause!',
    ''),
  g('gloss-fair-use', 'Copyright Fair Use (17 U.S.C. § 107)', ['fair use', 'transformative use'], 'doctrine',
    'Fact-intensive affirmative defense permitting unlicensed use of copyrighted works for criticism, comment, news reporting, teaching, or scholarship, weighed across 4 statutory factors (purpose/transformativeness, nature, amount, market effect).',
    'Run fair_use_four_factor_matrix calculator for structured analysis.'),
  g('gloss-miranda', 'Miranda Warnings (Custodial Interrogation)', ['Miranda', 'custodial interrogation', 'right to remain silent'], 'doctrine',
    'Fifth Amendment prophylactic warnings required before law enforcement conducts custodial interrogation (suspect not free to leave + questioning reasonably likely to elicit incriminating response). Unwarned statements are generally suppressed from the prosecution’s case-in-chief.',
    ''),
  g('gloss-statute-of-limitations', 'Statute of Limitations (SOL) & Discovery Rule', ['SOL', 'statute of limitations', 'tolling', 'discovery rule'], 'procedure',
    'Statutory deadline to initiate a lawsuit after a claim accrues. Missing the SOL is typically an absolute bar; narrow exceptions include the discovery rule (claim accrues when injury discovered), minority/incapacity tolling, fraudulent concealment, or written tolling agreements.',
    'Run sol_tracker_calculator and verify exact state statute via lookup_state_law.')
];

const dataset = {
  source: 'DocketKit Public-Domain Legal Glossary & Indigo Book Citation Guide',
  attribution:
    'Adapted from public-domain U.S. Courts Glossary concepts and The Indigo Book (CC0 1.0 Public Domain) citation conventions.',
  dateGenerated: new Date().toISOString().slice(0, 10),
  count: ENTRIES.length,
  entries: ENTRIES
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
console.log(`Generated ${OUT_PATH}: ${dataset.count} glossary & citation rule entries.`);
