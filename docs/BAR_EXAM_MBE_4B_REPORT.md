# DocketKit Multistate Bar Exam (MBE) Simulation Report — `qwen3.5:4b`

- **Date:** 2027-01-01T15:06:10.992Z
- **Benchmark:** 196 Clean-Room MBE Multiple-Choice Questions across all **7 Official NCBE MBE Subjects** (28 Qs/subject)
- **Model:** Local Ollama `qwen3.5:4b` (`think=false`, $0.00 cloud cost)
- **Reference U.S. Bar Exam Passing Threshold:** **~67%** raw MBE accuracy (≈ 135–140 scaled MBE out of 200)

## Headline Result: Can a Small 4B Model Pass the MBE Bar Exam?

| Mode | Score | Accuracy | MBE Bar Status (≥67%) | Avg Latency / Q |
|---|---:|---:|---|---:|
| **Raw `qwen3.5:4b` (No Harness)** | 189 / 196 | **96.4%** | ✅ PASS | 619 ms |
| **DocketKit Grounded Harness (`qwen3.5:4b`)** | 190 / 196 | **96.9%** (+0.5 pts) | ✅ PASS | 744 ms |

## Breakdown Across All 7 Official NCBE MBE Subjects

| NCBE MBE Subject | Raw `qwen3.5:4b` | DocketKit Harness `qwen3.5:4b` | Delta |
|---|---:|---:|---:|
| **Civil Procedure** | 25/28 (89%) | **28/28 (100%)** | +11% |
| **Constitutional Law** | 27/28 (96%) | **27/28 (96%)** | +0% |
| **Contracts** | 28/28 (100%) | **28/28 (100%)** | +0% |
| **Criminal Law & Procedure** | 28/28 (100%) | **27/28 (96%)** | -4% |
| **Evidence** | 27/28 (96%) | **27/28 (96%)** | +0% |
| **Real Property** | 26/28 (93%) | **26/28 (93%)** | +0% |
| **Torts** | 28/28 (100%) | **27/28 (96%)** | -4% |

## Per-Question Audit

