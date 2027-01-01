/**
 * Clean-Room 49-Question Multistate Bar Exam (MBE) Simulation Benchmark
 * covering ALL 7 Official NCBE MBE Subjects (7 questions per subject):
 * Civil Procedure, Constitutional Law, Contracts, Criminal Law & Procedure,
 * Evidence, Real Property, and Torts.
 *
 * Designed to evaluate whether a small local language model (e.g. Qwen3.5-4B)
 * passes the ~67% MBE raw-score threshold raw vs. powered by DocketKit's
 * deterministic pre-grounding & 5-tier Legal Knowledge Base harness.
 */

import { MBE_EXPANDED_CIVIL_CONST_CONTRACTS } from './mbeExpandedCivilConstContracts';
import { MBE_EXPANDED_CRIM_EVID } from './mbeExpandedCrimEvid';
import { MBE_EXPANDED_PROP_TORTS } from './mbeExpandedPropTorts';

export type MbeSubject =
  | 'Civil Procedure'
  | 'Constitutional Law'
  | 'Contracts'
  | 'Criminal Law & Procedure'
  | 'Evidence'
  | 'Real Property'
  | 'Torts';

export type MbeChoice = 'A' | 'B' | 'C' | 'D';

export interface MbeQuestion {
  id: string;
  subject: MbeSubject;
  topic: string;
  factPattern: string;
  choices: Record<MbeChoice, string>;
  correctAnswer: MbeChoice;
  ruleBasis: string;
}

export const MBE_PASSING_THRESHOLD_PCT = 67; // ~135-140 scaled MBE score

