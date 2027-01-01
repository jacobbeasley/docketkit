# DocketKit Multistate Bar Exam (MBE) Simulation Report — `qwen3.5:4b`

- **Date:** 2027-01-01T07:06:41.478Z
- **Benchmark:** 49 Clean-Room MBE Multiple-Choice Questions across all **7 Official NCBE MBE Subjects** (7 Qs/subject)
- **Model:** Local Ollama `qwen3.5:4b` (`think=false`, $0.00 cloud cost)
- **Reference U.S. Bar Exam Passing Threshold:** **~67%** raw MBE accuracy (≈ 135–140 scaled MBE out of 200)

## Headline Result: Can a Small 4B Model Pass the MBE Bar Exam?

| Mode | Score | Accuracy | MBE Bar Status (≥67%) | Avg Latency / Q |
|---|---:|---:|---|---:|
| **Raw `qwen3.5:4b` (No Harness)** | 46 / 49 | **93.9%** | ✅ PASS | 1058 ms |
| **DocketKit Grounded Harness (`qwen3.5:4b`)** | 47 / 49 | **95.9%** (+2.0 pts) | ✅ PASS | 701 ms |

## Breakdown Across All 7 Official NCBE MBE Subjects

| NCBE MBE Subject | Raw `qwen3.5:4b` | DocketKit Harness `qwen3.5:4b` | Delta |
|---|---:|---:|---:|
| **Civil Procedure** | 5/7 (71%) | **6/7 (86%)** | +15% |
| **Constitutional Law** | 7/7 (100%) | **7/7 (100%)** | +0% |
| **Contracts** | 7/7 (100%) | **7/7 (100%)** | +0% |
| **Criminal Law & Procedure** | 7/7 (100%) | **7/7 (100%)** | +0% |
| **Evidence** | 7/7 (100%) | **7/7 (100%)** | +0% |
| **Real Property** | 6/7 (86%) | **6/7 (86%)** | +0% |
| **Torts** | 7/7 (100%) | **7/7 (100%)** | +0% |

## Per-Question Audit