| ID | Subject | Topic | Correct | Raw | Harness | Grounded Cues |
|---|---|---|---|---|---|---:|
| CIV-01 | Civil Procedure | 28 U.S.C. § 1332 Diversity — Exact $75,000 & LLC Citizenship | B | ❌ (D) | ✅ | 10 |
| CIV-02 | Civil Procedure | 28 U.S.C. § 1441(b)(2) Forum-Defendant Rule on Removal | B | ✅ | ✅ | 4 |
| CIV-03 | Civil Procedure | FRCP 12(h)(1) Waiver of Personal Jurisdiction Defense | C | ❌ (D) | ✅ | 4 |
| CIV-04 | Civil Procedure | FRCP 50(a)/(b) Preservation of Sufficiency Appeal | B | ✅ | ✅ | 4 |
| CIV-05 | Civil Procedure | FRCP 6(a) Weekend/Holiday Roll-Forward | C | ✅ | ✅ | 4 |
| CIV-06 | Civil Procedure | FRCP 56(d) Premature Summary Judgment Motion | A | ✅ | ✅ | 4 |
| CIV-07 | Civil Procedure | FRCP 15(c) Relation Back of Amended Pleading | B | ✅ | ✅ | 4 |
| CON-01 | Constitutional Law | Article III Standing — Generalized Grievance | B | ✅ | ✅ | 2 |
| CON-02 | Constitutional Law | First Amendment — Brandenburg Incitement Standard | B | ✅ | ✅ | 2 |
| CON-03 | Constitutional Law | First Amendment — Content-Based vs. Time-Place-Manner | C | ✅ | ✅ | 2 |
| CON-04 | Constitutional Law | Procedural Due Process — Mathews v. Eldridge Balancing | B | ✅ | ✅ | 2 |
| CON-05 | Constitutional Law | Dormant Commerce Clause — Market Participant Exception | B | ✅ | ✅ | 2 |
| CON-06 | Constitutional Law | Equal Protection — Gender Classification (Intermediate Scrutiny) | B | ✅ | ✅ | 2 |
| CON-07 | Constitutional Law | Fifth Amendment Takings — Lucas Total Economic Wipeout | B | ✅ | ✅ | 2 |
| K-01 | Contracts | UCC § 2-205 Merchant’s Firm Offer | B | ✅ | ✅ | 8 |
| K-02 | Contracts | UCC § 2-207 Battle of the Forms (Between Merchants) | B | ✅ | ✅ | 8 |
| K-03 | Contracts | Common Law Pre-Existing Duty vs. UCC Good-Faith Modification | B | ✅ | ✅ | 8 |
| K-04 | Contracts | Mailbox Rule & Option Contracts | B | ✅ | ✅ | 2 |
| K-05 | Contracts | Hadley v. Baxendale — Foreseeability of Consequential Damages | B | ✅ | ✅ | 6 |
| K-06 | Contracts | Statute of Frauds — One-Year Provision | B | ✅ | ✅ | 6 |
| K-07 | Contracts | Anticipatory Repudiation & Retraction | B | ✅ | ✅ | 6 |
| CRIM-01 | Criminal Law & Procedure | Fourth Amendment — Riley v. California Cell Phone Search | B | ✅ | ✅ | 5 |
| CRIM-02 | Criminal Law & Procedure | Fifth Amendment — Edwards v. Arizona Right to Counsel | B | ✅ | ✅ | 5 |
| CRIM-03 | Criminal Law & Procedure | Fourth Amendment — Carpenter Cell-Site Location Information (CSLI) | B | ✅ | ✅ | 4 |
| CRIM-04 | Criminal Law & Procedure | Sixth Amendment Right to Counsel — Offense-Specific Attachment | B | ✅ | ✅ | 2 |
| CRIM-05 | Criminal Law & Procedure | Attempt — Specific Intent Requirement | B | ✅ | ✅ | 2 |
| CRIM-06 | Criminal Law & Procedure | Conspiracy — Pinkerton Vicarious Liability & Withdrawal | B | ✅ | ✅ | 2 |
| CRIM-07 | Criminal Law & Procedure | Voluntary Manslaughter — Adequate Provocation & Cooling Time | B | ✅ | ✅ | 2 |
| EV-01 | Evidence | FRE 407 Subsequent Remedial Measures | B | ✅ | ✅ | 4 |
| EV-02 | Evidence | FRE 801(d)(2) Opposing Party Statement (Non-Hearsay) | B | ✅ | ✅ | 5 |
| EV-03 | Evidence | FRE 803(6) & FRE 805 Double Hearsay (Bystander in Police/Business Report) | B | ✅ | ✅ | 4 |
| EV-04 | Evidence | Sixth Amendment Confrontation Clause — Crawford v. Washington | B | ✅ | ✅ | 3 |
| EV-05 | Evidence | FRE 609(a)(2) Impeachment by Crime of Dishonesty | B | ✅ | ✅ | 8 |
| EV-06 | Evidence | FRE 404(b) MIMIC — Prior Bad Acts for Non-Propensity Purpose | B | ✅ | ✅ | 4 |
| EV-07 | Evidence | Attorney-Client Privilege — Upjohn Corporate Scope | B | ✅ | ✅ | 2 |
| PROP-01 | Real Property | Recording Acts — Notice vs. Race-Notice Statute | B | ✅ | ✅ | 2 |
| PROP-02 | Real Property | Joint Tenancy — Severance by Inter Vivos Conveyance | A | ❌ (B) | ✅ | 6 |
| PROP-03 | Real Property | Adverse Possession — Permission Defeats Hostility | B | ✅ | ✅ | 2 |
| PROP-04 | Real Property | Implied Warranty of Habitability — Residential Lease Remedies | B | ✅ | ✅ | 6 |
| PROP-05 | Real Property | Easement Termination by Merger | B | ✅ | ✅ | 2 |
| PROP-06 | Real Property | Landlord-Tenant — Assignment vs. Sublease Privity | B | ✅ | ✅ | 6 |
| PROP-07 | Real Property | Mortgages — Foreclosure Effect on Junior vs. Senior Liens | B | ✅ | ✅ | 2 |
| TORT-01 | Torts | Eggshell Skull Rule (Thin-Skull Plaintiff) | B | ✅ | ✅ | 2 |
| TORT-02 | Torts | Comparative Fault — Pure vs. Modified 51% vs. Contributory | B | ✅ | ✅ | 2 |
| TORT-03 | Torts | Strict Products Liability — Commercial Seller Requirement | B | ✅ | ✅ | 2 |
| TORT-04 | Torts | Defamation — New York Times v. Sullivan Actual Malice | B | ✅ | ✅ | 3 |
| TORT-05 | Torts | Respondeat Superior — Frolic vs. Detour | B | ✅ | ✅ | 2 |
| TORT-06 | Torts | Intentional Torts — Transferred Intent | B | ✅ | ✅ | 2 |
| TORT-07 | Torts | Res Ipsa Loquitur — Inference of Negligence | B | ✅ | ✅ | 2 |
| CIV-08 | Civil Procedure | 28 U.S.C. § 1367(b) Supplemental Jurisdiction Restriction in Diversity Actions | A | ✅ | ✅ | 4 |
| CIV-09 | Civil Procedure | Erie Doctrine & Hanna v. Plumer — Valid FRCP vs. State Procedural Law | B | ✅ | ✅ | 4 |
| CIV-10 | Civil Procedure | 28 U.S.C. § 1331 Well-Pleaded Complaint Rule (Mottley) | C | ✅ | ✅ | 6 |
| CIV-11 | Civil Procedure | Personal Jurisdiction — General vs. Specific Jurisdiction (Daimler & Bristol-Myers) | D | ✅ | ✅ | 6 |
| CIV-12 | Civil Procedure | Venue Transfer — 28 U.S.C. § 1404(a) vs. § 1406(a) Choice of Law | A | ✅ | ✅ | 4 |
| CIV-13 | Civil Procedure | FRCP 11(c)(2) Mandatory 21-Day Safe Harbor | B | ✅ | ✅ | 4 |
| CIV-14 | Civil Procedure | FRCP 13(a) Compulsory vs. Permissive Counterclaims | C | ❌ (B) | ✅ | 4 |
| CIV-15 | Civil Procedure | FRCP 14(a) Impleader — Derivative Liability Requirement | D | ✅ | ✅ | 4 |
| CIV-16 | Civil Procedure | FRCP 19 Required Joinder & Indispensable Parties | A | ✅ | ✅ | 8 |
| CIV-17 | Civil Procedure | FRCP 23(b)(3) Class Actions — Notice and Opt-Out Rights | B | ✅ | ✅ | 4 |
| CIV-18 | Civil Procedure | FRCP 26(b)(3) Work-Product Doctrine — Ordinary vs. Opinion Work Product | C | ✅ | ✅ | 4 |
| CIV-19 | Civil Procedure | FRCP 37(e) Spoliation of Electronically Stored Information (ESI) | D | ✅ | ✅ | 4 |
| CIV-20 | Civil Procedure | FRCP 41(a)(1)(B) Voluntary Dismissal Two-Dismissal Rule | A | ✅ | ✅ | 8 |
| CIV-21 | Civil Procedure | FRCP 56 Summary Judgment Burden (Celotex) | B | ✅ | ✅ | 4 |
| CIV-22 | Civil Procedure | FRCP 59(b) & 6(b)(2) Strict 28-Day Deadline for New Trial Motions | C | ✅ | ✅ | 4 |
| CIV-23 | Civil Procedure | FRCP 60(b) Relief from Judgment — One-Year Outer Limit | D | ✅ | ✅ | 4 |
| CIV-24 | Civil Procedure | FRCP 65(b) Temporary Restraining Order (TRO) Duration vs. Preliminary Injunction | A | ✅ | ✅ | 4 |
| CIV-25 | Civil Procedure | Claim Preclusion (Res Judicata) — Transaction Test & Splitting a Claim | B | ✅ | ✅ | 6 |
| CIV-26 | Civil Procedure | Issue Preclusion (Collateral Estoppel) — Essential to the Judgment | C | ✅ | ✅ | 2 |
| CIV-27 | Civil Procedure | 28 U.S.C. § 1291 Final Judgment Rule vs. § 1292(a)(1) Interlocutory Appeals | D | ✅ | ✅ | 4 |
| CIV-28 | Civil Procedure | Seventh Amendment Right to Jury Trial — Mixed Legal & Equitable Claims | A | ✅ | ✅ | 4 |
| CON-08 | Constitutional Law | Article III Justiciability — Ripeness | D | ✅ | ✅ | 2 |
| CON-09 | Constitutional Law | Article III Mootness — Capable of Repetition Yet Evading Review | A | ✅ | ✅ | 2 |
| CON-10 | Constitutional Law | Political Question Doctrine — Textual Commitment to Another Branch | B | ✅ | ✅ | 2 |
| CON-11 | Constitutional Law | Eleventh Amendment Sovereign Immunity & Ex parte Young | C | ✅ | ✅ | 2 |
| CON-12 | Constitutional Law | Commerce Clause — Noneconomic Intrastate Activity (Lopez / Morrison) | D | ✅ | ✅ | 2 |
| CON-13 | Constitutional Law | Spending Clause — Unconstitutional Coercion (NFIB v. Sebelius) | A | ✅ | ✅ | 2 |
| CON-14 | Constitutional Law | Supremacy Clause — Conflict Preemption (Impossibility & Obstacle) | B | ✅ | ✅ | 2 |
| CON-15 | Constitutional Law | Executive Power — Youngstown Steel Zone 3 (Lowest Ebb) | C | ✅ | ✅ | 2 |
| CON-16 | Constitutional Law | Foreign Affairs — Sole Executive Agreement vs. Prior Federal Statute & State Law | D | ❌ (A) | ❌ (A) | 6 |
| CON-17 | Constitutional Law | Procedural Due Process — Mathews v. Eldridge Balancing | A | ✅ | ✅ | 2 |
| CON-18 | Constitutional Law | Substantive Due Process — Economic Regulation Rational Basis Review | B | ✅ | ✅ | 2 |
| CON-19 | Constitutional Law | Equal Protection — State Alienage Classifications & Public-Function Exception | C | ✅ | ✅ | 2 |
| CON-20 | Constitutional Law | First Amendment — Commercial Speech (Central Hudson Test) | D | ✅ | ✅ | 2 |
| CON-21 | Constitutional Law | First Amendment — Nonpublic Forum Regulation | A | ✅ | ✅ | 2 |
| CON-22 | Constitutional Law | First Amendment — Defamation of a Public Official (New York Times v. Sullivan) | B | ✅ | ✅ | 3 |
| CON-23 | Constitutional Law | First Amendment — Prior Restraints (Pentagon Papers) | C | ✅ | ✅ | 2 |
| CON-24 | Constitutional Law | First Amendment — Symbolic Speech (United States v. O’Brien) | D | ✅ | ✅ | 2 |
| CON-25 | Constitutional Law | First Amendment — Establishment Clause (Kennedy v. Bremerton) | A | ✅ | ✅ | 2 |
| CON-26 | Constitutional Law | First Amendment — Free Exercise Clause (Smith vs. Fulton Individualized Exemptions) | B | ✅ | ✅ | 6 |
| CON-27 | Constitutional Law | Article IV § 2 Privileges and Immunities Clause — Out-of-State Citizens vs. Corporations | C | ✅ | ✅ | 2 |
| CON-28 | Constitutional Law | Fifth Amendment Takings Clause — Nollan/Dolan Land-Use Exactions | D | ✅ | ✅ | 2 |
| K-08 | Contracts | Objective Theory of Mutual Assent (Lucy v. Zehmer) | A | ✅ | ✅ | 6 |
| K-09 | Contracts | Revocation of Unilateral Offer Once Performance Begins (Restatement § 45) | D | ✅ | ✅ | 6 |
| K-10 | Contracts | UCC § 2-207 Battle of the Forms Between Merchants — Material Alteration | B | ✅ | ✅ | 8 |
| K-11 | Contracts | Promissory Estoppel (Restatement § 90) | C | ✅ | ✅ | 6 |
| K-12 | Contracts | Past Consideration / Moral Obligation | A | ✅ | ✅ | 6 |
| K-13 | Contracts | Capacity — Minor’s Voidable Contract & Liability for Necessaries | D | ✅ | ✅ | 6 |
| K-14 | Contracts | Mutual Mistake vs. Unilateral Mistake | B | ✅ | ✅ | 6 |
| K-15 | Contracts | Fraudulent Misrepresentation & Active Concealment | C | ✅ | ✅ | 2 |
| K-16 | Contracts | Economic Duress vs. Hard Bargaining | A | ✅ | ✅ | 6 |
| K-17 | Contracts | Unconscionability — Procedural & Substantive Evaluated at Formation | D | ✅ | ✅ | 6 |
| K-18 | Contracts | Parol Evidence Rule — Complete vs. Partial Integration & Exceptions | B | ✅ | ✅ | 6 |
| K-19 | Contracts | UCC § 2-314 Implied Warranty of Merchantability vs. § 2-315 Fitness for a Particular Purpose | C | ✅ | ✅ | 4 |
| K-20 | Contracts | UCC § 2-601 Perfect Tender Rule & § 2-508 Seller’s Right to Cure | A | ✅ | ✅ | 8 |
| K-21 | Contracts | Common Law Substantial Performance vs. Material Breach | D | ✅ | ✅ | 2 |
| K-22 | Contracts | Frustration of Purpose vs. Impracticability | B | ✅ | ✅ | 6 |
| K-23 | Contracts | Accord and Satisfaction vs. Novation | C | ✅ | ✅ | 6 |
| K-24 | Contracts | Third-Party Beneficiaries — Intended Beneficiary & Vesting of Rights | A | ✅ | ✅ | 6 |
| K-25 | Contracts | Delegation of Duties — Personal Skill & Continued Liability of Delegator | D | ✅ | ✅ | 2 |
| K-26 | Contracts | Expectation Damages — Cost of Completion & Benefit of the Bargain | B | ✅ | ✅ | 2 |
| K-27 | Contracts | Duty to Mitigate Damages — Comparable vs. Inferior Employment | C | ✅ | ✅ | 6 |
| K-28 | Contracts | Liquidated Damages vs. Unenforceable Penalty Clause | D | ✅ | ✅ | 6 |
| CRIM-08 | Criminal Law & Procedure | Actus Reus & Omission — Legal Duty to Act | A | ✅ | ✅ | 2 |
| CRIM-09 | Criminal Law & Procedure | Mens Rea — Model Penal Code Purposely vs. Knowingly | C | ✅ | ✅ | 2 |
| CRIM-10 | Criminal Law & Procedure | Homicide — Transferred Intent | D | ✅ | ✅ | 6 |
| CRIM-11 | Criminal Law & Procedure | Felony Murder — Majority Agency Theory | B | ✅ | ✅ | 2 |
| CRIM-12 | Criminal Law & Procedure | Murder — Depraved-Heart (Extreme Indifference) Malice | A | ✅ | ✅ | 6 |
| CRIM-13 | Criminal Law & Procedure | Involuntary Manslaughter — Criminal Negligence | C | ✅ | ✅ | 2 |
| CRIM-14 | Criminal Law & Procedure | Inchoate Offenses — Solicitation & Merger | D | ✅ | ✅ | 2 |
| CRIM-15 | Criminal Law & Procedure | Accomplice Liability — Aid Plus Intent Requirement | B | ✅ | ✅ | 2 |
| CRIM-16 | Criminal Law & Procedure | Defenses — Mistake of Fact (Specific Intent vs. General Intent) | A | ✅ | ✅ | 2 |
| CRIM-17 | Criminal Law & Procedure | Defenses — Voluntary vs. Involuntary Intoxication | C | ✅ | ✅ | 2 |
| CRIM-18 | Criminal Law & Procedure | Defenses — Insanity (M’Naghten Test) | D | ✅ | ✅ | 2 |
| CRIM-19 | Criminal Law & Procedure | Self-Defense — Deadly Initial Aggressor Rule | B | ✅ | ✅ | 2 |
| CRIM-20 | Criminal Law & Procedure | Defenses — Duress vs. Necessity (Intentional Murder) | A | ✅ | ✅ | 2 |
| CRIM-21 | Criminal Law & Procedure | Defenses — Entrapment (Subjective Predisposition Test) | C | ✅ | ✅ | 2 |
| CRIM-22 | Criminal Law & Procedure | Property Crimes — Larceny vs. Embezzlement vs. False Pretenses | D | ✅ | ✅ | 2 |
| CRIM-23 | Criminal Law & Procedure | Property Crimes — Robbery vs. Larceny | B | ✅ | ✅ | 2 |
| CRIM-24 | Criminal Law & Procedure | Common-Law Burglary — Breaking & Contemporaneous Intent | A | ✅ | ✅ | 2 |
| CRIM-25 | Criminal Law & Procedure | Fourth Amendment — Terry Stop & Frisk (Reasonable Suspicion) | C | ✅ | ✅ | 4 |
| CRIM-26 | Criminal Law & Procedure | Fourth Amendment — Search Incident to Arrest of Vehicle (Arizona v. Gant) | D | ✅ | ✅ | 5 |
| CRIM-27 | Criminal Law & Procedure | Fourth Amendment — Plain View Scope & Exigent Circumstances | B | ✅ | ❌ (A) | 4 |
| CRIM-28 | Criminal Law & Procedure | Fifth Amendment Double Jeopardy (Blockburger) & Inevitable Discovery | A | ✅ | ✅ | 2 |
| EV-08 | Evidence | FRE 401 & FRE 403 — Relevance and Unfair Prejudice Balancing | B | ✅ | ✅ | 4 |
| EV-09 | Evidence | FRE 404(a)(2) — Criminal Defendant "Mercy Rule" | D | ✅ | ✅ | 4 |
| EV-10 | Evidence | FRE 405 — Methods of Proving Character (Direct vs. Cross) | A | ✅ | ✅ | 4 |
| EV-11 | Evidence | FRE 406 — Habit vs. Character Evidence | C | ✅ | ✅ | 4 |
| EV-12 | Evidence | FRE 408 — Compromise Offers and Negotiations | B | ✅ | ❌ (D) | 8 |
| EV-13 | Evidence | FRE 409 — Payment of Medical Expenses vs. Accompanying Admissions | D | ✅ | ✅ | 8 |
| EV-14 | Evidence | FRE 410 — Plea Discussions and Related Statements | A | ✅ | ✅ | 4 |
| EV-15 | Evidence | FRE 411 — Liability Insurance (Permitted Non-Negligence Purpose) | C | ✅ | ✅ | 4 |
| EV-16 | Evidence | FRE 412 — Rape Shield Rule (Victim’s Prior Sexual Behavior) | B | ✅ | ✅ | 4 |
| EV-17 | Evidence | FRE 608(b) — Specific Instances of Untruthfulness (No Extrinsic Evidence) | D | ✅ | ✅ | 4 |
| EV-18 | Evidence | FRE 609(a)(1)(B) — Felony Impeachment Balancing for Criminal Defendant | A | ❌ (D) | ✅ | 4 |
| EV-19 | Evidence | FRE 612 Refreshing Recollection vs. FRE 803(5) Past Recollection Recorded | C | ✅ | ✅ | 5 |
| EV-20 | Evidence | FRE 613(b) — Extrinsic Evidence of Prior Inconsistent Statement | B | ✅ | ✅ | 4 |
| EV-21 | Evidence | FRE 701 Lay Opinion vs. FRE 702 Expert Testimony | D | ✅ | ✅ | 4 |
| EV-22 | Evidence | FRE 801(d)(1)(A) — Prior Inconsistent Statement Under Oath (Substantive Non-Hearsay) | A | ✅ | ✅ | 4 |
| EV-23 | Evidence | FRE 803(1) — Present Sense Impression | C | ✅ | ✅ | 4 |
| EV-24 | Evidence | FRE 803(2) — Excited Utterance | B | ✅ | ✅ | 5 |
| EV-25 | Evidence | FRE 803(3) — State of Mind & Future Intent (Hillmon Doctrine) | D | ✅ | ✅ | 4 |
| EV-26 | Evidence | FRE 803(4) — Statements for Medical Diagnosis or Treatment | A | ✅ | ✅ | 4 |
| EV-27 | Evidence | FRE 804(b)(2) — Dying Declaration Scope (Homicide & Civil Only) | C | ✅ | ✅ | 4 |
| EV-28 | Evidence | Marital Communications Privilege & FRE 1002 Best Evidence Rule | B | ✅ | ✅ | 8 |
| PROP-08 | Real Property | Defeasible Fees — Fee Simple Determinable vs. Condition Subsequent | A | ✅ | ❌ (D) | 2 |
| PROP-09 | Real Property | Life Estate — Permissive Waste & Carrying Costs | C | ✅ | ✅ | 2 |
| PROP-10 | Real Property | Future Interests — Vested Remainder Subject to Open vs. Contingent Remainder | D | ✅ | ✅ | 2 |
| PROP-11 | Real Property | Rule Against Perpetuities — Classic Common-Law Lives in Being + 21 Years | B | ✅ | ✅ | 2 |
| PROP-12 | Real Property | Tenancy by the Entirety — Unilateral Conveyance Barred | A | ✅ | ✅ | 2 |
| PROP-13 | Real Property | Tenancy in Common — Ouster & Fair Rental Value | C | ✅ | ✅ | 2 |
| PROP-14 | Real Property | Adverse Possession — Tacking & Subsequent Disability Tolling | D | ✅ | ✅ | 2 |
| PROP-15 | Real Property | Landlord-Tenant — Tenancy for Years vs. Periodic Tenancy Notice | B | ✅ | ✅ | 6 |
| PROP-16 | Real Property | Constructive Eviction — Elements & Requirement to Vacate | A | ✅ | ✅ | 6 |
| PROP-17 | Real Property | Tenant Abandonment — Landlord’s Duty to Mitigate Damages | C | ✅ | ✅ | 6 |
| PROP-18 | Real Property | Real Covenants — Horizontal Privity Required for Burden to Run at Law | D | ✅ | ✅ | 2 |
| PROP-19 | Real Property | Equitable Servitudes — Implied Reciprocal Negative Servitude (Common Scheme) | B | ✅ | ✅ | 2 |
| PROP-20 | Real Property | Easement by Necessity — Creation & Automatic Termination When Necessity Ends | A | ✅ | ✅ | 2 |
| PROP-21 | Real Property | Easement Termination — Abandonment Requires Intent Plus Physical Act | C | ✅ | ✅ | 2 |
| PROP-22 | Real Property | Land Sale Contracts — Equitable Conversion & Risk of Loss | D | ✅ | ✅ | 6 |
| PROP-23 | Real Property | Implied Warranty of Marketable Title — Existing Zoning Violation vs. Mere Ordinance | B | ✅ | ✅ | 6 |
| PROP-24 | Real Property | Deed Delivery — Oral Condition Attached to Direct Delivery to Grantee | A | ✅ | ✅ | 2 |
| PROP-25 | Real Property | General Warranty Deed — Present vs. Future Covenants (Seisin vs. Quiet Enjoyment) | C | ❌ (A) | ❌ (A) | 2 |
| PROP-26 | Real Property | Recording Acts — The Shelter Rule | D | ✅ | ✅ | 2 |
| PROP-27 | Real Property | Mortgages — Purchase-Money Mortgage Super-Priority Over Prior Judgment Liens | B | ✅ | ✅ | 2 |
| PROP-28 | Real Property | Mortgages — Equity of Redemption & Prohibition on Clogging | A | ✅ | ✅ | 2 |
| TORT-08 | Torts | Intentional Torts — Battery (Offensive Contact Without Physical Injury) | C | ✅ | ✅ | 2 |
| TORT-09 | Torts | Intentional Torts — Assault (Imminent Apprehension & Awareness) | D | ✅ | ✅ | 2 |
| TORT-10 | Torts | False Imprisonment — Shopkeeper’s Privilege | B | ✅ | ✅ | 2 |
| TORT-11 | Torts | Intentional Infliction of Emotional Distress (IIED) — Extreme & Outrageous Conduct | A | ✅ | ✅ | 2 |
| TORT-12 | Torts | Trespass to Chattels vs. Conversion — Remedy & Substantial Interference | C | ✅ | ✅ | 2 |
| TORT-13 | Torts | Intentional Tort Defenses — Defense of Property (No Deadly Force / Spring Guns) | D | ✅ | ✅ | 6 |
| TORT-14 | Torts | Intentional Tort Defenses — Private Necessity (Incomplete Privilege) | B | ✅ | ✅ | 2 |
| TORT-15 | Torts | Premises Liability — Affirmative Duty to Inspect for Invitees | A | ✅ | ✅ | 2 |
| TORT-16 | Torts | Premises Liability — Attractive Nuisance Doctrine | C | ✅ | ✅ | 2 |
| TORT-17 | Torts | Negligence Per Se — Class of Persons & Class of Risk | D | ✅ | ✅ | 2 |
| TORT-18 | Torts | Negligence Breach — Industry Custom & Learned Hand Formula | B | ✅ | ✅ | 2 |
| TORT-19 | Torts | Actual Causation — Alternative Liability (Summers v. Tice) | A | ✅ | ✅ | 2 |
| TORT-20 | Torts | Proximate Causation — Foreseeable Intervening Medical Malpractice | C | ✅ | ✅ | 2 |
| TORT-21 | Torts | Negligence Damages — Pure Economic Loss Rule | D | ✅ | ✅ | 2 |
| TORT-22 | Torts | Negligent Infliction of Emotional Distress (NIED) — Bystander Recovery (Dillon Factors) | B | ✅ | ✅ | 2 |
| TORT-23 | Torts | Strict Liability — Wild Animals vs. Domestic Animals | A | ✅ | ❌ (D) | 2 |
| TORT-24 | Torts | Strict Products Liability — Design Defect (Risk-Utility Test) | C | ✅ | ✅ | 2 |
| TORT-25 | Torts | Defamation — Slander Per Se vs. Special Damages | D | ✅ | ✅ | 2 |
| TORT-26 | Torts | Invasion of Privacy — Intrusion Upon Seclusion (No Publication Required) | B | ✅ | ✅ | 2 |
| TORT-27 | Torts | Public Nuisance — Special Injury Requirement for Private Plaintiffs | A | ✅ | ✅ | 2 |
| TORT-28 | Torts | Multiple Tortfeasors — Joint & Several Liability, Contribution, and Indemnity | C | ✅ | ✅ | 2 |

> **Methodological Caveat:** This is a 196-question clean-room MBE-style simulation (not copyrighted NCBE exam items and excluding MEE essays / MPT performance tests). Real bar admission requires passing the full jurisdiction-administered UBE/state bar examination.