export const MBE_QUESTIONS: MbeQuestion[] = [
  // ===================== 1. CIVIL PROCEDURE (7) =====================
  {
    id: 'CIV-01',
    subject: 'Civil Procedure',
    topic: '28 U.S.C. § 1332 Diversity — Exact $75,000 & LLC Citizenship',
    factPattern:
      'A citizen of California sues Apex LLC in federal district court solely on a state-law breach of contract claim seeking exactly $75,000.00 in damages (exclusive of interest and costs). Apex LLC was formed in Delaware, has its headquarters in Texas, and has two members: one domiciled in Nevada and one domiciled in California. Apex moves to dismiss for lack of subject-matter jurisdiction under FRCP 12(b)(1). How should the court rule?',
    choices: {
      A: 'Deny the motion because Delaware and Texas are diverse from California and $75,000 meets the statutory minimum.',
      B: 'Grant the motion because diversity fails on BOTH grounds: the claim does not strictly exceed $75,000 and an LLC shares the citizenship of every member (including California).',
      C: 'Deny the motion because an LLC is treated like a corporation for diversity purposes.',
      D: 'Grant the motion solely because the amount in controversy does not exceed $75,000, though complete diversity exists.'
    },
    correctAnswer: 'B',
    ruleBasis: '28 U.S.C. § 1332(a) requires strictly >$75,000; Carden v. Arkoma Assoc. holds LLCs take the citizenship of every member.'
  },
  {
    id: 'CIV-02',
    subject: 'Civil Procedure',
    topic: '28 U.S.C. § 1441(b)(2) Forum-Defendant Rule on Removal',
    factPattern:
      'A citizen of Oregon sues a citizen of California in California state court on a $150,000 state-law negligence claim. The California defendant is properly served and timely files a notice of removal to federal district court in California based solely on diversity jurisdiction. Plaintiff moves to remand within 15 days. Should the federal court grant the motion to remand?',
    choices: {
      A: 'No, because complete diversity and the $75,000 amount-in-controversy requirement are satisfied.',
      B: 'Yes, because under the forum-defendant rule (28 U.S.C. § 1441(b)(2)), a properly served in-state defendant may not remove a diversity-only action from its home state court.',
      C: 'No, because a defendant always has an absolute right to remove any case that could have been filed in federal court originally.',
      D: 'Yes, because negligence claims can never be removed to federal court.'
    },
    correctAnswer: 'B',
    ruleBasis: '28 U.S.C. § 1441(b)(2) bars diversity removal if any properly joined and served defendant is a citizen of the forum state.'
  },
  {
    id: 'CIV-03',
    subject: 'Civil Procedure',
    topic: 'FRCP 12(h)(1) Waiver of Personal Jurisdiction Defense',
    factPattern:
      'Defendant files a pre-answer motion to dismiss under FRCP 12(b)(6) for failure to state a claim, omitting any objection to personal jurisdiction. After the court denies the 12(b)(6) motion, Defendant files an Answer asserting lack of personal jurisdiction under FRCP 12(b)(2) as its first affirmative defense. Has Defendant waived personal jurisdiction?',
    choices: {
      A: 'No, because personal jurisdiction may be raised at any time before trial.',
      B: 'No, because Defendant included it in its very first responsive pleading (the Answer).',
      C: 'Yes, because under FRCP 12(g)(2) and 12(h)(1), omitting an available Rule 12(b)(2) personal jurisdiction defense from an initial Rule 12 motion permanently waives it.',
      D: 'Only if Plaintiff proves unfair prejudice from the delay.'
    },
    correctAnswer: 'C',
    ruleBasis: 'FRCP 12(g)(2) & 12(h)(1): Rule 12(b)(2)-(5) defenses are waived if omitted from a pre-answer Rule 12 motion.'
  },
  {
    id: 'CIV-04',
    subject: 'Civil Procedure',
    topic: 'FRCP 50(a)/(b) Preservation of Sufficiency Appeal',
    factPattern:
      'At the close of all evidence in a federal civil jury trial, Defendant fails to move for judgment as a matter of law under FRCP 50(a). The jury returns a verdict for Plaintiff. Ten days after judgment, Defendant files a renewed motion for JMOL under FRCP 50(b) arguing the evidence was legally insufficient. How must the court rule?',
    choices: {
      A: 'Grant the 50(b) motion if the evidence was clearly insufficient.',
      B: 'Deny the 50(b) motion because a pre-verdict FRCP 50(a) motion is a mandatory procedural prerequisite to a post-verdict Rule 50(b) renewed JMOL motion.',
      C: 'Treat the 50(b) motion as an automatic appeal to the circuit court.',
      D: 'Grant the motion because post-verdict motions within 28 days are always timely regardless of prior motions.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRCP 50(a)-(b) & Unitherm Food Systems v. Swift-Eckrich (2006).'
  },
  {
    id: 'CIV-05',
    subject: 'Civil Procedure',
    topic: 'FRCP 6(a) Weekend/Holiday Roll-Forward',
    factPattern:
      'A defendant in federal court is personally served with a summons and complaint on Friday, May 29, 2026. Under FRCP 12(a)(1)(A), the defendant has 21 days to serve an Answer. The 21st day falls on Friday, June 19, 2026 (Juneteenth National Independence Day, a federal legal holiday under FRCP 6(a)(6)). When is the Answer due?',
    choices: {
      A: 'Thursday, June 18, 2026.',
      B: 'Friday, June 19, 2026, because electronic filing is available on federal holidays.',
      C: 'Monday, June 22, 2026, because FRCP 6(a)(1)(C) extends a deadline falling on a legal holiday or weekend to the next day that is not a Saturday, Sunday, or legal holiday.',
      D: 'Tuesday, June 23, 2026.'
    },
    correctAnswer: 'C',
    ruleBasis: 'FRCP 6(a)(1)(C) & 6(a)(6) roll Juneteenth (Fri June 19) past Sat/Sun to Mon June 22, 2026.'
  },
  {
    id: 'CIV-06',
    subject: 'Civil Procedure',
    topic: 'FRCP 56(d) Premature Summary Judgment Motion',
    factPattern:
      'Three weeks after filing an Answer—and before any depositions or document productions have occurred—Defendant moves for summary judgment under FRCP 56 on an issue where all key internal records are solely in Defendant’s possession. What is Plaintiff’s proper procedural remedy under FRCP 56?',
    choices: {
      A: 'File an affidavit or declaration under FRCP 56(d) showing specified reasons why Plaintiff cannot yet present facts essential to justify its opposition, asking the court to defer or deny the motion to allow discovery.',
      B: 'Ignore the motion because summary judgment is prohibited until discovery closes.',
      C: 'Move to dismiss under FRCP 12(b)(6).',
      D: 'Demand an immediate jury trial under the Seventh Amendment.'
    },
    correctAnswer: 'A',
    ruleBasis: 'FRCP 56(d) allows a nonmovant by affidavit/declaration to seek deferral or denial for essential discovery.'
  },
  {
    id: 'CIV-07',
    subject: 'Civil Procedure',
    topic: 'FRCP 15(c) Relation Back of Amended Pleading',
    factPattern:
      'Plaintiff timely sues Store for slip-and-fall injuries occurring on March 1, 2024. After the 2-year statute of limitations expires on March 1, 2026, Plaintiff moves to amend the complaint to add a claim for negligent lighting arising out of the exact same March 1, 2024 slip-and-fall incident. Does the amendment relate back?',
    choices: {
      A: 'No, because any new legal theory added after the statute of limitations expires is time-barred.',
      B: 'Yes, under FRCP 15(c)(1)(B), because the amendment asserts a claim arising out of the same conduct, transaction, or occurrence set out in the original pleading.',
      C: 'Only if Store consents in writing.',
      D: 'Only if Plaintiff proves fraudulent concealment.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRCP 15(c)(1)(B) permits relation back when a new claim arises from the same conduct, transaction, or occurrence.'
  },

  // ===================== 2. CONSTITUTIONAL LAW (7) =====================
  {
    id: 'CON-01',
    subject: 'Constitutional Law',
    topic: 'Article III Standing — Generalized Grievance',
    factPattern:
      'A federal taxpayer who has suffered no personal financial or physical harm files suit in federal district court challenging a general Congressional appropriation funding a new highway research program, asserting only her interest as a U.S. citizen and taxpayer in seeing the Constitution obeyed. Should the court dismiss for lack of standing?',
    choices: {
      A: 'No, because every federal taxpayer has automatic standing to challenge any federal expenditure.',
      B: 'Yes, because a generalized grievance shared by all citizens or taxpayers fails Article III’s concrete, particularized injury-in-fact requirement (Lujan / Frothingham).',
      C: 'No, because highway funding affects interstate commerce.',
      D: 'Yes, but only if the dispute is moot.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Lujan v. Defenders of Wildlife (1992) & Frothingham v. Mellon: generalized taxpayer grievances lack Article III standing.'
  },
  {
    id: 'CON-02',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Brandenburg Incitement Standard',
    factPattern:
      'At a peaceful rally in a public park, a speaker declares, "Someday, if the government keeps raising taxes, citizens ought to rise up and overthrow it in the future!" No violence occurs or is imminent. The state prosecutes the speaker under a criminal syndicalism statute. Is the speech protected by the First Amendment?',
    choices: {
      A: 'No, because advocating illegal conduct is never protected.',
      B: 'Yes, because under Brandenburg v. Ohio, advocacy of illegal force is protected unless it is directed to inciting imminent lawless action AND is likely to incite or produce such action.',
      C: 'No, because political speech in public parks is subject only to rational basis review.',
      D: 'Yes, solely because the speaker did not use fighting words.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Brandenburg v. Ohio, 395 U.S. 444 (1969): advocacy protected unless directed to AND likely to produce imminent lawless action.'
  },
  {
    id: 'CON-03',
    subject: 'Constitutional Law',
    topic: 'First Amendment — Content-Based vs. Time-Place-Manner',
    factPattern:
      'A city ordinance bans all picketing on public sidewalks within 100 feet of any municipal building, EXCEPT peaceful labor picketing. A religious group challenges the ordinance. What level of scrutiny applies?',
    choices: {
      A: 'Rational basis review because sidewalks are owned by the city.',
      B: 'Intermediate scrutiny because the ordinance regulates only the location of speech.',
      C: 'Strict scrutiny, because exempting labor picketing makes the ordinance content-based in a traditional public forum, requiring narrow tailoring to a compelling government interest.',
      D: 'No scrutiny because the city may ban all sidewalk protests.'
    },
    correctAnswer: 'C',
    ruleBasis: 'Police Dept. of Chicago v. Mosley & Reed v. Town of Gilbert: content-based speech rules in public forums trigger strict scrutiny.'
  },
  {
    id: 'CON-04',
    subject: 'Constitutional Law',
    topic: 'Procedural Due Process — Mathews v. Eldridge Balancing',
    factPattern:
      'A state agency terminates a recipient’s statutory disability benefits without a pre-termination evidentiary hearing, though it provides written notice, an opportunity to submit written evidence beforehand, and a full post-termination evidentiary hearing with retroactive backpay. What test governs whether the procedure satisfies Due Process?',
    choices: {
      A: 'Strict scrutiny requiring a pre-termination jury trial in every benefits case.',
      B: 'The Mathews v. Eldridge three-factor balancing test weighing the private interest, risk of erroneous deprivation and value of additional safeguards, and the government’s fiscal/administrative burden.',
      C: 'Rational basis review deferring completely to agency convenience.',
      D: 'The Lemon v. Kurtzman test.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Mathews v. Eldridge, 424 U.S. 319 (1976) three-factor procedural due process balancing test.'
  },
  {
    id: 'CON-05',
    subject: 'Constitutional Law',
    topic: 'Dormant Commerce Clause — Market Participant Exception',
    factPattern:
      'A state owns and operates a state-run cement manufacturing plant. During a regional shortage, the state instructs its plant to sell cement exclusively to in-state residents before fulfilling out-of-state orders. An out-of-state buyer sues under the Dormant Commerce Clause. Who wins?',
    choices: {
      A: 'The out-of-state buyer, because facial discrimination against out-of-state commerce is always per se invalid.',
      B: 'The state, because under the Market Participant Exception (Reeves, Inc. v. Stake), a state acting as a direct buyer or seller in the marketplace—rather than as a market regulator—may favor its own citizens.',
      C: 'The out-of-state buyer, unless Congress expressly approved the cement plant.',
      D: 'The state, because the Commerce Clause does not apply to manufactured goods.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Reeves, Inc. v. Stake (1980): Dormant Commerce Clause does not restrict a state acting as a market participant.'
  },
  {
    id: 'CON-06',
    subject: 'Constitutional Law',
    topic: 'Equal Protection — Gender Classification (Intermediate Scrutiny)',
    factPattern:
      'A state law prohibits women from serving as state park rangers while permitting men to serve. A qualified female applicant challenges the law under the Fourteenth Amendment Equal Protection Clause. What standard must the state meet?',
    choices: {
      A: 'Rational basis review: the law is valid if rationally related to any conceivable legitimate interest.',
      B: 'Intermediate scrutiny: the state must show an exceedingly persuasive justification that the classification is substantially related to an important government objective.',
      C: 'Strict scrutiny: compelling interest only.',
      D: 'No scrutiny because public employment is a privilege, not a right.'
    },
    correctAnswer: 'B',
    ruleBasis: 'United States v. Virginia (VMI) (1996) & Craig v. Boren: gender classifications require intermediate scrutiny ("exceedingly persuasive justification").'
  },
  {
    id: 'CON-07',
    subject: 'Constitutional Law',
    topic: 'Fifth Amendment Takings — Lucas Total Economic Wipeout',
    factPattern:
      'A coastal state enacts a new environmental regulation barring an owner from building any habitable structure on his two oceanfront residential lots, reducing their economic value to zero without nuisance justification under background property law. Is the state required to pay just compensation?',
    choices: {
      A: 'No, because the state did not physically occupy the land.',
      B: 'Yes, because under Lucas v. South Carolina Coastal Council, a regulation that deprives an owner of ALL economically viable use of land is a per se regulatory taking requiring just compensation unless background nuisance principles already barred the use.',
      C: 'No, because environmental protection always overrides the Takings Clause.',
      D: 'Only if the regulation stays in effect for more than 20 years.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Lucas v. South Carolina Coastal Council, 505 U.S. 1003 (1992): 100% economic wipeout is a per se regulatory taking.'
  },

  // ===================== 3. CONTRACTS (7) =====================
  {
    id: 'K-01',
    subject: 'Contracts',
    topic: 'UCC § 2-205 Merchant’s Firm Offer',
    factPattern:
      'A lumber wholesaler sends a signed email to a builder stating: "We offer to sell you 1,000 cedar planks at $12 each. This offer is guaranteed to remain open for 30 days." No consideration is paid to keep the offer open. Ten days later, lumber prices surge and the wholesaler emails a revocation. Five days after that, the builder accepts. Is there a binding contract?',
    choices: {
      A: 'No, because an option contract is always revocable without consideration.',
      B: 'Yes, because under UCC § 2-205, a merchant’s signed written offer to buy or sell goods assuring it will be held open is irrevocable for the stated time (up to 3 months) even without consideration.',
      C: 'No, because the offer exceeded $500 and required notarization.',
      D: 'Yes, solely because the builder relied on the email.'
    },
    correctAnswer: 'B',
    ruleBasis: 'UCC § 2-205 Merchant’s Firm Offer Rule: signed writing by a merchant giving assurance offer stays open is irrevocable without consideration (max 3 months).'
  },
  {
    id: 'K-02',
    subject: 'Contracts',
    topic: 'UCC § 2-207 Battle of the Forms (Between Merchants)',
    factPattern:
      'Buyer (a hardware retailer) sends a purchase order to Seller (a tool manufacturer) for 500 drills at $40 each. Seller promptly sends back an acknowledgment form confirming 500 drills at $40 each, but adds a new boilerplate clause requiring mandatory arbitration of all disputes. Buyer never objects. Under UCC § 2-207, is a contract formed and does the arbitration clause become part of it?',
    choices: {
      A: 'No contract is formed because Seller’s acknowledgment was a counteroffer under the mirror-image rule.',
      B: 'A contract is formed, and the additional term automatically becomes part of it unless it materially alters the contract (or Buyer objects / offer limits acceptance); courts generally treat an unexpected arbitration clause as a material alteration excluded absent express assent.',
      C: 'A contract is formed only when the drills are physically delivered.',
      D: 'All additional terms in a seller’s acknowledgment are void even if non-material.'
    },
    correctAnswer: 'B',
    ruleBasis: 'UCC § 2-207(1)-(2): definite expression of acceptance forms a contract; between merchants, additional terms drop out if they materially alter the deal.'
  },
  {
    id: 'K-03',
    subject: 'Contracts',
    topic: 'Common Law Pre-Existing Duty vs. UCC Good-Faith Modification',
    factPattern:
      'Supplier agrees to deliver 2,000 custom steel bolts to Manufacturer for $10,000. After steel tariffs spike, both parties orally agree in good faith to modify the price to $11,500—no new consideration is given by Supplier, and the contract does not prohibit oral modification. Under UCC Article 2, is the price modification unenforceable for lack of consideration?',
    choices: {
      A: 'Yes, because the pre-existing duty rule voids any contract modification lacking new consideration.',
      B: 'No, because under UCC § 2-209(1), a good-faith modification of a contract for the sale of goods needs NO consideration to be binding (though Statute of Frauds writing requirements still apply if the modified contract is >= $500).',
      C: 'No, because all oral modifications of any contract are always enforceable.',
      D: 'Yes, because tariffs are never a valid reason to modify price.'
    },
    correctAnswer: 'B',
    ruleBasis: 'UCC § 2-209(1) abolishes the pre-existing duty rule for good-faith modifications of goods contracts.'
  },
  {
    id: 'K-04',
    subject: 'Contracts',
    topic: 'Mailbox Rule & Option Contracts',
    factPattern:
      'Owner grants Buyer a valid paid 30-day option to purchase Blackacre for $300,000, expiring on June 30. On June 29, Buyer mails a signed written acceptance, which arrives at Owner’s office on July 2. Is the option validly exercised?',
    choices: {
      A: 'Yes, because under the Mailbox Rule, acceptance is effective upon dispatch on June 29.',
      B: 'No, because the Mailbox Rule does NOT apply to option contracts; an acceptance under an option contract is effective only upon RECEIPT by the offeror before the option expires.',
      C: 'Yes, because Owner had not yet sold Blackacre to anyone else.',
      D: 'No, solely because real estate acceptances must be delivered by sheriff.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts § 63(b): acceptance under an option contract is operative only upon receipt.'
  },
  {
    id: 'K-05',
    subject: 'Contracts',
    topic: 'Hadley v. Baxendale — Foreseeability of Consequential Damages',
    factPattern:
      'A bakery hires a courier for $50 to deliver a replacement oven thermostat by Tuesday, without telling the courier that the bakery has no spare thermostat and will lose a $40,000 wedding catering contract if delivery is late. The courier delivers the thermostat on Thursday. Can the bakery recover the $40,000 lost catering profit as consequential damages?',
    choices: {
      A: 'Yes, because the courier’s breach was the but-for cause of the $40,000 loss.',
      B: 'No, because under Hadley v. Baxendale, consequential damages are recoverable only if they were reasonably foreseeable to the breaching party at the time of contract formation based on ordinary course or special circumstances communicated to the breaching party.',
      C: 'Yes, because consequential damages are always recoverable in commercial contracts.',
      D: 'No, because damages in contract are strictly capped at the $50 contract price.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Hadley v. Baxendale (1854): consequential damages require foreseeability at contract formation.'
  },
  {
    id: 'K-06',
    subject: 'Contracts',
    topic: 'Statute of Frauds — One-Year Provision',
    factPattern:
      'On January 1, Company orally hires Consultant "for the rest of Consultant’s lifetime" at $100,000 per year. Two years later, Company fires Consultant without cause and raises the Statute of Frauds as a defense, arguing the contract could not be performed within one year. Does the Statute of Frauds bar enforcement?',
    choices: {
      A: 'Yes, because Consultant actually worked for more than one year.',
      B: 'No, because a lifetime contract is theoretically capable of full performance within one year (if the employee dies within one year), so it falls OUTSIDE the Statute of Frauds one-year prong.',
      C: 'Yes, because all employment contracts exceeding $500 must be in writing.',
      D: 'Yes, unless Consultant paid a deposit.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts § 130: lifetime contracts can be fully performed within 1 year upon death, so SOF does not apply.'
  },
  {
    id: 'K-07',
    subject: 'Contracts',
    topic: 'Anticipatory Repudiation & Retraction',
    factPattern:
      'On March 1, Builder contracts to construct a warehouse for Owner starting May 1. On April 1, Builder unambiguously emails Owner: "I will not build your warehouse under any circumstances." On April 3, before Owner hires another builder or files suit, Builder emails: "I retract my April 1 email and will start May 1 as agreed." Is Builder’s retraction effective?',
    choices: {
      A: 'No, because an anticipatory repudiation is irrevocable once sent.',
      B: 'Yes, because a repudiating party may retract an anticipatory repudiation at any time before performance is due UNLESS the other party has already materially changed position in reliance, filed suit, or indicated it considers the repudiation final.',
      C: 'Only if Builder pays a 10% penalty.',
      D: 'No, because email retractions are invalid.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Contracts § 256 & UCC § 2-611: retraction is valid prior to reliance, suit, or notice treating repudiation as final.'
  },

  // ===================== 4. CRIMINAL LAW & PROCEDURE (7) =====================
  {
    id: 'CRIM-01',
    subject: 'Criminal Law & Procedure',
    topic: 'Fourth Amendment — Riley v. California Cell Phone Search',
    factPattern:
      'Police lawfully arrest a suspect for driving with a suspended license and seize a smartphone from his pocket during a search incident to lawful arrest. Without a warrant or any exigent circumstances, an officer unlocks the phone and scrolls through text messages and photos, finding evidence of a burglary. Should the cell phone evidence be suppressed?',
    choices: {
      A: 'No, because anything in an arrestee’s pockets may be thoroughly searched incident to lawful arrest.',
      B: 'Yes, because under Riley v. California, police may seize a cell phone incident to arrest to prevent destruction, but generally MUST obtain a warrant before searching its digital contents absent exigent circumstances.',
      C: 'No, because the automobile exception applies whenever a suspect was driving.',
      D: 'Only if the suspect was not given Miranda warnings first.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Riley v. California, 573 U.S. 373 (2014): warrant required to search digital data on a cell phone seized incident to arrest.'
  },
  {
    id: 'CRIM-02',
    subject: 'Criminal Law & Procedure',
    topic: 'Fifth Amendment — Edwards v. Arizona Right to Counsel',
    factPattern:
      'After being arrested for robbery and given Miranda warnings, Suspect clearly states, "I want a lawyer before answering any questions." Interrogation stops. Two hours later, a different detective approaches Suspect in his cell, gives fresh Miranda warnings, and asks about an unrelated burglary. Suspect confesses without a lawyer present. Is the confession admissible in the prosecution’s case-in-chief?',
    choices: {
      A: 'Yes, because the second detective gave fresh Miranda warnings and asked about a different crime.',
      B: 'No, because under Edwards v. Arizona and Arizona v. Roberson, once a suspect invokes the Fifth Amendment Miranda right to counsel, police may NOT reinitiate custodial interrogation on ANY offense without counsel present (unless the suspect reinitiates or there is a 14-day break in custody).',
      C: 'Yes, because the Fifth Amendment right to counsel is offense-specific.',
      D: 'Only if the confession was voluntary.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Edwards v. Arizona (1981) & Arizona v. Roberson (1988): Miranda right to counsel is NOT offense-specific; police cannot reinitiate.'
  },
  {
    id: 'CRIM-03',
    subject: 'Criminal Law & Procedure',
    topic: 'Fourth Amendment — Carpenter Cell-Site Location Information (CSLI)',
    factPattern:
      'Without obtaining a warrant supported by probable cause, federal agents obtain 30 days of historical cell-site location information (CSLI) from a suspect’s wireless carrier using only a subpoena based on reasonable grounds. Under Supreme Court precedent, did this violate the Fourth Amendment?',
    choices: {
      A: 'No, because under the third-party doctrine, cell phone users voluntarily share location data with their wireless carrier.',
      B: 'Yes, because under Carpenter v. United States, acquiring historical CSLI (7+ days) is a Fourth Amendment search that generally requires a warrant supported by probable cause.',
      C: 'No, because historical business records never require a warrant.',
      D: 'Only if the suspect turned off GPS.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Carpenter v. United States, 585 U.S. 296 (2018): warrant required for historical CSLI.'
  },
  {
    id: 'CRIM-04',
    subject: 'Criminal Law & Procedure',
    topic: 'Sixth Amendment Right to Counsel — Offense-Specific Attachment',
    factPattern:
      'Defendant is formally indicted for Armed Robbery and retains counsel. While Defendant is released on bail, an undercover informant records Defendant bragging about an uncharged Tax Fraud scheme completely unrelated to the robbery. Does using the recording at Defendant’s subsequent Tax Fraud trial violate the Sixth Amendment right to counsel?',
    choices: {
      A: 'Yes, because once a defendant hires counsel for any crime, police may never use an undercover informant.',
      B: 'No, because the Sixth Amendment right to counsel is offense-specific and attaches only to formally charged offenses (not uncharged, distinct crimes).',
      C: 'Yes, because Defendant was not given Miranda warnings by the informant.',
      D: 'Yes, under Edwards v. Arizona.'
    },
    correctAnswer: 'B',
    ruleBasis: 'McNeil v. Wisconsin & Texas v. Cobb: Sixth Amendment right to counsel is strictly offense-specific.'
  },
  {
    id: 'CRIM-05',
    subject: 'Criminal Law & Procedure',
    topic: 'Attempt — Specific Intent Requirement',
    factPattern:
      'Defendant recklessly fires a gun into an occupied apartment building not intending to kill anyone, but acting with extreme indifference to human life. Miraculously, no one is hit. Can Defendant be convicted of Attempted Murder?',
    choices: {
      A: 'Yes, because depraved-heart recklessness is sufficient malice for murder, so it suffices for attempted murder.',
      B: 'No, because Attempt is a specific-intent crime: Attempted Murder requires a specific intent to kill, even though completed murder can be proven via depraved-heart recklessness.',
      C: 'Yes, under the felony-murder rule.',
      D: 'Yes, if the prosecutor proves gross negligence.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Common law & MPC: Attempted Murder requires specific intent to kill; reckless/depraved-heart mens rea is insufficient.'
  },
  {
    id: 'CRIM-06',
    subject: 'Criminal Law & Procedure',
    topic: 'Conspiracy — Pinkerton Vicarious Liability & Withdrawal',
    factPattern:
      'Alice and Bob conspire to rob a bank. The night before the robbery, Alice calls Bob and says, "I’m out, don’t do it," and stays home, but does not notify the police. The next morning, Bob robs the bank and shoots a guard during the getaway. Under common law / Pinkerton liability, is Alice guilty of the conspiracy AND the bank robbery?',
    choices: {
      A: 'Neither, because Alice withdrew before the robbery occurred.',
      B: 'Guilty of the conspiracy (withdrawal is never a defense to a completed conspiracy once an overt act occurs), but NOT guilty of the subsequent bank robbery or shooting if her timely affirmative withdrawal was effectively communicated to Bob before the robbery.',
      C: 'Guilty of both the conspiracy and the shooting because she did not call the police.',
      D: 'Not guilty of conspiracy because the robbery merged into the conspiracy.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Common law conspiracy does not merge; affirmative communicated withdrawal cuts off Pinkerton liability for future substantive crimes (though not the conspiracy itself).'
  },
  {
    id: 'CRIM-07',
    subject: 'Criminal Law & Procedure',
    topic: 'Voluntary Manslaughter — Adequate Provocation & Cooling Time',
    factPattern:
      'Husband discovers his spouse committing adultery on Monday morning. He leaves, calmly works his full shift Monday and Tuesday, buys a firearm on Wednesday, and fatally shoots the lover on Thursday afternoon. Can Husband mitigate murder to voluntary manslaughter based on heat-of-passion provocation?',
    choices: {
      A: 'Yes, because discovering adultery is classic adequate provocation.',
      B: 'No, because voluntary manslaughter requires that the killing occur in the sudden heat of passion BEFORE a reasonable person would have had adequate time to cool off; a 3-day lapse defeats mitigation.',
      C: 'Yes, if Husband subjectively remained angry on Thursday.',
      D: 'Only if the jurisdiction follows the Model Penal Code.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Common law voluntary manslaughter requires both objective adequate provocation AND lack of reasonable cooling-off time.'
  },

  // ===================== 5. EVIDENCE (7) =====================
  {
    id: 'EV-01',
    subject: 'Evidence',
    topic: 'FRE 407 Subsequent Remedial Measures',
    factPattern:
      'After Plaintiff slips on a wet grocery store tile, Store replaces the tile with non-slip flooring the next week. At trial, Store concedes it owned and controlled the floor and that non-slip tile was feasible, but disputes negligence. Plaintiff offers evidence of the new non-slip tile to prove the old floor was negligently maintained. Is the evidence admissible?',
    choices: {
      A: 'Yes, because it is highly relevant to show the old tile was unsafe.',
      B: 'No, because under FRE 407, subsequent remedial measures are inadmissible to prove negligence or culpable conduct, and ownership/control/feasibility are not disputed.',
      C: 'Yes, as an opposing party statement under FRE 801(d)(2).',
      D: 'Yes, because FRE 407 applies only to product recalls.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRE 407 bars subsequent remedial measures to prove negligence, culpable conduct, or defect when ownership/control/feasibility are undisputed.'
  },
  {
    id: 'EV-02',
    subject: 'Evidence',
    topic: 'FRE 801(d)(2) Opposing Party Statement (Non-Hearsay)',
    factPattern:
      'At a civil car-crash trial, Plaintiff calls a bystander to testify that immediately after the collision, Defendant stepped out of his car and said, "I’m so sorry, I was texting and ran the red light." Defendant objects on hearsay grounds. How should the judge rule?',
    choices: {
      A: 'Sustain, because it is an out-of-court statement offered for its truth and Defendant is available to testify.',
      B: 'Overrule, because under FRE 801(d)(2)(A), a statement made by and offered against an opposing party is defined as non-hearsay and is admissible without needing unavailability.',
      C: 'Sustain, unless the statement was made under oath.',
      D: 'Overrule only if Plaintiff proves it was a business record.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRE 801(d)(2)(A): opposing party’s own statement offered against that party is non-hearsay.'
  },
  {
    id: 'EV-03',
    subject: 'Evidence',
    topic: 'FRE 803(6) & FRE 805 Double Hearsay (Bystander in Police/Business Report)',
    factPattern:
      'At a civil trial, Plaintiff offers a properly authenticated store incident report kept in the regular course of business under FRE 803(6). The report quotes an unidentified bystander who told the store manager, "The blue truck was speeding at 60 mph." Defendant objects to the bystander’s quote. Is the bystander’s quote admissible under FRE 803(6)?',
    choices: {
      A: 'Yes, because once a document qualifies as a business record under FRE 803(6), every statement written inside it is automatically admissible.',
      B: 'No, because this is double hearsay (FRE 805): the bystander had NO business duty to report to the store, so the bystander’s embedded statement is inadmissible unless it independently satisfies another hearsay exception (such as excited utterance or present sense impression).',
      C: 'Yes, because store managers have a duty to record witness statements.',
      D: 'No, solely because business records are never admissible in civil trials.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRE 805 & FRE 803(6) (Johnson v. Lutz): outsider/bystander statements inside a business record require an independent hearsay exception.'
  },
  {
    id: 'EV-04',
    subject: 'Evidence',
    topic: 'Sixth Amendment Confrontation Clause — Crawford v. Washington',
    factPattern:
      'In a criminal assault trial, the prosecutor offers a signed, notarized witness affidavit given to police detectives at the station two days after the incident, identifying Defendant as the attacker. The witness has moved abroad and refuses to return, and Defendant never had a prior opportunity to cross-examine the witness. Is the affidavit admissible?',
    choices: {
      A: 'Yes, if it qualifies as a statement against interest or residual hearsay.',
      B: 'No, because under Crawford v. Washington, the Sixth Amendment Confrontation Clause bars testimonial hearsay against a criminal defendant unless the declarant is unavailable AND the defendant had a prior opportunity for cross-examination.',
      C: 'Yes, because notarized statements carry strong indicia of reliability.',
      D: 'Only if the trial judge finds the affidavit trustworthy.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Crawford v. Washington, 541 U.S. 36 (2004): testimonial hearsay barred absent unavailability + prior opportunity to cross-examine.'
  },
  {
    id: 'EV-05',
    subject: 'Evidence',
    topic: 'FRE 609(a)(2) Impeachment by Crime of Dishonesty',
    factPattern:
      'In a civil contract trial, Defendant testifies. To impeach Defendant’s character for truthfulness, Plaintiff offers a certified record showing Defendant was convicted 3 years ago of misdemeanor perjury (a crime requiring proof of a dishonest act or false statement). Defendant argues the court must exclude it under FRE 403 as unfairly prejudicial. How must the judge rule?',
    choices: {
      A: 'Exclude it because misdemeanor convictions are never admissible under FRE 609.',
      B: 'Admit it, because under FRE 609(a)(2), any conviction (felony or misdemeanor) within 10 years whose elements require proving a dishonest act or false statement MUST be admitted—the judge has no FRE 403 balancing discretion to exclude it.',
      C: 'Exclude it unless Plaintiff gives 30 days advance notice.',
      D: 'Admit it only if the probative value substantially outweighs prejudice.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRE 609(a)(2): crimes of dishonesty/false statement (crimen falsi) within 10 years are mandatorily admissible without Rule 403 balancing.'
  },
  {
    id: 'EV-06',
    subject: 'Evidence',
    topic: 'FRE 404(b) MIMIC — Prior Bad Acts for Non-Propensity Purpose',
    factPattern:
      'Defendant is on trial for intentionally burning down his insured warehouse. Defendant claims the fire was an accident caused by faulty wiring. The prosecution offers evidence that two other warehouses owned by Defendant burned down under identical suspicious gasoline-accelerant circumstances in the prior two years. Is this evidence admissible under FRE 404(b)?',
    choices: {
      A: 'No, because FRE 404(b) strictly bans all evidence of uncharged prior acts.',
      B: 'Yes, under FRE 404(b)(2), prior acts are admissible for a non-propensity purpose—here, proving absence of mistake or lack of accident and intent—subject to FRE 403 balancing and a limiting instruction.',
      C: 'Yes, to prove Defendant has a criminal propensity for arson.',
      D: 'Only if Defendant was convicted of arson for the prior fires.'
    },
    correctAnswer: 'B',
    ruleBasis: 'FRE 404(b)(2) permits prior bad acts for MIMIC purposes (motive, intent, absence of mistake/accident).'
  },
  {
    id: 'EV-07',
    subject: 'Evidence',
    topic: 'Attorney-Client Privilege — Upjohn Corporate Scope',
    factPattern:
      'Following a safety incident, Corp’s outside counsel confidentially interviews a mid-level warehouse supervisor at the direction of Corp’s General Counsel to gather facts needed to provide legal advice to Corp about potential litigation. In discovery, Plaintiff moves to compel the interview notes, arguing the supervisor is not part of Corp’s senior "control group." Under federal law (Upjohn), are the communications privileged?',
    choices: {
      A: 'No, because federal law limits corporate attorney-client privilege strictly to the C-suite control group.',
      B: 'Yes, because under Upjohn Co. v. United States, federal corporate attorney-client privilege protects confidential communications between counsel and mid/lower-level employees made at management’s direction within the scope of their corporate duties to enable counsel to provide legal advice to the corporation.',
      C: 'No, because factual interviews are never privileged.',
      D: 'Only if the supervisor is personally named as a defendant.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Upjohn Co. v. United States, 449 U.S. 383 (1981) rejects the narrow control-group test in federal law.'
  },

  // ===================== 6. REAL PROPERTY (7) =====================
  {
    id: 'PROP-01',
    subject: 'Real Property',
    topic: 'Recording Acts — Notice vs. Race-Notice Statute',
    factPattern:
      'Owner conveys Greenacre to Alice on May 1; Alice does not record. On May 10, Owner conveys Greenacre to Bob, a bona fide purchaser for value with NO notice of Alice’s deed. On May 12, Alice records her deed. On May 15, Bob records his deed. In a pure NOTICE jurisdiction, who owns Greenacre?',
    choices: {
      A: 'Alice, because she recorded first on May 12.',
      B: 'Bob, because in a pure Notice jurisdiction, a subsequent bona fide purchaser for value without notice at the time of conveyance prevails over a prior unrecorded grantee even if the prior grantee records first.',
      C: 'Alice, because her deed was executed first.',
      D: 'Alice and Bob as tenants in common.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Pure Notice recording statute protects a subsequent BFP without notice at conveyance regardless of who records first (unlike Race-Notice).'
  },
  {
    id: 'PROP-02',
    subject: 'Real Property',
    topic: 'Joint Tenancy — Severance by Inter Vivos Conveyance',
    factPattern:
      'Alice, Bob, and Carol own Blackacre as joint tenants with right of survivorship. Alice conveys her one-third interest to Dan by deed, and then Bob dies leaving a will devising all his property to Eve. Who owns Blackacre and in what shares?',
    choices: {
      A: 'Carol owns 2/3 and Dan owns 1/3 as tenants in common (Alice’s conveyance severed her 1/3 into a tenancy in common held by Dan, while Bob and Carol remained joint tenants as to 2/3 so Carol took Bob’s 1/3 by survivorship over Eve).',
      B: 'Dan, Carol, and Eve each own 1/3 as tenants in common.',
      C: 'Carol owns 100% by right of survivorship.',
      D: 'Dan owns 1/3, Carol owns 1/3, and Eve owns 1/3 as joint tenants.'
    },
    correctAnswer: 'A',
    ruleBasis: 'Inter vivos conveyance by 1 of 3 joint tenants severs only that 1/3 share; remaining 2/3 stays in joint tenancy with survivorship.'
  },
  {
    id: 'PROP-03',
    subject: 'Real Property',
    topic: 'Adverse Possession — Permission Defeats Hostility',
    factPattern:
      'Neighbor asks Owner for permission to farm a 2-acre strip of Owner’s land. Owner agrees in writing. Neighbor openly and continuously farms the strip for 25 years (exceeding the 10-year statutory period) without ever revoking permission or giving notice of an adverse claim. Has Neighbor acquired title by adverse possession?',
    choices: {
      A: 'Yes, because 25 years of continuous open farming exceeds the statutory period.',
      B: 'No, because possession with the owner’s permission is NOT hostile/adverse, and permissive use never ripens into adverse possession unless the possessor clearly repudiates permission and gives notice of an adverse claim.',
      C: 'Yes, because farming is an actual exclusive use.',
      D: 'Only if Neighbor paid property taxes.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Adverse possession requires hostile/non-permissive use; permissive entry stays permissive until clear repudiation.'
  },
  {
    id: 'PROP-04',
    subject: 'Real Property',
    topic: 'Implied Warranty of Habitability — Residential Lease Remedies',
    factPattern:
      'During winter, the furnace in Tenant’s residential apartment breaks, dropping indoor temperatures to 40°F. Tenant promptly notifies Landlord, who refuses to fix it for three weeks. Tenant stays in the apartment using space heaters and withholds rent. In most jurisdictions, what is Tenant’s legal right under the Implied Warranty of Habitability?',
    choices: {
      A: 'Tenant must vacate immediately to claim any remedy because staying waives habitability.',
      B: 'Tenant does NOT have to vacate; under the Implied Warranty of Habitability, Tenant may stay and withhold/abate rent, repair-and-deduct, or sue for damages (unlike Constructive Eviction, which requires vacating).',
      C: 'Tenant has no remedy because leases are governed by caveat emptor.',
      D: 'Landlord may immediately evict Tenant for withholding rent.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Implied Warranty of Habitability (residential leases) allows rent withholding/abatement or repair-and-deduct WITHOUT vacating.'
  },
  {
    id: 'PROP-05',
    subject: 'Real Property',
    topic: 'Easement Termination by Merger',
    factPattern:
      'Lot A holds an appurtenant easement to drive across neighboring Lot B. Owner of Lot A buys Lot B in fee simple, uniting complete ownership of both lots in one person. Two years later, Owner sells Lot B to Buyer without mentioning any easement in the deed. Does the old easement automatically revive?',
    choices: {
      A: 'Yes, because appurtenant easements run with the land forever.',
      B: 'No, because unity of title to both the dominant and servient estates extinguished the easement by merger, and a subsequent severance does NOT automatically revive it unless newly created (expressly or by implication/necessity).',
      C: 'Yes, unless Owner recorded a formal release of easement.',
      D: 'Only if Buyer had actual notice of the old driveway.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Doctrine of Merger extinguishes an easement when dominant and servient estates come into common fee-simple ownership.'
  },
  {
    id: 'PROP-06',
    subject: 'Real Property',
    topic: 'Landlord-Tenant — Assignment vs. Sublease Privity',
    factPattern:
      'Tenant signs a 3-year commercial lease with Landlord, then transfers the ENTIRE remaining 2 years of the lease term to Assignee (retaining no reversionary interest). Assignee fails to pay rent for 3 months. Can Landlord sue Assignee directly for the unpaid rent?',
    choices: {
      A: 'No, because Assignee never signed a contract with Landlord.',
      B: 'Yes, because transferring the entire remaining lease term is an ASSIGNMENT (not a sublease), which creates privity of estate between Landlord and Assignee, making Assignee directly liable to Landlord for rent.',
      C: 'No, Landlord may sue only the original Tenant.',
      D: 'Only if Assignee expressly assumed the lease in writing.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Assignment transfers entire remaining term -> privity of estate between Landlord and Assignee -> Assignee liable for covenants running with land (rent).'
  },
  {
    id: 'PROP-07',
    subject: 'Real Property',
    topic: 'Mortgages — Foreclosure Effect on Junior vs. Senior Liens',
    factPattern:
      'Whiteacre is subject to a first-priority $200,000 mortgage held by Bank 1 and a second-priority $50,000 mortgage held by Bank 2. Owner defaults on Bank 2’s junior mortgage, and Bank 2 forecloses. Buyer purchases Whiteacre at Bank 2’s foreclosure sale for $60,000. What happens to Bank 1’s $200,000 senior mortgage?',
    choices: {
      A: 'Bank 1’s mortgage is wiped out by the foreclosure sale.',
      B: 'Bank 1’s senior mortgage SURVIVES unaffected and remains attached to Whiteacre; Buyer takes title subject to Bank 1’s $200,000 lien.',
      C: 'Bank 1 must be paid $200,000 out of the $60,000 sale proceeds before Bank 2 gets anything.',
      D: 'Bank 1’s mortgage is reduced to $60,000.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Foreclosure of a junior lien wipes out inferior liens only; senior liens remain intact on the property.'
  },

  // ===================== 7. TORTS (7) =====================
  {
    id: 'TORT-01',
    subject: 'Torts',
    topic: 'Eggshell Skull Rule (Thin-Skull Plaintiff)',
    factPattern:
      'Driver negligently rear-ends Pedestrian at 5 mph—an impact that would normally cause only a minor bruise. Unbeknownst to Driver, Pedestrian has a rare congenital bone disorder, causing Pedestrian’s spine to fracture and resulting in $250,000 in medical bills. Is Driver liable for the full $250,000?',
    choices: {
      A: 'No, because $250,000 in damages was completely unforeseeable from a 5 mph bump.',
      B: 'Yes, because under the Eggshell Skull Rule, a tortfeasor takes the plaintiff as they find them and is liable for the full extent of physical injury even if unforeseeably severe due to a pre-existing condition.',
      C: 'No, Driver is liable only for the cost of treating a normal bruise.',
      D: 'Only if Driver acted recklessly.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Eggshell Skull Rule: once physical injury is foreseeable, defendant is liable for full extent of harm regardless of pre-existing vulnerability.'
  },
  {
    id: 'TORT-02',
    subject: 'Torts',
    topic: 'Comparative Fault — Pure vs. Modified 51% vs. Contributory',
    factPattern:
      'In a negligence lawsuit in a Modified Comparative Fault (51% bar) jurisdiction, the jury finds Plaintiff suffered $100,000 in damages and assigns 50% fault to Plaintiff and 50% fault to Defendant. How much does Plaintiff recover?',
    choices: {
      A: '$0, because Plaintiff was at least 50% at fault.',
      B: '$50,000, because under the 51% modified comparative fault rule, a plaintiff recovers reduced damages so long as their fault is NOT greater than 50% (barred only at 51%+).',
      C: '$100,000, because Defendant was equally negligent.',
      D: '$0, under pure contributory negligence.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Modified 51% bar allows recovery at <=50% fault (reduced by fault %) and bars recovery only at >50% (51%+).'
  },
  {
    id: 'TORT-03',
    subject: 'Torts',
    topic: 'Strict Products Liability — Commercial Seller Requirement',
    factPattern:
      'Homeowner sells his used lawnmower at a weekend garage sale to Neighbor. Unknown to Homeowner, the lawnmower had a latent manufacturing defect in its blade guard that injures Neighbor. Neighbor sues Homeowner under Strict Products Liability. Who wins?',
    choices: {
      A: 'Neighbor, because strict liability applies to anyone who sells a defective product.',
      B: 'Homeowner, because Strict Products Liability applies ONLY to commercial suppliers/merchants regularly engaged in the business of selling that type of product—not casual one-time garage-sale sellers.',
      C: 'Neighbor, unless Homeowner posted a written disclaimer.',
      D: 'Homeowner, solely because the lawnmower was used.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Restatement (Second) of Torts § 402A: Strict Products Liability requires defendant to be a commercial seller in the business of selling such products.'
  },
  {
    id: 'TORT-04',
    subject: 'Torts',
    topic: 'Defamation — New York Times v. Sullivan Actual Malice',
    factPattern:
      'A newspaper negligently publishes a false article claiming that a sitting U.S. Senator accepted an illegal bribe, failing to double-check a tip from an unreliable source, though the reporter genuinely believed the tip was true. The Senator sues for defamation. Can the Senator prevail?',
    choices: {
      A: 'Yes, because falsely accusing someone of a crime is defamation per se requiring no proof of fault.',
      B: 'No, because under New York Times Co. v. Sullivan, a public official must prove by clear and convincing evidence that the defendant published with ACTUAL MALICE (knowledge of falsity or reckless disregard for the truth)—mere negligence is insufficient.',
      C: 'Yes, because newspapers are strictly liable for factual errors.',
      D: 'Only if the Senator proves special economic damages.'
    },
    correctAnswer: 'B',
    ruleBasis: 'New York Times Co. v. Sullivan, 376 U.S. 254 (1964): public officials must prove actual malice (knowledge or reckless disregard of falsity).'
  },
  {
    id: 'TORT-05',
    subject: 'Torts',
    topic: 'Respondeat Superior — Frolic vs. Detour',
    factPattern:
      'Delivery Driver works for Courier Co. While driving her normal route, she makes a 2-block detour to grab a cup of coffee and negligently strikes a cyclist. Is Courier Co. vicariously liable under Respondeat Superior?',
    choices: {
      A: 'No, because buying coffee is strictly a personal errand.',
      B: 'Yes, because a minor, foreseeable geographic and temporal deviation (a "detour") remains within the scope of employment, unlike a major independent departure (a "frolic").',
      C: 'No, unless Courier Co. negligently hired the driver.',
      D: 'Only if Courier Co. paid for the coffee.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Respondeat Superior: employers remain vicariously liable for minor employee "detours," though not major "frolics."'
  },
  {
    id: 'TORT-06',
    subject: 'Torts',
    topic: 'Intentional Torts — Transferred Intent',
    factPattern:
      'Intending only to punch Rival, Defendant swings his fist, misses Rival completely, and accidentally strikes Innocent Bystander in the jaw. Bystander sues Defendant for Battery. Is Defendant liable for Battery?',
    choices: {
      A: 'No, because Defendant had no intent to touch Bystander; Bystander may sue only for negligence.',
      B: 'Yes, because under the doctrine of Transferred Intent, intent to commit Battery (or Assault) against one person transfers to any unintended victim actually struck.',
      C: 'No, unless Bystander saw the punch coming.',
      D: 'Only if Rival was also injured.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Transferred Intent applies across Battery, Assault, False Imprisonment, Trespass to Land, and Trespass to Chattels.'
  },
  {
    id: 'TORT-07',
    subject: 'Torts',
    topic: 'Res Ipsa Loquitur — Inference of Negligence',
    factPattern:
      'While walking past Warehouse, Pedestrian is struck on the head by a heavy barrel of flour that falls directly from a second-story loading window owned and exclusively controlled by Warehouse. Pedestrian has no direct proof of what caused the barrel to fall. Can Pedestrian reach the jury on breach of duty?',
    choices: {
      A: 'No, because without direct eyewitness proof of a negligent act, Plaintiff fails to establish a prima facie case.',
      B: 'Yes, under Res Ipsa Loquitur, because the accident is of a kind that ordinarily does not occur absent negligence and other responsible causes are sufficiently eliminated by Warehouse’s exclusive control.',
      C: 'Yes, because Warehouse is strictly liable for all falling objects.',
      D: 'No, unless Pedestrian proves a statutory safety violation.'
    },
    correctAnswer: 'B',
    ruleBasis: 'Res Ipsa Loquitur (Byrne v. Boadle): permits jury inference of breach when event ordinarily implies negligence and instrumentality was in defendant’s control.'
  },
  ...MBE_EXPANDED_CIVIL_CONST_CONTRACTS,
  ...MBE_EXPANDED_CRIM_EVID,
  ...MBE_EXPANDED_PROP_TORTS
];