| ID | Subject | Topic | Correct | Raw | Harness | Grounded Cues |
|---|---|---|---|---|---|---:|
| CIV-01 | Civil Procedure | 28 U.S.C. § 1332 Diversity — Exact $75,000 & LLC Citizenship | B | ❌ (D) | ✅ | 11 |
| CIV-02 | Civil Procedure | 28 U.S.C. § 1441(b)(2) Forum-Defendant Rule on Removal | B | ✅ | ✅ | 4 |
| CIV-03 | Civil Procedure | FRCP 12(h)(1) Waiver of Personal Jurisdiction Defense | C | ❌ (D) | ❌ (D) | 5 |
| CIV-04 | Civil Procedure | FRCP 50(a)/(b) Preservation of Sufficiency Appeal | B | ✅ | ✅ | 5 |
| CIV-05 | Civil Procedure | FRCP 6(a) Weekend/Holiday Roll-Forward | C | ✅ | ✅ | 5 |
| CIV-06 | Civil Procedure | FRCP 56(d) Premature Summary Judgment Motion | A | ✅ | ✅ | 5 |
| CIV-07 | Civil Procedure | FRCP 15(c) Relation Back of Amended Pleading | B | ✅ | ✅ | 5 |
| CON-01 | Constitutional Law | Article III Standing — Generalized Grievance | B | ✅ | ✅ | 2 |
| CON-02 | Constitutional Law | First Amendment — Brandenburg Incitement Standard | B | ✅ | ✅ | 2 |
| CON-03 | Constitutional Law | First Amendment — Content-Based vs. Time-Place-Manner | C | ✅ | ✅ | 2 |
| CON-04 | Constitutional Law | Procedural Due Process — Mathews v. Eldridge Balancing | B | ✅ | ✅ | 2 |
| CON-05 | Constitutional Law | Dormant Commerce Clause — Market Participant Exception | B | ✅ | ✅ | 2 |
| CON-06 | Constitutional Law | Equal Protection — Gender Classification (Intermediate Scrutiny) | B | ✅ | ✅ | 2 |
| CON-07 | Constitutional Law | Fifth Amendment Takings — Lucas Total Economic Wipeout | B | ✅ | ✅ | 2 |
| K-01 | Contracts | UCC § 2-205 Merchant’s Firm Offer | B | ✅ | ✅ | 9 |
| K-02 | Contracts | UCC § 2-207 Battle of the Forms (Between Merchants) | B | ✅ | ✅ | 9 |
| K-03 | Contracts | Common Law Pre-Existing Duty vs. UCC Good-Faith Modification | B | ✅ | ✅ | 9 |
| K-04 | Contracts | Mailbox Rule & Option Contracts | B | ✅ | ✅ | 2 |
| K-05 | Contracts | Hadley v. Baxendale — Foreseeability of Consequential Damages | B | ✅ | ✅ | 6 |
| K-06 | Contracts | Statute of Frauds — One-Year Provision | B | ✅ | ✅ | 6 |
| K-07 | Contracts | Anticipatory Repudiation & Retraction | B | ✅ | ✅ | 2 |
| CRIM-01 | Criminal Law & Procedure | Fourth Amendment — Riley v. California Cell Phone Search | B | ✅ | ✅ | 6 |
| CRIM-02 | Criminal Law & Procedure | Fifth Amendment — Edwards v. Arizona Right to Counsel | B | ✅ | ✅ | 6 |
| CRIM-03 | Criminal Law & Procedure | Fourth Amendment — Carpenter Cell-Site Location Information (CSLI) | B | ✅ | ✅ | 5 |
| CRIM-04 | Criminal Law & Procedure | Sixth Amendment Right to Counsel — Offense-Specific Attachment | B | ✅ | ✅ | 2 |
| CRIM-05 | Criminal Law & Procedure | Attempt — Specific Intent Requirement | B | ✅ | ✅ | 2 |
| CRIM-06 | Criminal Law & Procedure | Conspiracy — Pinkerton Vicarious Liability & Withdrawal | B | ✅ | ✅ | 2 |
| CRIM-07 | Criminal Law & Procedure | Voluntary Manslaughter — Adequate Provocation & Cooling Time | B | ✅ | ✅ | 2 |
| EV-01 | Evidence | FRE 407 Subsequent Remedial Measures | B | ✅ | ✅ | 5 |
| EV-02 | Evidence | FRE 801(d)(2) Opposing Party Statement (Non-Hearsay) | B | ✅ | ✅ | 6 |
| EV-03 | Evidence | FRE 803(6) & FRE 805 Double Hearsay (Bystander in Police/Business Report) | B | ✅ | ✅ | 5 |
| EV-04 | Evidence | Sixth Amendment Confrontation Clause — Crawford v. Washington | B | ✅ | ✅ | 3 |
| EV-05 | Evidence | FRE 609(a)(2) Impeachment by Crime of Dishonesty | B | ✅ | ✅ | 9 |
| EV-06 | Evidence | FRE 404(b) MIMIC — Prior Bad Acts for Non-Propensity Purpose | B | ✅ | ✅ | 5 |
| EV-07 | Evidence | Attorney-Client Privilege — Upjohn Corporate Scope | B | ✅ | ✅ | 2 |
| PROP-01 | Real Property | Recording Acts — Notice vs. Race-Notice Statute | B | ✅ | ✅ | 2 |
| PROP-02 | Real Property | Joint Tenancy — Severance by Inter Vivos Conveyance | A | ❌ (B) | ❌ (B) | 2 |
| PROP-03 | Real Property | Adverse Possession — Permission Defeats Hostility | B | ✅ | ✅ | 2 |
| PROP-04 | Real Property | Implied Warranty of Habitability — Residential Lease Remedies | B | ✅ | ✅ | 2 |
| PROP-05 | Real Property | Easement Termination by Merger | B | ✅ | ✅ | 2 |
| PROP-06 | Real Property | Landlord-Tenant — Assignment vs. Sublease Privity | B | ✅ | ✅ | 2 |
| PROP-07 | Real Property | Mortgages — Foreclosure Effect on Junior vs. Senior Liens | B | ✅ | ✅ | 2 |
| TORT-01 | Torts | Eggshell Skull Rule (Thin-Skull Plaintiff) | B | ✅ | ✅ | 2 |
| TORT-02 | Torts | Comparative Fault — Pure vs. Modified 51% vs. Contributory | B | ✅ | ✅ | 2 |
| TORT-03 | Torts | Strict Products Liability — Commercial Seller Requirement | B | ✅ | ✅ | 2 |
| TORT-04 | Torts | Defamation — New York Times v. Sullivan Actual Malice | B | ✅ | ✅ | 3 |
| TORT-05 | Torts | Respondeat Superior — Frolic vs. Detour | B | ✅ | ✅ | 2 |
| TORT-06 | Torts | Intentional Torts — Transferred Intent | B | ✅ | ✅ | 2 |
| TORT-07 | Torts | Res Ipsa Loquitur — Inference of Negligence | B | ✅ | ✅ | 2 |

> **Methodological Caveat:** This is a 49-question clean-room MBE-style simulation (not copyrighted NCBE exam items and excluding MEE essays / MPT performance tests). Real bar admission requires passing the full jurisdiction-administered UBE/state bar examination.
