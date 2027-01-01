/**
 * Expanded Clean-Room MBE Question Bank — Civil Procedure, Constitutional Law, Contracts
 * 63 unambiguous, black-letter multiple-choice questions (21 per subject):
 *   - Civil Procedure:    CIV-08 through CIV-28
 *   - Constitutional Law: CON-08 through CON-28
 *   - Contracts:          K-08 through K-28
 */

import type { MbeQuestion } from './barExamMbe.dataset';

export const MBE_EXPANDED_CIVIL_CONST_CONTRACTS: MbeQuestion[] = [
  // ===================== CIVIL PROCEDURE (21: CIV-08..CIV-28) =====================
  {
    id: 'CIV-08',
    subject: 'Civil Procedure',
    topic: '28 U.S.C. § 1367(b) Supplemental Jurisdiction Restriction in Diversity Actions',
    factPattern:
      'A citizen of State A properly files a federal diversity action against a citizen of State B seeking $100,000 for injuries from a multi-car collision. The State B defendant impleads a third-party defendant who is a citizen of State A under FRCP 14 for contribution. Plaintiff then seeks to assert a $90,000 state-law negligence claim directly against the State A third-party defendant arising out of the same collision. Does the federal court have supplemental jurisdiction over Plaintiff’s claim against the third-party defendant?',
    choices: {
      A: 'No, because in a diversity-only action, 28 U.S.C. § 1367(b) bars supplemental jurisdiction over claims by plaintiffs against persons made parties under FRCP 14 when exercising jurisdiction would be inconsistent with § 1332’s complete-diversity requirement.',
      B: 'Yes, because the claim arises from the same common nucleus of operative fact under 28 U.S.C. § 1367(a).',
      C: 'Yes, because Plaintiff’s claim independently exceeds $75,000.',
      D: 'No, because a plaintiff may never assert any claim against a third-party defendant in federal court.'
    },
    correctAnswer: 'A',
    ruleBasis: '28 U.S.C. § 1367(b) & Owen Equipment & Erection Co. v. Kroger (1978) bar diversity plaintiffs from asserting non-diverse claims against Rule 14 third-party defendants.'
  },
  {
    id: 'CIV-09',
    subject: 'Civil Procedure',
    topic: 'Erie Doctrine & Hanna v. Plumer — Valid FRCP vs. State Procedural Law',
    factPattern:
      'In a federal diversity action brought in State X, Plaintiff serves process on Defendant by leaving copies of the summons and complaint at Defendant’s dwelling with Defendant’s adult roommate, as expressly permitted by FRCP 4(e)(2)(B). State X law requires in-hand personal service on the defendant and does not permit substitute service at a dwelling. Defendant moves to dismiss for insufficient service of process. How should the federal court rule?',
    choices: {
      A: 'Grant the motion, because under Erie state service rules are outcome-determinative and must be applied in diversity cases.',
      B: 'Deny the motion, because FRCP 4(e)(2)(B) directly collides with the state rule, is arguably procedural under the Rules Enabling Act (28 U.S.C. § 2072), and therefore controls under Hanna v. Plumer.',
      C: 'Grant the motion, because federal courts sitting in diversity must always follow state rules regarding commencement and service.',
      D: 'Deny the motion only if Plaintiff demonstrates that applying State X law would encourage forum shopping.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Hanna v. Plumer (1965): a valid Federal Rule of Civil Procedure that directly covers the issue governs over a conflicting state rule in diversity cases.'
  },
  {
    id: 'CIV-10',
    subject: 'Civil Procedure',
    topic: '28 U.S.C. § 1331 Well-Pleaded Complaint Rule (Mottley)',
    factPattern:
      'A citizen of State A sues a railroad company incorporated and headquartered in State A in federal district court for state-law breach of contract after the railroad refuses to honor a lifetime free-pass agreement. In her complaint, the plaintiff anticipates and pleads that the railroad’s refusal is based on a newly enacted federal statute prohibiting free passes, and she argues that the federal statute violates the Fifth Amendment. Does the federal district court have federal-question jurisdiction under 28 U.S.C. § 1331?',
    choices: {
      A: 'Yes, because the case cannot be resolved without interpreting the federal statute and the Fifth Amendment.',
      B: 'Yes, because the federal constitutional issue is explicitly pleaded on the face of the plaintiff’s complaint.',
      C: 'No, because under the well-pleaded complaint rule, a federal question must appear as part of the plaintiff’s own properly pleaded cause of action, not an anticipated federal defense or reply to that defense.',
      D: 'No, unless the defendant agrees in its answer to litigate the federal constitutional defense.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Louisville & Nashville R.R. Co. v. Mottley (1908): § 1331 federal-question jurisdiction cannot rest on an anticipated federal defense.'
  },
  {
    id: 'CIV-11',
    subject: 'Civil Procedure',
    topic: 'Personal Jurisdiction — General vs. Specific Jurisdiction (Daimler & Bristol-Myers)',
    factPattern:
      'Omega Corp. is incorporated in Delaware and has its principal place of business in New York. Omega sells a prescription drug nationwide, including substantial sales in California, though it does not manufacture or design the drug there. A group of non-California residents who bought, ingested, and suffered injuries from the drug entirely outside California join California residents in suing Omega in California state court. Omega challenges personal jurisdiction over the non-residents’ claims. How should the court rule?',
    choices: {
      A: 'Deny the challenge, because Omega’s continuous and systematic sales in California establish general jurisdiction.',
      B: 'Deny the challenge, because the California residents’ identical claims establish pendent specific jurisdiction over the non-residents’ claims.',
      C: 'Grant the challenge only if Omega proves that litigating in California would be constitutionally inconvenient.',
      D: 'Grant the challenge, because Omega is not "at home" in California for general jurisdiction (Daimler), and there is no affiliation between California and the non-residents’ underlying claims for specific jurisdiction (Bristol-Myers Squibb).'
    },
    correctAnswer: 'D',
    ruleBasis: 'Daimler AG v. Bauman (2014) (corporation generally "at home" only in state of incorporation and principal place of business) & Bristol-Myers Squibb Co. v. Superior Court (2017).'
  },
  {
    id: 'CIV-12',
    subject: 'Civil Procedure',
    topic: 'Venue Transfer — 28 U.S.C. § 1404(a) vs. § 1406(a) Choice of Law',
    factPattern:
      'A citizen of State A sues a citizen of State B in federal district court in State A on a state-law tort claim arising from an accident in State A. Venue and personal jurisdiction are proper in State A. For the convenience of witnesses, the State A federal court grants Defendant’s motion to transfer the case to the federal district court in State B under 28 U.S.C. § 1404(a). Which state’s choice-of-law rules must the transferee court in State B apply?',
    choices: {
      A: 'State A’s choice-of-law rules, because in a § 1404(a) transfer from a proper venue (absent a valid forum-selection clause), the transferee court applies the transferor court’s law.',
      B: 'State B’s choice-of-law rules, because a federal court sitting in diversity always applies the law of the state in which it sits.',
      C: 'Federal common-law choice-of-law rules, because § 1404(a) is a federal statute.',
      D: 'State B’s choice-of-law rules, because Defendant requested the transfer.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Van Dusen v. Barrack (1964) & Ferens v. John Deere Co. (1990): a § 1404(a) transfer carries the transferor court’s choice-of-law rules, unlike a § 1406(a) transfer from an improper venue.'
  },
  {
    id: 'CIV-13',
    subject: 'Civil Procedure',
    topic: 'FRCP 11(c)(2) Mandatory 21-Day Safe Harbor',
    factPattern:
      'Plaintiff’s attorney files a complaint containing a factual allegation that has no evidentiary support. Defendant’s attorney immediately files a motion for Rule 11 sanctions with the federal district court and serves a copy on Plaintiff’s attorney the same day. Ten days later, Plaintiff’s attorney refuses to withdraw the allegation. May the district court grant Defendant’s Rule 11 motion?',
    choices: {
      A: 'Yes, because Plaintiff’s attorney affirmatively refused to withdraw the unsupported allegation.',
      B: 'No, because under FRCP 11(c)(2), a party-initiated sanctions motion must be served on the opposing party and may not be filed with the court until 21 days after service to allow withdrawal or correction.',
      C: 'Yes, because Rule 11 sanctions are mandatory once a frivolous filing is brought to the court’s attention.',
      D: 'No, because Rule 11 applies only to legal arguments and never to factual contentions.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRCP 11(c)(2) establishes a mandatory 21-day safe-harbor period before a party’s Rule 11 motion may be filed or presented to the court.'
  },
  {
    id: 'CIV-14',
    subject: 'Civil Procedure',
    topic: 'FRCP 13(a) Compulsory vs. Permissive Counterclaims',
    factPattern:
      'Driver A sues Driver B in federal court for injuries arising out of an intersection collision. Driver B answers and defends on the merits without asserting any counterclaim, and judgment is entered for Driver A. One month later, Driver B files a separate lawsuit against Driver A for Driver B’s own vehicle damage from the exact same intersection collision. Driver A moves to dismiss Driver B’s suit. How should the court rule?',
    choices: {
      A: 'Deny the motion, because a defendant is never required to assert an affirmative claim in a lawsuit initiated by someone else.',
      B: 'Deny the motion, because Driver B’s claim is a permissive counterclaim under FRCP 13(b) that may be brought in a separate action.',
      C: 'Grant the motion, because Driver B’s claim arose out of the same transaction or occurrence as Driver A’s claim and was therefore a compulsory counterclaim under FRCP 13(a) that is waived if not asserted.',
      D: 'Grant the motion only if Driver B’s damages are less than $75,000.'
    },
    correctAnswer: 'C',
    ruleBasis: 'FRCP 13(a): a claim against an opposing party arising out of the same transaction or occurrence is a compulsory counterclaim and is barred in a subsequent suit if omitted.'
  },
  {
    id: 'CIV-15',
    subject: 'Civil Procedure',
    topic: 'FRCP 14(a) Impleader — Derivative Liability Requirement',
    factPattern:
      'A pedestrian injured by a falling brick sues Contractor in federal court for negligence. Contractor denies negligence and files a third-party complaint under FRCP 14(a) seeking to implead Subcontractor, alleging solely that Subcontractor—not Contractor—dropped the brick and is therefore directly liable to the pedestrian, without alleging any right of indemnity or contribution. Subcontractor moves to strike the third-party complaint. How should the court rule?',
    choices: {
      A: 'Deny the motion, because judicial economy favors resolving who dropped the brick in a single action.',
      B: 'Deny the motion, because FRCP 14(a) allows a defendant to bring in any nonparty who may be liable to the plaintiff.',
      C: 'Grant the motion only if Subcontractor is a citizen of the same state as the pedestrian.',
      D: 'Grant the motion, because FRCP 14(a) permits impleader only of a nonparty who is or may be derivatively liable to the defending party (e.g., for indemnity or contribution) for all or part of the claim against it.'
    },
    correctAnswer: 'D',
    ruleBasis: 'FRCP 14(a)(1): a defending party may implead a nonparty only if the nonparty is or may be liable to the defending party for all or part of the plaintiff’s claim against it.'
  },
  {
    id: 'CIV-16',
    subject: 'Civil Procedure',
    topic: 'FRCP 19 Required Joinder & Indispensable Parties',
    factPattern:
      'Plaintiff sues Defendant in federal diversity court seeking to cancel a joint mineral lease co-owned equally by Defendant and Nonparty, whose joinder would destroy complete diversity. The court determines that Nonparty’s property interest would be practically impaired if the lease were canceled in Nonparty’s absence, that no protective relief could avoid the prejudice, and that Plaintiff has an adequate remedy in state court where all parties can be joined. What must the federal court do under FRCP 19?',
    choices: {
      A: 'Dismiss the action under FRCP 19(b), because Nonparty is a required party whose joinder is infeasible and, in equity and good conscience, the action should not proceed without Nonparty.',
      B: 'Proceed without Nonparty because Plaintiff’s choice of a federal forum is paramount.',
      C: 'Stay the federal action indefinitely until Nonparty voluntarily intervenes.',
      D: 'Join Nonparty anyway using supplemental jurisdiction under § 1367.'
    },
    correctAnswer: 'A',
    ruleBasis: 'FRCP 19(a)–(b): when a required party cannot feasibly be joined (e.g., destroys diversity), the court weighs the Rule 19(b) factors and must dismiss if the party is indispensable.'
  },
  {
    id: 'CIV-17',
    subject: 'Civil Procedure',
    topic: 'FRCP 23(b)(3) Class Actions — Notice and Opt-Out Rights',
    factPattern:
      'A federal district court certifies a consumer damages class action under FRCP 23(b)(3) after finding numerosity, commonality, typicality, adequacy, predominance, and superiority. To save costs, class counsel asks the court to dispense with individual notice to identifiable class members and to prohibit class members from opting out so that all claims are resolved globally. How must the court rule?',
    choices: {
      A: 'Grant both requests, because class certification under Rule 23(b)(3) is discretionary.',
      B: 'Deny both requests, because for a Rule 23(b)(3) damages class, the court must direct the best notice practicable (including individual notice to all members identifiable through reasonable effort) and must afford class members the right to opt out.',
      C: 'Grant the request to prohibit opt-outs, but require individual notice.',
      D: 'Dispense with individual notice, because publication notice is always constitutionally sufficient in Rule 23(b)(3) classes.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRCP 23(c)(2)(B) & Eisen v. Carlisle & Jacquelin (1974): Rule 23(b)(3) classes require individual notice to reasonably identifiable members and mandatory opt-out rights.'
  },
  {
    id: 'CIV-18',
    subject: 'Civil Procedure',
    topic: 'FRCP 26(b)(3) Work-Product Doctrine — Ordinary vs. Opinion Work Product',
    factPattern:
      'In anticipation of litigation after a warehouse fire, Defendant’s attorney interviews an eyewitness and writes a memorandum containing both (1) a verbatim transcript of the witness’s factual statements and (2) the attorney’s mental impressions and evaluation of the witness’s credibility. The eyewitness later dies before Plaintiff can depose him. Plaintiff shows substantial need and inability to obtain the substantial equivalent elsewhere, and moves to compel production of the entire memorandum. How should the court rule?',
    choices: {
      A: 'Order production of the entire unredacted memorandum because the witness’s death overrides all work-product protection.',
      B: 'Deny production of the entire memorandum because anything written by an attorney is absolutely privileged under the work-product doctrine.',
      C: 'Order production of the factual portions upon the showing of substantial need and undue hardship, but redact and protect the attorney’s mental impressions and legal evaluations (opinion work product).',
      D: 'Order production of the entire memorandum because work-product protection expires once a lawsuit is filed.'
    },
    correctAnswer: 'C',
    ruleBasis: 'FRCP 26(b)(3)(A)–(B) & Hickman v. Taylor (1947): ordinary work product is discoverable on substantial need and undue hardship, but opinion work product must be protected.'
  },
  {
    id: 'CIV-19',
    subject: 'Civil Procedure',
    topic: 'FRCP 37(e) Spoliation of Electronically Stored Information (ESI)',
    factPattern:
      'After receiving a litigation hold notice, Defendant negligently fails to disable an automatic 30-day email deletion setting, resulting in the permanent loss of relevant emails that cannot be restored or replaced. The court finds that Defendant acted negligently and prejudiced Plaintiff, but did NOT act with the intent to deprive Plaintiff of the information’s use in the litigation. Plaintiff moves for an adverse-inference jury instruction that the lost emails were unfavorable to Defendant. May the court grant that instruction under FRCP 37(e)?',
    choices: {
      A: 'Yes, because any negligent spoliation of ESI after a duty to preserve attaches warrants an adverse-inference instruction.',
      B: 'Yes, because the lost emails caused prejudice to Plaintiff.',
      C: 'No, because Rule 37(e) prohibits any curative measures whatsoever for negligent loss of ESI.',
      D: 'No, because under FRCP 37(e)(2), severe sanctions such as an adverse-inference instruction or dismissal may be imposed ONLY upon a finding that the party acted with the intent to deprive another party of the information’s use in the litigation.'
    },
    correctAnswer: 'D',
    ruleBasis: 'FRCP 37(e)(1)–(2): negligent ESI loss causing prejudice permits measures no greater than necessary to cure prejudice; adverse-inference instructions require intent to deprive.'
  },
  {
    id: 'CIV-20',
    subject: 'Civil Procedure',
    topic: 'FRCP 41(a)(1)(B) Voluntary Dismissal Two-Dismissal Rule',
    factPattern:
      'Plaintiff sues Defendant for breach of contract in State X court and voluntarily dismisses the action by notice before Defendant answers. Plaintiff then files the same breach-of-contract claim in federal district court and again files a unilateral notice of voluntary dismissal under FRCP 41(a)(1)(A)(i) before Defendant serves an answer or summary-judgment motion. When Plaintiff files the same claim a third time in federal court, Defendant moves to dismiss based on claim preclusion. How should the court rule?',
    choices: {
      A: 'Grant the motion, because under FRCP 41(a)(1)(B)’s two-dismissal rule, if the plaintiff previously dismissed any federal- or state-court action based on or including the same claim, a second unilateral notice of dismissal operates as an adjudication on the merits.',
      B: 'Deny the motion, because the first dismissal occurred in state court rather than federal court.',
      C: 'Deny the motion, because unilateral voluntary dismissals before an answer are always without prejudice.',
      D: 'Grant the motion only if the court expressly marked the second dismissal "with prejudice."'
    },
    correctAnswer: 'A',
    ruleBasis: 'FRCP 41(a)(1)(B): a second unilateral notice of voluntary dismissal of the same claim (even if the first was in state court) operates as an adjudication on the merits.'
  },
  {
    id: 'CIV-21',
    subject: 'Civil Procedure',
    topic: 'FRCP 56 Summary Judgment Burden (Celotex)',
    factPattern:
      'Plaintiff sues Manufacturer in federal court alleging that Manufacturer’s product caused Plaintiff’s illness. After ample discovery, Manufacturer moves for summary judgment under FRCP 56. Manufacturer submits no affidavits disproving causation, but instead points to the discovery record showing that Plaintiff has produced zero evidence that Plaintiff was ever exposed to Manufacturer’s product. Plaintiff argues that Manufacturer failed to carry its initial summary-judgment burden by not submitting affirmative negating affidavits. How should the court rule?',
    choices: {
      A: 'Deny summary judgment, because the movant must always produce affirmative affidavits negating an essential element of the opponent’s claim.',
      B: 'Grant summary judgment (absent a showing of a genuine dispute by Plaintiff), because under Celotex a moving party who does not bear the burden of persuasion at trial satisfies its initial burden by pointing out an absence of evidence to support an essential element of the nonmovant’s case.',
      C: 'Deny summary judgment, because causation is always a jury question that cannot be resolved under Rule 56.',
      D: 'Grant summary judgment only if Manufacturer also moves for a directed verdict.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Celotex Corp. v. Catrett (1986) & FRCP 56(c)(1)(B): a movant without the trial burden may discharge its initial burden by showing the nonmovant cannot produce admissible evidence on an essential element.'
  },
  {
    id: 'CIV-22',
    subject: 'Civil Procedure',
    topic: 'FRCP 59(b) & 6(b)(2) Strict 28-Day Deadline for New Trial Motions',
    factPattern:
      'Following an adverse jury verdict in federal district court, judgment is entered on June 1. On June 25, Defendant files a motion asking the district judge to extend the deadline to file a Rule 59 motion for a new trial by 14 days due to lead counsel’s medical emergency. On July 5 (34 days after entry of judgment), Defendant files the Rule 59 motion. May the district court extend the deadline and grant the Rule 59 motion?',
    choices: {
      A: 'Yes, because Defendant requested the extension before the original 28-day period expired and showed good cause.',
      B: 'Yes, because federal district judges have inherent authority to extend all post-trial deadlines for excusable neglect.',
      C: 'No, because under FRCP 59(b) a motion for a new trial must be filed no later than 28 days after entry of judgment, and FRCP 6(b)(2) expressly prohibits a court from extending the time to act under Rule 59(b).',
      D: 'No, because a motion for a new trial must be filed within 14 days of judgment.'
    },
    correctAnswer: 'C',
    ruleBasis: 'FRCP 59(b) (28-day limit) & FRCP 6(b)(2) (court must not extend the time to act under Rules 50(b), 50(d), 52(b), 59(b), 59(d), 59(e), and 60(b)).'
  },
  {
    id: 'CIV-23',
    subject: 'Civil Procedure',
    topic: 'FRCP 60(b) Relief from Judgment — One-Year Outer Limit',
    factPattern:
      'Fifteen months after a final judgment is entered against Defendant in federal district court, Defendant discovers critical new evidence that could not have been discovered in time to move for a new trial under Rule 59(b). Defendant immediately moves for relief from the judgment under FRCP 60(b)(2) based on newly discovered evidence. How must the court rule?',
    choices: {
      A: 'Grant the motion if the newly discovered evidence would probably change the outcome of the trial.',
      B: 'Grant the motion under Rule 60(b)(6)’s catch-all clause to avoid manifest injustice.',
      C: 'Deny the motion because newly discovered evidence is never a ground for relief under Rule 60(b).',
      D: 'Deny the motion as untimely, because motions under FRCP 60(b)(1), (2), or (3) must be made no more than one year after the entry of the judgment, and Rule 60(b)(6) cannot be used to circumvent that one-year bar.'
    },
    correctAnswer: 'D',
    ruleBasis: 'FRCP 60(c)(1): motions under Rule 60(b)(1)–(3) (mistake, newly discovered evidence, fraud) are subject to a strict, non-extendable one-year outer limit.'
  },
  {
    id: 'CIV-24',
    subject: 'Civil Procedure',
    topic: 'FRCP 65(b) Temporary Restraining Order (TRO) Duration vs. Preliminary Injunction',
    factPattern:
      'To stop an imminent demolition of a historic building, Plaintiff obtains an ex parte Temporary Restraining Order (TRO) under FRCP 65(b) after certifying in writing the immediate irreparable injury and efforts to notify Defendant. The district judge enters an order stating that the ex parte TRO "shall remain in effect for 45 days pending a preliminary injunction hearing," without Defendant’s consent. Is the 45-day duration valid under FRCP 65(b)?',
    choices: {
      A: 'No, because under FRCP 65(b)(2) an ex parte TRO expires at the time set by the court—not to exceed 14 days—unless before that time the court, for good cause, extends it for a like period (up to 14 more days) or the adverse party consents.',
      B: 'Yes, because a district court may set any TRO duration necessary to preserve the status quo.',
      C: 'No, because an ex parte TRO may never last longer than 7 days.',
      D: 'Yes, because the TRO automatically converts into a valid preliminary injunction without notice or an adversarial hearing.'
    },
    correctAnswer: 'A',
    ruleBasis: 'FRCP 65(b)(2): an ex parte TRO may not exceed 14 days (extendable once for a like period for good cause, absent adverse-party consent); preliminary injunctions require notice under Rule 65(a).'
  },
  {
    id: 'CIV-25',
    subject: 'Civil Procedure',
    topic: 'Claim Preclusion (Res Judicata) — Transaction Test & Splitting a Claim',
    factPattern:
      'Homeowner sues Builder in federal court for breach of contract seeking damages for a leaking roof installed under a single home-renovation contract. After a bench trial, the court enters a final judgment on the merits awarding Homeowner $25,000. Six months later, Homeowner files a second lawsuit against Builder seeking $30,000 for defective kitchen cabinetry installed under the same renovation contract, which Homeowner knew about during the first suit. Builder moves to dismiss based on claim preclusion. How should the court rule?',
    choices: {
      A: 'Deny the motion, because the kitchen cabinetry defects were never actually litigated in the first action.',
      B: 'Grant the motion, because under federal claim preclusion (res judicata), a valid final judgment on the merits bars the same parties from relitigating any claim arising out of the same transaction or series of connected transactions that was or could have been raised.',
      C: 'Deny the motion, because each defective item in a renovation gives rise to an independent cause of action.',
      D: 'Grant the motion only if the first judgment was in favor of Builder rather than Homeowner.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Judgments § 24: claim preclusion bars all rights to remedies against the same party arising from the same transaction or occurrence, whether or not actually litigated.'
  },
  {
    id: 'CIV-26',
    subject: 'Civil Procedure',
    topic: 'Issue Preclusion (Collateral Estoppel) — Essential to the Judgment',
    factPattern:
      'In Suit 1, Pedestrian sues Driver for negligence. The jury returns a special verdict finding that (1) Driver was negligent, AND (2) Pedestrian was contributorily negligent, which under applicable state law completely bars recovery; judgment is therefore entered for Driver. In Suit 2, Driver sues Pedestrian for Driver’s own car damage from the same crash, and Pedestrian asserts issue preclusion to establish that Driver was negligent. Should the court give preclusive effect to the Suit 1 finding of Driver’s negligence?',
    choices: {
      A: 'Yes, because Driver’s negligence was actually litigated and explicitly decided by the jury in Suit 1.',
      B: 'Yes, because both suits involve the exact same parties (mutuality).',
      C: 'No, because Driver won Suit 1 on contributory negligence, so the finding that Driver was negligent was NOT essential to the judgment and Driver had no incentive or ability to appeal it.',
      D: 'No, because issue preclusion never applies to jury verdicts.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Restatement (Second) of Judgments § 27: issue preclusion requires that the determination be essential to the prior judgment; findings adverse to the prevailing party are not preclusive.'
  },
  {
    id: 'CIV-27',
    subject: 'Civil Procedure',
    topic: '28 U.S.C. § 1291 Final Judgment Rule vs. § 1292(a)(1) Interlocutory Appeals',
    factPattern:
      'In an ongoing federal trade-secret lawsuit, the district court enters two orders on the same day: (1) an order denying Defendant’s FRCP 12(b)(6) motion to dismiss, and (2) an order granting Plaintiff’s motion for a preliminary injunction barring Defendant from selling a competing product during the litigation. Defendant immediately files a notice of appeal to the U.S. Court of Appeals seeking review of both orders. Over which order, if any, does the appellate court have jurisdiction?',
    choices: {
      A: 'Neither order, because no final judgment has been entered under 28 U.S.C. § 1291.',
      B: 'Both orders, because any order affecting substantial rights is immediately appealable.',
      C: 'Only the denial of the 12(b)(6) motion, under the collateral order doctrine.',
      D: 'Only the preliminary injunction order, which is immediately appealable as of right under 28 U.S.C. § 1292(a)(1), whereas the denial of a 12(b)(6) motion is a non-final interlocutory order.'
    },
    correctAnswer: 'D',
    ruleBasis: '28 U.S.C. § 1292(a)(1) grants immediate interlocutory appellate jurisdiction over orders granting, continuing, modifying, refusing, or dissolving injunctions; denials of 12(b)(6) motions are not final under § 1291.'
  },
  {
    id: 'CIV-28',
    subject: 'Civil Procedure',
    topic: 'Seventh Amendment Right to Jury Trial — Mixed Legal & Equitable Claims',
    factPattern:
      'Plaintiff sues Defendant in federal court for trademark infringement, seeking BOTH compensatory money damages (a legal remedy) and a permanent injunction (an equitable remedy). Both remedies turn on the common factual issue of whether Defendant’s mark creates a likelihood of confusion. Plaintiff timely demands a jury trial under FRCP 38. How must the district court sequence the trial?',
    choices: {
      A: 'Submit the legal damages claim (and the common factual issue of likelihood of confusion) to the jury first, so the jury’s factual determination binds the court on the equitable claim and preserves the Seventh Amendment right to a jury trial.',
      B: 'Try the equitable injunction claim to the bench first, and apply the judge’s factual findings to the legal damages claim.',
      C: 'Deny a jury trial altogether because the equitable injunction is the primary relief sought.',
      D: 'Submit both the damages claim and the decision whether to issue an injunction exclusively to the jury.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Beacon Theatres, Inc. v. Westover (1959) & Dairy Queen, Inc. v. Wood (1962): when legal and equitable claims share common factual issues, the legal claim must be tried to the jury first.'
  },

  // ===================== CONSTITUTIONAL LAW (21: CON-08..CON-28) =====================
  {
    id: 'CON-08',
    subject: 'Constitutional Law',
    topic: 'Article III Justiciability — Ripeness',
    factPattern:
      'A state legislature enacts a statute authorizing a state agency to draft future regulations governing drone deliveries, with no penalties taking effect until regulations are promulgated. Before the agency has proposed any draft regulations or threatened any enforcement, a drone company files a federal lawsuit seeking a declaratory judgment that any future restriction on night flights would violate the Constitution. How should the federal court rule?',
    choices: {
      A: 'Hear the merits because the company has a concrete economic interest in future regulations.',
      B: 'Dismiss the action as moot because the statute has already been enacted.',
      C: 'Issue an advisory opinion setting constitutional boundaries for the agency’s rulemaking.',
      D: 'Dismiss the action as unripe, because the challenge depends on contingent future events that may never occur, making the dispute unfit for judicial resolution and causing no immediate hardship from withholding review.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Abbott Laboratories v. Gardner (1967): ripeness evaluates (1) fitness of the issues for judicial decision and (2) hardship to the parties of withholding court consideration.'
  },
  {
    id: 'CON-09',
    subject: 'Constitutional Law',
    topic: 'Article III Mootness — Capable of Repetition Yet Evading Review',
    factPattern:
      'A state election statute requires independent candidates to submit 10,000 signatures 90 days before a municipal election. A candidate who plans to run again in future elections files a federal suit challenging the requirement, but the election takes place and concludes before the appellate court can hear the case. The state moves to dismiss the appeal as moot. How should the appellate court rule?',
    choices: {
      A: 'Deny the motion to dismiss, because the challenge falls within the "capable of repetition, yet evading review" exception to mootness: the election cycle is too short to be fully litigated before expiration, and there is a reasonable expectation the same candidate will face the same requirement again.',
      B: 'Dismiss as moot, because the election is over and no court can retroactively change the outcome.',
      C: 'Dismiss as moot unless the candidate filed a certified class action.',
      D: 'Deny the motion solely because constitutional claims can never become moot.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Moore v. Ogilvie (1969) & Weinstein v. Bradford (1975): capable-of-repetition-yet-evading-review exception prevents mootness when the duration is inherently too short and the same plaintiff reasonably expects recurrence.'
  },
  {
    id: 'CON-10',
    subject: 'Constitutional Law',
    topic: 'Political Question Doctrine — Textual Commitment to Another Branch',
    factPattern:
      'After the House of Representatives impeaches a federal district judge, the Senate delegates the taking of witness testimony to a 12-senator committee, which reports a full transcript to the entire Senate before the full Senate votes by more than two-thirds to convict and remove the judge. The removed judge sues in federal court arguing that using a committee violated Article I, § 3’s command that the Senate "try" all impeachments. How should the federal court rule?',
    choices: {
      A: 'Hold the removal unconstitutional because the full Senate must hear live testimony.',
      B: 'Dismiss the suit as a nonjusticiable political question, because Article I, § 3 textually commits the "sole Power to try all Impeachments" to the Senate and lacks judicially manageable standards for reviewing Senate trial procedures.',
      C: 'Review the Senate’s procedure under rational basis scrutiny.',
      D: 'Remand the impeachment to the House of Representatives for a new vote.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Nixon v. United States (1993) & Baker v. Carr (1962): challenges to the Senate’s impeachment trial procedures present a nonjusticiable political question.'
  },
  {
    id: 'CON-11',
    subject: 'Constitutional Law',
    topic: 'Eleventh Amendment Sovereign Immunity & Ex parte Young',
    factPattern:
      'A private citizen sues a State’s Director of Environmental Quality in her official capacity in federal district court under 42 U.S.C. § 1983, seeking BOTH (1) a prospective injunction barring the Director from enforcing an allegedly unconstitutional state statute, and (2) $500,000 in retroactive compensatory damages to be paid out of the state treasury for past enforcement. The Director invokes the Eleventh Amendment. How should the court rule?',
    choices: {
      A: 'Dismiss both claims, because the Eleventh Amendment bars all federal suits against state officials.',
      B: 'Allow both claims, because naming an individual state official always avoids the Eleventh Amendment.',
      C: 'Allow the prospective injunctive claim under Ex parte Young, but dismiss the retroactive damages claim payable from the state treasury as barred by the Eleventh Amendment.',
      D: 'Allow the damages claim but dismiss the injunctive claim.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Ex parte Young (1908) & Edelman v. Jordan (1974): the Eleventh Amendment permits federal suits against state officers for prospective injunctive relief to stop ongoing federal-law violations, but bars retroactive monetary relief paid from the state treasury.'
  },
  {
    id: 'CON-12',
    subject: 'Constitutional Law',
    topic: 'Commerce Clause — Noneconomic Intrastate Activity (Lopez / Morrison)',
    factPattern:
      'Relying solely on its Commerce Clause power, Congress enacts a federal statute making it a felony to possess a hunting knife within 1,000 feet of any public library. The statute contains no jurisdictional element linking the knife to interstate commerce and regulates no commercial transaction. A defendant convicted under the statute challenges it as exceeding Congress’s Commerce Clause authority. How should the court rule?',
    choices: {
      A: 'Uphold the statute under the aggregation principle because library safety indirectly affects national economic productivity.',
      B: 'Uphold the statute under the Necessary and Proper Clause alone.',
      C: 'Strike down the statute only if the defendant proves the knife was manufactured in-state.',
      D: 'Strike down the statute as exceeding the Commerce Clause, because it does not regulate channels or instrumentalities of interstate commerce and regulates purely intrastate, noneconomic activity with no jurisdictional nexus to interstate commerce.'
    },
    correctAnswer: 'D',
    ruleBasis: 'United States v. Lopez (1995) & United States v. Morrison (2000): Congress may not aggregate purely intrastate, noneconomic criminal activity lacking a jurisdictional hook to interstate commerce.'
  },
  {
    id: 'CON-13',
    subject: 'Constitutional Law',
    topic: 'Spending Clause — Unconstitutional Coercion (NFIB v. Sebelius)',
    factPattern:
      'Congress enacts a new federal public-transit program and conditions each state’s continued receipt of 100% of its existing federal Medicaid funding—which accounts for over 15% of the average state’s entire budget—on the state’s agreement to participate in and fund the new transit program. Several states challenge the condition as exceeding Congress’s Spending Clause power. How should the court rule?',
    choices: {
      A: 'Strike down the condition as unconstitutionally coercive under the Spending Clause (NFIB v. Sebelius) and unrelated to the federal interest in Medicaid (South Dakota v. Dole), because threatening to strip a massive existing funding stream leaves states no real choice.',
      B: 'Uphold the condition, because states remain technically free to decline all federal Medicaid funding.',
      C: 'Uphold the condition, because Congress has unlimited discretion to attach any condition to federal funds.',
      D: 'Strike down the condition only if Congress failed to state the condition unambiguously.'
    },
    correctAnswer: 'A',
    ruleBasis: 'South Dakota v. Dole (1987) (germane & non-coercive) & NFIB v. Sebelius (2012) (threatening to strip massive existing funding is an unconstitutional "gun to the head").'
  },
  {
    id: 'CON-14',
    subject: 'Constitutional Law',
    topic: 'Supremacy Clause — Conflict Preemption (Impossibility & Obstacle)',
    factPattern:
      'A valid federal statute requires all commercial aircraft seats to be spaced at least 30 inches apart and expressly authorizes airlines to install seats at 30-inch spacing to maintain uniform national airfares. A state subsequently enacts a law imposing heavy fines on any airline operating flights into or out of the state with seat spacing under 34 inches. An airline challenges the state law under the Supremacy Clause. Is the state law preempted?',
    choices: {
      A: 'No, because the state law is stricter than the federal minimum and states may always set higher consumer-protection standards.',
      B: 'Yes, under conflict preemption, because the state law stands as an obstacle to the accomplishment of Congress’s expressly authorized uniform federal standard.',
      C: 'No, unless the federal statute contains an express preemption clause using the word "preempt."',
      D: 'No, because airfare uniformity is exclusively a state police-power concern.'
    },
    correctAnswer: 'B',
    ruleBasis: 'U.S. Const. art. VI, cl. 2; Geier v. American Honda Motor Co. (2000): state law is impliedly preempted when compliance with both is impossible or when state law stands as an obstacle to federal objectives.'
  },
  {
    id: 'CON-15',
    subject: 'Constitutional Law',
    topic: 'Executive Power — Youngstown Steel Zone 3 (Lowest Ebb)',
    factPattern:
      'During a prolonged nationwide rail strike, Congress expressly considers and rejects a bill authorizing the President to seize and operate private railroads, instead enacting a statute requiring mediation. Nevertheless, the President issues an Executive Order directing the Secretary of Transportation to seize and operate the railroads to prevent economic disruption. The railroads sue to enjoin the seizure. How should the Supreme Court rule under Justice Jackson’s Youngstown framework?',
    choices: {
      A: 'Uphold the seizure under the President’s Commander-in-Chief and domestic emergency powers.',
      B: 'Uphold the seizure because Congress’s silence implies acquiescence.',
      C: 'Invalidate the seizure, because the President is acting incompatible with the express or implied will of Congress (Youngstown Zone 3), where presidential power is at its lowest ebb and cannot be sustained absent exclusive constitutional authority.',
      D: 'Dismiss the challenge as a nonjusticiable political question.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Youngstown Sheet & Tube Co. v. Sawyer (1952) (Jackson, J., concurring): in Zone 3, the President may rely only on exclusive constitutional powers minus any constitutional powers of Congress over the matter.'
  },
  {
    id: 'CON-16',
    subject: 'Constitutional Law',
    topic: 'Foreign Affairs — Sole Executive Agreement vs. Prior Federal Statute & State Law',
    factPattern:
      'To settle a diplomatic dispute with a foreign nation, the President enters into a sole executive agreement (without Senate ratification or congressional approval) providing that commercial claims by U.S. nationals against that nation will be resolved exclusively before an international tribunal. The agreement directly conflicts with BOTH (1) a state statute permitting such suits in state court and (2) an earlier-enacted valid federal statute granting U.S. nationals a right to sue that nation in federal court. Which laws does the sole executive agreement override?',
    choices: {
      A: 'Both the state statute and the earlier federal statute.',
      B: 'Neither the state statute nor the earlier federal statute.',
      C: 'The earlier-enacted federal statute, but NOT the state statute.',
      D: 'The conflicting state statute, but NOT the earlier-enacted federal statute.'
    },
    correctAnswer: 'D',
    ruleBasis: 'United States v. Belmont (1937) & United States v. Pink (1942): a valid sole executive agreement preempts conflicting state law, but unlike a ratified self-executing treaty, it cannot override a conflicting federal statute.'
  },
  {
    id: 'CON-17',
    subject: 'Constitutional Law',
    topic: 'Procedural Due Process — Mathews v. Eldridge Balancing',
    factPattern:
      'A state agency terminates a recipient’s need-based subsistence welfare benefits—her sole means of buying food and shelter—based on an unverified computer mismatch, providing no pre-termination notice or opportunity to be heard, and offering only a post-termination hearing six months later. The recipient sues under the Fourteenth Amendment Due Process Clause. How should the court rule?',
    choices: {
      A: 'Hold that terminating subsistence welfare benefits without prior notice and a pre-termination evidentiary hearing violates Procedural Due Process under Goldberg v. Kelly and Mathews v. Eldridge.',
      B: 'Uphold the termination, because welfare benefits are a privilege rather than a protected property interest.',
      C: 'Uphold the termination because any post-termination hearing automatically satisfies due process.',
      D: 'Hold that due process requires a full jury trial before terminating any government benefit.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Goldberg v. Kelly (1970) & Mathews v. Eldridge (1976): statutory welfare entitlements are protected property; weighing private interest, risk of error, and government burden requires pre-termination notice and hearing for subsistence welfare.'
  },
  {
    id: 'CON-18',
    subject: 'Constitutional Law',
    topic: 'Substantive Due Process — Economic Regulation Rational Basis Review',
    factPattern:
      'A state legislature enacts a statute prohibiting anyone other than licensed optometrists or ophthalmologists from fitting or replacing eyeglass lenses into existing frames, even though opticians have safely performed that service for decades. An association of opticians challenges the law under the Fourteenth Amendment Substantive Due Process Clause as irrational economic protectionism. Which standard of review applies and who bears the burden?',
    choices: {
      A: 'Strict scrutiny, with the state bearing the burden to prove the law is narrowly tailored to a compelling interest.',
      B: 'Rational basis review, under which the challenger bears the heavy burden of proving the law is not rationally related to any conceivable legitimate governmental interest.',
      C: 'Intermediate scrutiny, with the state bearing the burden to prove a substantial relationship to an important interest.',
      D: 'Heightened economic scrutiny under Lochner v. New York.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Williamson v. Lee Optical of Oklahoma, Inc. (1955): non-fundamental economic regulations are upheld under Substantive Due Process if rationally related to any conceivable legitimate state interest.'
  },
  {
    id: 'CON-19',
    subject: 'Constitutional Law',
    topic: 'Equal Protection — State Alienage Classifications & Public-Function Exception',
    factPattern:
      'A state enacts a statute barring lawful permanent residents (noncitizens) from obtaining licenses to practice as private civil engineers, while simultaneously barring noncitizens from serving as state highway patrol officers. A lawful permanent resident challenges both restrictions under the Equal Protection Clause. How should a court evaluate them?',
    choices: {
      A: 'Apply rational basis review to both restrictions because alienage is not a suspect class.',
      B: 'Apply strict scrutiny to both restrictions and strike both down.',
      C: 'Apply strict scrutiny to the private civil-engineering ban (likely invalid), but apply rational basis review to the state highway patrol ban under the political/public-function exception (likely valid).',
      D: 'Apply intermediate scrutiny to both restrictions.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Graham v. Richardson (1971) (state alienage classifications trigger strict scrutiny) & Foley v. Connelie (1978) (rational basis applies to jobs intimately tied to democratic self-government, such as police officers).'
  },
  {
    id: 'CON-20',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Commercial Speech (Central Hudson Test)',
    factPattern:
      'A state enacts a complete ban on truthful, non-misleading billboard advertisements displaying the retail prices of lawful prescription eyeglasses, asserting an interest in maintaining "professional dignity" among optometrists. An optical retailer challenges the ban under the First Amendment. Under Central Hudson, how should the court rule?',
    choices: {
      A: 'Uphold the ban because commercial speech receives no First Amendment protection.',
      B: 'Uphold the ban under rational basis review because it regulates business conduct.',
      C: 'Strike down the ban only if the retailer proves it is content-based under strict scrutiny.',
      D: 'Strike down the ban, because truthful commercial speech about a lawful activity may be regulated only if the government proves a substantial interest, direct advancement of that interest, and a narrow fit no more extensive than necessary—none of which a paternalistic price-advertising ban satisfies.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Central Hudson Gas & Electric Corp. v. Public Service Comm’n (1980) & Virginia State Board of Pharmacy (1976): truthful commercial speech is protected under the four-part Central Hudson test.'
  },
  {
    id: 'CON-21',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Nonpublic Forum Regulation',
    factPattern:
      'A city transit authority sells advertising space inside its subway cars for commercial products and public-service announcements, but enforces a written policy prohibiting all political campaign advertisements on subway cars to avoid the appearance of municipal endorsement and passenger conflict. A city council candidate whose ad is rejected sues under the First Amendment. Assuming the subway car ad space is a nonpublic forum, how should the court rule?',
    choices: {
      A: 'Uphold the policy, because in a nonpublic forum the government may restrict speech by subject matter so long as the restriction is viewpoint-neutral and reasonable in light of the forum’s purpose.',
      B: 'Strike down the policy, because subject-matter bans in any government property must satisfy strict scrutiny.',
      C: 'Strike down the policy, because political speech can never be excluded from any government-owned space.',
      D: 'Uphold the policy even if the transit authority allows ads for incumbent politicians while banning challengers.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Lehman v. City of Shaker Heights (1974) & Perry Education Ass’n (1983): speech restrictions in a nonpublic forum are valid if viewpoint-neutral and reasonable.'
  },
  {
    id: 'CON-22',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Defamation of a Public Official (New York Times v. Sullivan)',
    factPattern:
      'A newspaper publishes a negligently researched article falsely accusing a city’s elected Chief of Police of accepting kickbacks from towing companies. The reporter honestly believed the anonymous source was reliable and had no serious doubts about the story’s truth, though a quick phone call would have exposed the error. The Police Chief sues for defamation. Can the Police Chief recover?',
    choices: {
      A: 'Yes, because the newspaper acted negligently and the accusation is defamatory per se.',
      B: 'No, because under New York Times v. Sullivan, a public official cannot recover for defamation relating to official conduct without proving by clear and convincing evidence that the statement was made with "actual malice" (knowledge of falsity or reckless disregard for the truth).',
      C: 'Yes, because falsity is established and public officials need only prove negligence to recover actual damages.',
      D: 'No, because newspapers enjoy absolute immunity from defamation suits by public officials.'
    },
    correctAnswer: 'B',
    ruleBasis: 'New York Times Co. v. Sullivan (1964) & St. Amant v. Thompson (1968): actual malice requires subjective knowledge of falsity or reckless disregard (entertaining serious doubts), not mere negligence.'
  },
  {
    id: 'CON-23',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Prior Restraints (Pentagon Papers)',
    factPattern:
      'A national newspaper obtains leaked copies of a classified historical government study analyzing past diplomatic mistakes in a foreign conflict. The study reveals no current troop movements, nuclear secrets, or imminent threats to human life, though its publication would embarrass senior officials. The federal government seeks a judicial injunction barring the newspaper from publishing the study. How should the court rule?',
    choices: {
      A: 'Grant the injunction, because the government may always enjoin publication of classified documents.',
      B: 'Grant the injunction if the study’s publication would cause a reasonable person diplomatic embarrassment.',
      C: 'Deny the injunction, because any prior restraint on publication bears a heavy presumption against constitutional validity, and the government cannot meet its extraordinary burden without showing inevitable, direct, and immediate irreparable harm to national security.',
      D: 'Grant a temporary injunction under rational basis review while Congress investigates the leak.'
    },
    correctAnswer: 'C',
    ruleBasis: 'New York Times Co. v. United States (1971) (Pentagon Papers) & Near v. Minnesota (1931): prior restraints are presumptively unconstitutional and require an extraordinarily compelling justification.'
  },
  {
    id: 'CON-24',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Symbolic Speech (United States v. O’Brien)',
    factPattern:
      'To protest high property taxes, a homeowner publicly burns his state-issued vehicle registration certificate on the courthouse steps. He is prosecuted under a neutral state statute that prohibits the knowing destruction of official vehicle registration certificates to ensure efficient roadside verification of vehicle ownership by police. He argues the statute violates the First Amendment. Which standard governs and what is the likely result?',
    choices: {
      A: 'Strict scrutiny applies, and the statute must be struck down because burning a document is pure political speech.',
      B: 'The statute is per se unconstitutional under Texas v. Johnson.',
      C: 'No First Amendment scrutiny applies at all because burning physical paper is never expressive conduct.',
      D: 'The O’Brien test for expressive conduct applies: because the statute furthers an important governmental interest unrelated to the suppression of free expression and the incidental restriction on speech is no greater than essential, the conviction is likely constitutional.'
    },
    correctAnswer: 'D',
    ruleBasis: 'United States v. O’Brien (1968): content-neutral regulation of conduct with an incidental burden on symbolic speech is valid if within government power, furthers an important/substantial interest unrelated to suppressing expression, and is no greater than essential.'
  },
  {
    id: 'CON-25',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Establishment Clause (Kennedy v. Bremerton)',
    factPattern:
      'A public high school football coach kneels alone at midfield after games for a brief, quiet personal prayer after his coaching duties have concluded. He does not invite, require, or pressure students to join him. The school district fires him solely out of fear that permitting a visible personal prayer on school grounds violates the Establishment Clause under the Lemon "endorsement" test. How should a court evaluate the district’s Establishment Clause defense?',
    choices: {
      A: 'Reject the district’s Establishment Clause defense, because the Supreme Court abandoned the Lemon/endorsement test in Kennedy v. Bremerton, holding that the Establishment Clause must be interpreted by reference to historical practices and understandings and does not require suppressing private, non-coercive religious expression.',
      B: 'Uphold the firing under the Lemon test because a reasonable observer might perceive school endorsement of religion.',
      C: 'Uphold the firing because public school employees forfeit all Free Exercise rights while on school property.',
      D: 'Apply strict scrutiny to the coach’s prayer to determine whether it serves a secular pedagogical purpose.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Kennedy v. Bremerton School District (2022): abandoned Lemon/endorsement in favor of historical practices and understandings; non-coercive private prayer by an employee does not violate the Establishment Clause.'
  },
  {
    id: 'CON-26',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Free Exercise Clause (Smith vs. Fulton Individualized Exemptions)',
    factPattern:
      'A city contracts with private agencies to place foster children and includes a contract clause prohibiting agencies from declining to certify same-sex couples, while expressly granting the City Commissioner sole discretion to grant individualized exceptions to that requirement. When a religious agency requests an exception based on its sincere religious beliefs, the Commissioner refuses. What level of scrutiny applies to the city’s refusal under the Free Exercise Clause?',
    choices: {
      A: 'Rational basis review under Employment Division v. Smith, because the nondiscrimination clause is generally applicable.',
      B: 'Strict scrutiny under Fulton v. City of Philadelphia, because a mechanism for individualized discretionary exemptions renders the policy NOT generally applicable, requiring the city to show a compelling interest and narrow tailoring.',
      C: 'Intermediate scrutiny, because the dispute involves a government contract.',
      D: 'No scrutiny, because religious organizations have no Free Exercise rights when contracting with a city.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Employment Division v. Smith (1990) & Fulton v. City of Philadelphia (2021): a law or policy with a formal system of individualized exemptions is not generally applicable and triggers strict scrutiny.'
  },
  {
    id: 'CON-27',
    subject: 'Constitutional Law',
    topic: 'Article IV § 2 Privileges and Immunities Clause — Out-of-State Citizens vs. Corporations',
    factPattern:
      'A state enacts a statute charging non-resident individuals $5,000 for a commercial fishing license to fish in state waters while charging state residents only $50, without any substantial conservation or cost-based justification. Both a non-resident individual fisherman and an out-of-state fishing corporation challenge the statute under the Article IV, § 2 Privileges and Immunities Clause. Who has a valid claim under that Clause?',
    choices: {
      A: 'Both the non-resident individual and the out-of-state corporation.',
      B: 'Neither, because commercial fishing is not a protected activity.',
      C: 'Only the non-resident individual, because earning a livelihood is a fundamental privilege protected by Article IV, § 2, whereas corporations are NOT "citizens" protected by the Privileges and Immunities Clause.',
      D: 'Only the out-of-state corporation, under the Dormant Commerce Clause.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Toomer v. Witsell (1948) (commercial livelihood protected under Art. IV § 2 absent substantial reason) & Paul v. Virginia (1869) (corporations are not citizens under Art. IV § 2).'
  },
  {
    id: 'CON-28',
    subject: 'Constitutional Law',
    topic: 'Fifth Amendment Takings Clause — Nollan/Dolan Land-Use Exactions',
    factPattern:
      'A homeowner applies for a routine building permit to add a second-story bedroom to her inland home. The city conditions approval of the permit on the homeowner deeding a permanent public bike-path easement across the back of her lot, even though adding a bedroom creates no additional bicycle traffic or need for a public path. The homeowner challenges the condition as an unconstitutional taking. How should the court rule?',
    choices: {
      A: 'Uphold the condition under Penn Central because the homeowner retains substantial economic value in her home.',
      B: 'Uphold the condition under rational basis review because zoning is a core municipal police power.',
      C: 'Dismiss the challenge because no taking occurs unless the city physically occupies 100% of the lot.',
      D: 'Hold the condition an unconstitutional taking under Nollan and Dolan, because a land-use exaction requiring dedication of a property interest must have BOTH an "essential nexus" to a legitimate state interest and "rough proportionality" to the development’s projected impact.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Nollan v. California Coastal Comm’n (1987) & Dolan v. City of Tigard (1994): adjudicative/legislative permit exactions require an essential nexus and rough proportionality.'
  },

  // ===================== CONTRACTS (21: K-08..K-28) =====================
  {
    id: 'K-08',
    subject: 'Contracts',
    topic: 'Objective Theory of Mutual Assent (Lucy v. Zehmer)',
    factPattern:
      'Over dinner, Seller and Buyer negotiate for 40 minutes over the sale of Seller’s 200-acre farm. Seller writes out a detailed contract on the back of a restaurant receipt agreeing to sell the farm for $500,000, edits the wording at Buyer’s request to clarify title, and both parties sign. The next day Seller refuses to convey, truthfully testifying that he secretly believed the whole negotiation was a joke. Buyer reasonably believed Seller was serious. Is there an enforceable contract?',
    choices: {
      A: 'Yes, because under the objective theory of contract formation, mutual assent is determined by a party’s outward words and conduct as reasonably understood by the other party, not secret subjective intent.',
      B: 'No, because there was no subjective "meeting of the minds."',
      C: 'No, because a contract written on a restaurant receipt is automatically unenforceable.',
      D: 'Yes, but only if Buyer proves Seller was completely sober and did not smile during the negotiation.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Lucy v. Zehmer (Va. 1954) & Restatement (Second) of Contracts §§ 17–19: outward objective manifestations of assent govern over undisclosed subjective intent.'
  },
  {
    id: 'K-09',
    subject: 'Contracts',
    topic: 'Revocation of Unilateral Offer Once Performance Begins (Restatement § 45)',
    factPattern:
      'Homeowner posts a flyer promising, "I will pay $1,000 to anyone who paints the entire exterior of my barn white." Painter reads the flyer, buys paint, brings ladders to the barn, and paints half of the barn’s exterior. Seeing Painter halfway done, Homeowner runs out and shouts, "I revoke my offer! Stop painting!" Painter insists on finishing and completes the barn properly. Is Homeowner bound to pay Painter $1,000?',
    choices: {
      A: 'No, because an offeror may revoke a unilateral offer at any time prior to complete performance.',
      B: 'No, because Painter never verbally notified Homeowner of acceptance before starting.',
      C: 'No, Painter is limited strictly to quantum meruit for the paint purchased.',
      D: 'Yes, because under Restatement (Second) of Contracts § 45, once the offeree begins actual performance (beyond mere preparation) of a unilateral offer, an option contract is created making the offer irrevocable for a reasonable time to complete performance.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Restatement (Second) of Contracts § 45: beginning invited performance on a unilateral offer creates an option contract preventing revocation, though the offeror’s duty to pay remains conditional on completion.'
  },
  {
    id: 'K-10',
    subject: 'Contracts',
    topic: 'UCC § 2-207 Battle of the Forms Between Merchants — Material Alteration',
    factPattern:
      'Retailer (a merchant) sends Manufacturer (a merchant) a signed purchase order for 500 office chairs at $100 each, silent as to dispute resolution. Manufacturer promptly sends back a signed acknowledgment agreeing to ship 500 chairs at $100 each, but its preprinted boilerplate includes an additional clause requiring binding arbitration of all disputes (which is not customary in the industry). Neither form limits acceptance to its own terms. Retailer says nothing, receives the chairs, and later sues in court over defects. Is the arbitration clause part of the contract?',
    choices: {
      A: 'No, under the common-law mirror-image rule, Manufacturer’s acknowledgment was a counteroffer that prevented any contract from forming.',
      B: 'No, because under UCC § 2-207(2)(b), an additional term in a merchant’s acceptance does NOT become part of the contract if it materially alters the contract—and a clause waiving the right to litigate in court in favor of mandatory arbitration is generally a material alteration.',
      C: 'Yes, because between merchants all additional terms automatically become part of the contract unless objected to within 10 days.',
      D: 'Yes, because Retailer accepted the chairs without objecting in writing.'
    },
    correctAnswer: 'B',
    ruleBasis: 'UCC § 2-207(1)–(2): a definite and seasonable expression of acceptance forms a contract; between merchants, additional terms are excluded if they materially alter the bargain (surprise or hardship).'
  },
  {
    id: 'K-11',
    subject: 'Contracts',
    topic: 'Promissory Estoppel (Restatement § 90)',
    factPattern:
      'In reliance on a subcontractor’s written bid to perform electrical work for $80,000, a general contractor uses that figure to calculate and submit a binding master bid on a public school project. The general contractor wins the master contract, and before the general contractor formally accepts the subcontractor’s bid, the subcontractor attempts to withdraw its bid due to a sudden rise in copper prices. Can the general contractor enforce the subcontractor’s bid?',
    choices: {
      A: 'No, because an offer without consideration may always be revoked before acceptance.',
      B: 'No, because UCC § 2-205 firm offers apply only to contracts for the sale of goods.',
      C: 'Yes, under promissory estoppel (Restatement §§ 87(2) and 90), because the subcontractor should reasonably have expected its bid to induce the general contractor’s substantial, detrimental reliance in submitting the master bid, and injustice can be avoided only by enforcing the promise.',
      D: 'Yes, solely because submitting the master bid constituted an implied-in-fact bilateral acceptance.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Drennan v. Star Paving Co. (Cal. 1958) & Restatement (Second) of Contracts §§ 87(2), 90: foreseeable, reasonable, detrimental reliance on a subcontractor’s bid makes it irrevocable.'
  },
  {
    id: 'K-12',
    subject: 'Contracts',
    topic: 'Past Consideration / Moral Obligation',
    factPattern:
      'While hiking, Bystander voluntarily rescues Hiker from a flash flood at no request from Hiker and without suffering any injury. One week later, out of gratitude, Hiker signs a written note promising to pay Bystander $10,000 on the first of the next month. Hiker later changes his mind and refuses to pay. Under traditional common-law contract doctrine, is Hiker’s promise enforceable?',
    choices: {
      A: 'No, because past consideration (an act performed before the promise was made without a prior request) is not a bargained-for exchange, and a mere moral obligation is generally insufficient to support a contract.',
      B: 'Yes, because saving a human life is always legally sufficient consideration.',
      C: 'Yes, because Hiker signed a writing evidencing a serious intent to be bound.',
      D: 'Yes, under promissory estoppel, even though Bystander did not rely on the promise.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Restatement (Second) of Contracts § 71 & Mills v. Wyman (1825): past acts not bargained for in exchange for the promise do not constitute consideration.'
  },
  {
    id: 'K-13',
    subject: 'Contracts',
    topic: 'Capacity — Minor’s Voidable Contract & Liability for Necessaries',
    factPattern:
      'A 17-year-old emancipated minor living on her own enters into two contracts: (1) a $12,000 contract to buy a luxury sports motorcycle from Dealer, and (2) an agreement with a local urgent-care clinic for $600 in emergency stitches after a fall (where the reasonable market value of the treatment is $450). One month later, still age 17, she disaffirms both contracts and returns the undamaged motorcycle. What is her legal liability?',
    choices: {
      A: 'She is bound by both contracts because she is emancipated.',
      B: 'She may disaffirm both contracts and owe $0 to both Dealer and the clinic.',
      C: 'She may disaffirm the motorcycle contract, but must pay the full $600 contract price to the clinic.',
      D: 'She may disaffirm the motorcycle contract and owe nothing, and on the urgent-care contract (a necessary) she is liable only in restitution for the reasonable value ($450), not the contract price ($600).'
    },
    correctAnswer: 'D',
    ruleBasis: 'Restatement (Second) of Contracts §§ 12, 14: a minor’s contracts are voidable at the minor’s election; for necessaries (food, shelter, emergency medical care), the minor is liable only for reasonable value in quasi-contract.'
  },
  {
    id: 'K-14',
    subject: 'Contracts',
    topic: 'Mutual Mistake vs. Unilateral Mistake',
    factPattern:
      'Contractor submits a sealed bid of $210,000 to build a warehouse for Owner after accidentally omitting a $90,000 structural-steel line item from its spreadsheet. All four competing bids are between $295,000 and $315,000. Owner notices the glaring discrepancy, suspects Contractor made a calculation error, and immediately accepts Contractor’s $210,000 bid. When Contractor discovers the error the next morning before work begins, may Contractor rescind the contract?',
    choices: {
      A: 'No, because a unilateral mistake never allows rescission of a signed contract.',
      B: 'Yes, because although the mistake was unilateral, rescission is permitted where the mistake goes to a basic assumption with a material effect and the non-mistaken party knew or had reason to know of the mistake (or enforcement would be unconscionable).',
      C: 'Yes, because all calculation errors constitute mutual mistake.',
      D: 'No, because Owner did not actively cause Contractor’s spreadsheet error.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts § 153: unilateral mistake renders a contract voidable if enforcement would be unconscionable or the other party had reason to know of the mistake.'
  },
  {
    id: 'K-15',
    subject: 'Contracts',
    topic: 'Fraudulent Misrepresentation & Active Concealment',
    factPattern:
      'While selling his house "as is," Seller knows that the basement floods severely during every rainstorm and has extensive hidden mold behind the drywall. Before Buyer’s inspection, Seller paints over the water stains with stain-blocking primer, installs air fresheners, and stacks moving boxes against the dampest wall to hide the damage. Buyer buys the house without asking about flooding and later discovers the mold. Can Buyer rescind for fraud despite the "as is" clause?',
    choices: {
      A: 'No, because Seller made no affirmative false verbal statement and Buyer failed to ask about flooding.',
      B: 'No, because an "as is" clause waives all claims for fraudulent concealment.',
      C: 'Yes, because Seller’s deliberate active concealment of a material latent defect is equivalent to a fraudulent misrepresentation of fact, which is not defeated by a general "as is" clause.',
      D: 'Yes, only if Seller owed Buyer a formal fiduciary duty.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Restatement (Second) of Contracts §§ 160, 164: intentional action intended or known to be likely to prevent another from learning a material fact is equivalent to an assertion that the fact does not exist.'
  },
  {
    id: 'K-16',
    subject: 'Contracts',
    topic: 'Economic Duress vs. Hard Bargaining',
    factPattern:
      'Supplier has a binding contract to deliver specialized microchips to Manufacturer for $10 per chip. Two weeks before Manufacturer’s critical holiday product launch—when no alternative supplier can deliver in time—Supplier threatens to withhold all deliveries unless Manufacturer signs a modification raising the price to $25 per chip, knowing Manufacturer will go bankrupt without the chips. Manufacturer protests, signs the modification under duress, and later refuses to pay the extra $15 per chip. Is the modification enforceable?',
    choices: {
      A: 'No, because Supplier’s wrongful threat to breach an existing contract left Manufacturer with no reasonable alternative, constituting economic duress (and failing UCC § 2-209’s good-faith requirement).',
      B: 'Yes, because under UCC § 2-209 contract modifications require no new consideration.',
      C: 'Yes, because Manufacturer voluntarily signed the written modification.',
      D: 'No, solely because physical violence was threatened.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Restatement (Second) of Contracts § 175 & Austin Instrument, Inc. v. Loral Corp. (N.Y. 1971): wrongful threat to breach leaving no reasonable alternative renders a modification voidable for economic duress.'
  },
  {
    id: 'K-17',
    subject: 'Contracts',
    topic: 'Unconscionability — Procedural & Substantive Evaluated at Formation',
    factPattern:
      'A rent-to-own furniture store presents a standardized fine-print contract to an unsophisticated consumer with limited English proficiency on a take-it-or-leave-it basis. Buried on page 7 in tiny type is a cross-collateralization clause allowing the store to repossess EVERY piece of furniture the consumer had fully paid for over the past five years if she misses a single $40 payment on a new $300 television. When she misses one payment, the store tries to repossess all her furniture. What defense is strongest?',
    choices: {
      A: 'Impracticability, because the consumer ran out of money.',
      B: 'Mutual mistake, because the consumer did not read page 7.',
      C: 'None, because signing a contract binds a party to all terms regardless of fairness.',
      D: 'Unconscionability (UCC § 2-302 / Restatement § 208), because the combination of oppressive fine-print adhesion bargaining (procedural) and grossly one-sided forfeiture terms (substantive) existed at the time of contract formation.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Williams v. Walker-Thomas Furniture Co. (D.C. Cir. 1965) & UCC § 2-302: courts may refuse to enforce unconscionable clauses showing absence of meaningful choice plus unreasonably favorable terms at formation.'
  },
  {
    id: 'K-18',
    subject: 'Contracts',
    topic: 'Parol Evidence Rule — Complete vs. Partial Integration & Exceptions',
    factPattern:
      'Buyer and Seller sign a detailed written contract for the sale of a commercial building containing a clear merger clause stating that the writing is the "complete and exclusive statement of the entire agreement." Buyer later seeks to introduce testimony of a prior oral agreement in which Seller promised to include $20,000 of office furniture at no extra cost. Buyer does NOT allege fraud, ambiguity, or a condition precedent. Is the oral testimony admissible under the parol evidence rule?',
    choices: {
      A: 'Yes, because consistent additional terms are always admissible even if the contract is completely integrated.',
      B: 'No, because the writing is a complete integration, and the parol evidence rule bars prior or contemporaneous oral agreements that either contradict OR add to a completely integrated writing.',
      C: 'Yes, because the parol evidence rule applies only to contracts governed by the UCC.',
      D: 'No, because oral agreements are never admissible for any purpose once a written contract is signed.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts §§ 213, 216: a completely integrated agreement discharges prior agreements within its scope, barring even consistent additional terms (unlike partial integration).'
  },
  {
    id: 'K-19',
    subject: 'Contracts',
    topic: 'UCC § 2-314 Implied Warranty of Merchantability vs. § 2-315 Fitness for a Particular Purpose',
    factPattern:
      'A homeowner tells a hardware-store clerk (a merchant who sells paint) that she needs a specialized waterproof coating specifically formulated to withstand constant submersion inside a saltwater aquarium, and asks the clerk to pick the right product. Relying on the clerk’s expertise, she buys a standard exterior house paint the clerk hands her. The paint works fine on exterior siding, but peels off and poisons her saltwater fish. Which UCC implied warranty was breached?',
    choices: {
      A: 'Implied warranty of merchantability (§ 2-314) only, because the paint failed to work underwater.',
      B: 'Neither warranty, because the store made no written express warranty.',
      C: 'Implied warranty of fitness for a particular purpose (§ 2-315), because the seller had reason to know of the buyer’s particular non-ordinary purpose and that the buyer was relying on the seller’s skill or judgment to select suitable goods.',
      D: 'Both warranties, because any failure to meet a buyer’s special purpose automatically breaches merchantability.'
    },
    correctAnswer: 'C',
    ruleBasis: 'UCC § 2-314 (fit for ordinary purposes) vs. § 2-315 (seller knows buyer’s particular purpose and reliance on seller’s skill/judgment).'
  },
  {
    id: 'K-20',
    subject: 'Contracts',
    topic: 'UCC § 2-601 Perfect Tender Rule & § 2-508 Seller’s Right to Cure',
    factPattern:
      'Seller contracts to deliver 100 blue widgets to Buyer "on or before May 30." On May 20, Seller delivers 100 red widgets by mistake. Buyer promptly rejects the nonconforming shipment on May 21 under the perfect tender rule. On May 22, Seller notifies Buyer that it will deliver 100 conforming blue widgets by May 28. Buyer refuses to allow delivery and immediately cancels the contract. Did Buyer act lawfully?',
    choices: {
      A: 'No, because under UCC § 2-508(1), when the time for performance has not yet expired, a seller who seasonably notifies the buyer has a statutory right to cure by making a conforming delivery within the contract time.',
      B: 'Yes, because under the perfect tender rule any nonconforming tender gives the buyer an absolute, irreversible right to cancel.',
      C: 'Yes, because a seller’s right to cure applies only to installment contracts.',
      D: 'No, because red widgets constitute substantial performance under the UCC.'
    },
    correctAnswer: 'A',
    ruleBasis: 'UCC § 2-601 (perfect tender) is qualified by UCC § 2-508(1): seller has a right to cure a rejected tender if the time for performance has not yet expired and seller gives seasonable notice.'
  },
  {
    id: 'K-21',
    subject: 'Contracts',
    topic: 'Common Law Substantial Performance vs. Material Breach',
    factPattern:
      'Builder contracts to construct a $400,000 custom house for Homeowner, specifying "Brand X" copper pipes. Through an innocent oversight by a subcontractor, "Brand Y" copper pipes—identical in quality, durability, and value—are installed inside the finished walls. Homeowner refuses to pay the final $50,000 installment unless Builder tears down all the walls and replaces the pipes, which would cost $90,000. How should a court resolve the dispute?',
    choices: {
      A: 'Excuse Homeowner from paying the $50,000 because Builder failed to achieve perfect tender.',
      B: 'Order Builder to tear down the walls and replace the pipes regardless of economic waste.',
      C: 'Award Builder $0 on the contract and limit recovery to $10,000 in punitive restitution.',
      D: 'Hold that Builder substantially performed (an immaterial, non-willful breach), entitling Builder to the $50,000 contract balance minus any diminution in market value caused by the substitution (here, nominal or $0), rather than the wasteful cost of replacement.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Jacob & Youngs, Inc. v. Kent (N.Y. 1921): substantial performance entitles the builder to the contract price less damages measured by diminution in value where cost of completion involves gross economic waste.'
  },
  {
    id: 'K-22',
    subject: 'Contracts',
    topic: 'Frustration of Purpose vs. Impracticability',
    factPattern:
      'Tenant signs a one-day lease to rent Landlord’s second-floor balcony overlooking Main Street for $5,000 solely to view a famous royal coronation parade scheduled to pass directly beneath the balcony; both parties know viewing the parade is the sole reason for the rental. The night before, the king falls gravely ill and the parade is unexpectedly canceled. Although the balcony itself remains completely intact and accessible, Tenant refuses to pay. Is Tenant’s duty discharged?',
    choices: {
      A: 'No, because it is still physically possible for Tenant to sit on the balcony.',
      B: 'Yes, under frustration of purpose, because an unexpected supervening event destroyed the principal purpose of the contract—a basic assumption known to both parties when contracting—leaving performance virtually worthless to Tenant.',
      C: 'No, because only destruction of the physical subject matter discharges a contract.',
      D: 'Yes, solely under the doctrine of mutual mistake.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Krell v. Henry (1903) & Restatement (Second) of Contracts § 265: supervening frustration of a party’s principal purpose, the non-occurrence of which was a basic assumption of both parties, discharges remaining duties.'
  },
  {
    id: 'K-23',
    subject: 'Contracts',
    topic: 'Accord and Satisfaction vs. Novation',
    factPattern:
      'Debtor owes Creditor $10,000 on an overdue loan. They enter into a valid written agreement providing that Creditor will accept Debtor’s antique car on June 1 in full settlement of the $10,000 debt. On June 1, Debtor breaches and refuses to deliver the car. May Creditor sue Debtor on the original $10,000 loan?',
    choices: {
      A: 'No, because the settlement agreement was a novation that immediately extinguished the $10,000 debt.',
      B: 'No, Creditor is limited strictly to specific performance of the antique car.',
      C: 'Yes, because the agreement was an executory accord (which only suspends the original duty pending performance); upon Debtor’s breach of the accord, Creditor may sue on EITHER the original $10,000 obligation OR the accord.',
      D: 'Yes, but only if Creditor returns consideration first.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Restatement (Second) of Contracts § 281: an accord suspends the original duty until satisfaction; if the obligor breaches the accord, the obligee may enforce either the original duty or the accord.'
  },
  {
    id: 'K-24',
    subject: 'Contracts',
    topic: 'Third-Party Beneficiaries — Intended Beneficiary & Vesting of Rights',
    factPattern:
      'Contractor enters into a valid contract with Aunt to renovate Niece’s house as a birthday gift to Niece, with payment to be made by Aunt. Niece learns of the contract and, in justifiable reliance on it, signs a non-refundable lease to stay in a nearby hotel for two months during the scheduled renovation. The next day, Aunt and Contractor mutually agree to rescind the renovation contract. Can Niece enforce the contract against Contractor?',
    choices: {
      A: 'Yes, because Niece is an intended donee beneficiary whose rights vested when she materially changed her position in justifiable reliance on the contract, terminating Aunt and Contractor’s power to modify or rescind without her consent.',
      B: 'No, because the original contracting parties retain an absolute right to rescind until performance is complete.',
      C: 'No, because Niece is merely an incidental beneficiary with no enforcement rights.',
      D: 'Yes, solely because Niece is a blood relative of Aunt.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Restatement (Second) of Contracts §§ 302, 311: an intended beneficiary’s rights vest upon manifesting assent, bringing suit, or materially changing position in justifiable reliance, barring subsequent rescission.'
  },
  {
    id: 'K-25',
    subject: 'Contracts',
    topic: 'Delegation of Duties — Personal Skill & Continued Liability of Delegator',
    factPattern:
      'A renowned portrait painter contracts to paint Collector’s portrait for $50,000. Without Collector’s consent, the painter delegates the duty to paint the portrait to his talented apprentice, who completes a painting of similar style. Collector refuses to accept or pay for the portrait. Is Collector in breach?',
    choices: {
      A: 'Yes, because all contractual duties are freely delegable unless expressly prohibited by the contract.',
      B: 'Yes, because the apprentice produced a painting of comparable quality.',
      C: 'No, unless the painter also assigned his right to receive the $50,000 payment.',
      D: 'No, because a duty involving personal artistic skill, judgment, or unique reputation is non-delegable without the obligee’s consent.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Restatement (Second) of Contracts § 318(2): duties are non-delegable when the obligee has a substantial interest in having the original obligor personally perform (e.g., unique artistic or personal services).'
  },
  {
    id: 'K-26',
    subject: 'Contracts',
    topic: 'Expectation Damages — Cost of Completion & Benefit of the Bargain',
    factPattern:
      'Homeowner hires Painter to paint her house for $10,000, paying $2,000 up front. Painter breaches and abandons the job before doing any work. Homeowner reasonably hires a replacement painter to complete the exact same job for $13,000. What is Homeowner’s expectation damages recovery against Painter?',
    choices: {
      A: '$13,000, representing the full replacement contract price.',
      B: '$5,000, representing the $2,000 down payment returned plus the $3,000 excess cost to complete, placing Homeowner in the same net financial position ($10,000 total out-of-pocket) as if Painter had performed.',
      C: '$3,000, representing only the price difference above the original contract.',
      D: '$2,000, limited strictly to restitution of the deposit.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts § 347: expectation damages put the non-breaching party in the position she would have occupied had the contract been fully performed ($13,000 + $2,000 - $10,000 = $5,000).'
  },
  {
    id: 'K-27',
    subject: 'Contracts',
    topic: 'Duty to Mitigate Damages — Comparable vs. Inferior Employment',
    factPattern:
      'Studio hires a veteran lead actress under a binding contract to star in a major dramatic film for $500,000. Studio wrongfully cancels the film and fires her. Studio then offers her a substitute role for $500,000 as a background stunt double in a low-budget horror movie. She declines the stunt-double role and sues Studio for $500,000. Studio argues her damages should be reduced to $0 for failure to mitigate. How should the court rule?',
    choices: {
      A: 'Reduce her damages to $0, because she refused an offer paying the exact same salary.',
      B: 'Reduce her damages by 50% as a reasonable compromise.',
      C: 'Award her the full $500,000 (without deduction), because the duty to mitigate requires an employee to accept only comparable or substantially similar employment, not work that is different or inferior.',
      D: 'Bar her suit entirely because failure to mitigate is a complete affirmative defense to liability.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Parker v. Twentieth Century-Fox Film Corp. (Cal. 1970) & Restatement (Second) of Contracts § 350: a wrongfully discharged employee need not accept employment that is different or inferior to mitigate damages.'
  },
  {
    id: 'K-28',
    subject: 'Contracts',
    topic: 'Liquidated Damages vs. Unenforceable Penalty Clause',
    factPattern:
      'A commercial landlord leases a retail storefront to a boutique for $3,000 per month. The lease contains a clause stating that if the tenant is even one day late paying any monthly rent—or breaches any minor covenant such as failing to display a store-hours sign—the tenant must pay $150,000 in "liquidated damages." The tenant is two days late with one $3,000 rent payment, and the landlord sues for $150,000. Is the clause enforceable?',
    choices: {
      A: 'Yes, because commercial parties have freedom of contract to agree to any damages figure.',
      B: 'Yes, because calling the fee "liquidated damages" in the lease is conclusive.',
      C: 'No, unless the landlord proves the tenant acted in bad faith.',
      D: 'No, because a liquidated damages clause is enforceable only if (1) actual damages were difficult to estimate at formation AND (2) the stipulated amount is a reasonable forecast of actual harm; a flat $150,000 sum for trivial or easily calculable late rent is an unenforceable penalty.'
    },
    correctAnswer: 'D',
    ruleBasis: 'Restatement (Second) of Contracts § 356 & UCC § 2-718(1): a stipulated damages clause fixing an unreasonably large sum disproportionate to anticipated or actual loss is void as a penalty.'
  }
];
