/**
 * DocketKit Deep-Lookup Legal Benchmark (30 Hard Open-Ended Questions — NO A/B/C/D Crutch)
 *
 * Designed specifically to test questions that CANNOT be guessed from generic LLM pretraining:
 *   1. 50-State Statutory Nuances & 2023–2026 Reforms (12 Qs)
 *   2. Exact Court-Calendar & Federal/State Holiday Deadline Math (6 Qs)
 *   3. Cross-State Comparative/Contributory Fault & Dollar Recovery Math (6 Qs)
 *   4. Exact Federal Rule Subsections, Day Counts & Multi-Trap Contract Risk Scoring (6 Qs)
 *
 * Every question is 100% apples-to-apples: identical user prompt sent to Raw `qwen3.5:4b`
 * vs. DocketKit Grounded Harness `qwen3.5:4b`.
 */

export type DeepLookupCategory =
  | '50-State Statutory & 2023–2026 Reforms'
  | 'Court-Calendar & Holiday Deadline Math'
  | 'Cross-State Fault & Damages Math'
  | 'Federal Rules & Contract Risk Traps';

export interface DeepLookupQuestion {
  id: string;
  category: DeepLookupCategory;
  title: string;
  prompt: string;
  /** Regexes that MUST ALL match for the answer to be graded PASS (exact lookup facts). */
  requiredPatterns: RegExp[];
  /** Optional regexes that cause FAIL if matched (e.g., outdated pre-2023/2025 law or wrong dollar/date). */
  forbiddenPatterns?: RegExp[];
  /** Human-readable ground truth for the Markdown report. */
  groundTruth: string;
}

export const DEEP_LOOKUP_QUESTIONS: DeepLookupQuestion[] = [
  // ── 1. 50-State Statutory Nuances & 2023–2026 Reforms (12 Qs) ───────────────
  {
    id: 'DL-01',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'California Unlawful Detainer Answer Deadline (AB 2347, eff. Jan 1, 2025)',
    prompt:
      'In California state court in 2026, how many days does a residential tenant have to file a formal written Answer after personal service of an Unlawful Detainer (eviction) summons and complaint, and what statute governs?',
    requiredPatterns: [/\b10\s*court\s*days?\b/i, /\b1167\b/i],
    groundTruth: '10 court days (CCP § 1167, amended by AB 2347 eff. Jan. 1, 2025 — doubled from the old 5 court days)'
  },
  {
    id: 'DL-02',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Florida Post-2023 Negligence SOL & Comparative Fault Reform (HB 837)',
    prompt:
      'A driver is injured in a negligence car crash in Florida in 2025. What is the exact statute of limitations for a general negligence personal injury claim in Florida today, and what comparative fault rule applies if the plaintiff is 51% at fault?',
    requiredPatterns: [/\b2\s*years?\b/i, /\b51\s*%|\bmodified\b/i, /\b(?:bar|barred|0|no\s+recovery|cannot\s+recover)\b/i],
    groundTruth: '2 years for negligence (Fla. Stat. § 95.11(5)(a), shortened from 4 years in Mar. 2023); modified 51% bar (51% fault = $0 recovery)'
  },
  {
    id: 'DL-03',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Alabama Security Deposit Return Deadline & Statutory Penalty',
    prompt:
      'In Alabama, how many days does a residential landlord have to return a tenant’s security deposit (or provide an itemized list of deductions) after termination of tenancy and delivery of possession, and what is the statutory penalty for noncompliance?',
    requiredPatterns: [/\b60\s*(?:calendar\s*)?days?\b/i, /\b(?:double|2x|twice)\b/i],
    groundTruth: '60 days after termination & delivery of possession; double-deposit liability (Ala. Code § 35-9A-201)'
  },
  {
    id: 'DL-04',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Delaware Security Deposit Return & $100k+ Written Contract SOL',
    prompt:
      'In Delaware, (1) how many days does a landlord have to return a residential security deposit after lease termination and surrender, and (2) what is the general written contract statute of limitations — plus the special extended cap for written contracts of $100,000 or more?',
    requiredPatterns: [/\b20\s*(?:calendar\s*)?days?\b/i, /\b3\s*years?\b/i, /\b20\s*years?\b/i],
    groundTruth: '20 days deposit return (25 Del. C. § 5514); 3-year general written contract SOL, extendable up to 20 years for $100,000+ contracts (10 Del. C. § 8106(c))'
  },
  {
    id: 'DL-05',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Virginia Security Deposit Return Deadline & Written Contract SOL',
    prompt:
      'In Virginia, how many days after tenancy termination and delivery of possession must a landlord return a residential security deposit (and what is the written-notice extension for third-party damage estimates), and what is Virginia’s written contract statute of limitations?',
    requiredPatterns: [/\b45\s*(?:calendar\s*)?days?\b/i, /\b15\s*(?:calendar\s*)?days?\b/i, /\b5\s*years?\b/i],
    groundTruth: '45 days (+15-day extension with written notice under Va. Code § 55.1-1226(A)); 5-year written contract SOL (Va. Code § 8.01-246(2))'
  },
  {
    id: 'DL-06',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Florida Dual-Track Security Deposit Return Deadlines (No Deductions vs. Claim Notice)',
    prompt:
      'Under Florida Statute § 83.49(3), what are the two distinct statutory deadlines for a landlord to (a) return a residential security deposit when NO deductions are claimed, versus (b) send written notice of intent to impose a claim on the deposit?',
    requiredPatterns: [/\b15\s*(?:calendar\s*)?days?\b/i, /\b30\s*(?:calendar\s*)?days?\b/i],
    groundTruth: '15 days if no deductions are claimed; 30 days to send written itemized claim notice by certified mail/consented email or forfeit right to withhold'
  },
  {
    id: 'DL-07',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Rhode Island Security Deposit Return, Written Contract SOL & PI SOL',
    prompt:
      'In Rhode Island, state (1) the statutory deadline to return a residential security deposit, (2) the general written contract statute of limitations, and (3) the general personal injury statute of limitations.',
    requiredPatterns: [/\b20\s*(?:calendar\s*)?days?\b/i, /\b10\s*years?\b/i, /\b3\s*years?\b/i],
    groundTruth: '20 days deposit return (R.I. Gen. Laws § 34-18-19); 10-year written contract SOL; 3-year personal injury SOL'
  },
  {
    id: 'DL-08',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Colorado 2026 Deposit Documentation Rule (HB 25-1249) & Motor-Vehicle vs. General Tort SOL',
    prompt:
      'In Colorado in 2026, (1) how many days does a landlord have to produce supporting documentation for security deposit deductions upon tenant request under HB 25-1249, and (2) what is the difference between Colorado’s general negligence SOL and its motor-vehicle bodily injury SOL?',
    requiredPatterns: [/\b14\s*(?:calendar\s*)?days?\b/i, /\b2\s*years?\b/i, /\b3\s*years?\b/i],
    groundTruth: '14-day duty to produce supporting documentation (C.R.S. § 38-12-103 / HB 25-1249 eff. Jan 1, 2026); 2 years general tort vs. 3 years motor-vehicle bodily injury'
  },
  {
    id: 'DL-09',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Illinois Deposit Return Split (30d Itemized vs. 45d Full) & Written Contract SOL',
    prompt:
      'Under Illinois law (765 ILCS 710/ and 735 ILCS 5/), what are the two statutory timeframes for a landlord to provide an itemized damage statement versus returning the full security deposit if no statement is sent, and what is Illinois’s written contract statute of limitations?',
    requiredPatterns: [/\b30\s*(?:calendar\s*)?days?\b/i, /\b45\s*(?:calendar\s*)?days?\b/i, /\b10\s*years?\b/i],
    groundTruth: '30 days for itemized damage statement; 45 days to return full deposit if no itemized statement; 10-year written contract SOL'
  },
  {
    id: 'DL-10',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Texas Bad-Faith Security Deposit Penalty & Justice Court vs. District Court Answer',
    prompt:
      'In Texas, (1) what is the statutory bad-faith penalty for wrongfully retaining a residential security deposit past 30 days, and (2) what is the Answer deadline in Texas District/County Court versus Texas Justice Court?',
    requiredPatterns: [/\b100\b/i, /\b(?:3x|three\s*times|treble)\b/i, /\bmonday\s+next\s+after\b/i, /\b14\s*days?\b/i],
    groundTruth: '$100 + 3x wrongfully withheld amount + attorney fees (Tex. Prop. Code § 92.109); District/County: 10:00 a.m. Monday next after 20 days (TRCP 99(b)); Justice Court: 14 days (TRCP 502.5(d))'
  },
  {
    id: 'DL-11',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Washington Out-of-State Answer Deadline, Recording Consent & Written Contract SOL',
    prompt:
      'In Washington state, (1) what is the civil Answer deadline for in-state personal service versus out-of-state service under CR 12(a), (2) is Washington a one-party or all-party recording consent state, and (3) what is the written contract SOL?',
    requiredPatterns: [/\b20\s*days?\b/i, /\b60\s*days?\b/i, /\ball[- ]party|two[- ]party\b/i, /\b6\s*years?\b/i],
    groundTruth: '20 days in-state / 60 days out-of-state (CR 12(a)); all-party recording consent; 6-year written contract SOL (RCW 4.16.040)'
  },
  {
    id: 'DL-12',
    category: '50-State Statutory & 2023–2026 Reforms',
    title: 'Louisiana HB 315 Delictual Prescription Reform (2 Years) vs. Tennessee 1-Year PI SOL',
    prompt:
      'Compare the personal injury statute of limitations (delictual prescription) for a 2025 car accident in Louisiana versus Tennessee.',
    requiredPatterns: [/\b2\s*years?\b/i, /\b1\s*year\b/i],
    groundTruth: 'Louisiana: 2 years (expanded from 1 year by Act 423 / HB 315 eff. July 1, 2024); Tennessee: 1 year (T.C.A. § 28-3-104)'
  },

  // ── 2. Exact Court-Calendar & Holiday Deadline Math (6 Qs) ──────────────────
  {
    id: 'DL-13',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'FRCP 12(a) 21-Day Answer Rolling Over Juneteenth (June 19, 2026)',
    prompt:
      'A defendant is personally served with a federal district court summons and complaint on May 29, 2026. Under FRCP Rule 12(a) and Rule 6(a), what is the exact calendar date (YYYY-MM-DD or Month Day, Year) the Answer is due?',
    requiredPatterns: [/\b(?:2026-06-22|June\s+22,?\s+2026)\b/i, /\bJuneteenth\b/i],
    groundTruth: '2026-06-22 (June 22, 2026) — Day 21 is Friday, June 19, 2026 (Juneteenth federal holiday) → rolls past weekend to Monday, June 22, 2026'
  },
  {
    id: 'DL-14',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'FRCP 6(d) +3 Mail Days Rolling Over Veterans Day (Nov 11, 2026)',
    prompt:
      'A federal court discovery request with a 30-day response period is served by U.S. mail on October 9, 2026. Under FRCP Rule 6(a) and Rule 6(d) (+3 days for mail service), what is the exact calendar date the response is due?',
    requiredPatterns: [/\b(?:2026-11-12|November\s+12,?\s+2026)\b/i, /\bVeterans\s+Day\b/i],
    groundTruth: '2026-11-12 (November 12, 2026) — Oct 9 + 30d = Nov 8 (Sun) → Nov 9 (Mon) + 3 mail days = Nov 12, OR Oct 9 + 33d = Nov 11 (Veterans Day) → rolls to Thursday, November 12, 2026'
  },
  {
    id: 'DL-15',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'FRCP 30-Day Removal Deadline Rolling Over Independence Day Observed (July 3, 2026)',
    prompt:
      'A defendant receives initial service of a removable state-court complaint on June 3, 2026. Under 28 U.S.C. § 1446(b) (30 days) and FRCP Rule 6(a), what is the exact calendar date the Notice of Removal is due?',
    requiredPatterns: [/\b(?:2026-07-06|July\s+6,?\s+2026)\b/i, /\b(?:Independence\s+Day|July\s+4|holiday)\b/i],
    groundTruth: '2026-07-06 (July 6, 2026) — Day 30 is Friday, July 3, 2026 (Independence Day observed federal holiday) → rolls past weekend to Monday, July 6, 2026'
  },
  {
    id: 'DL-16',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'FRCP 14-Day Subpoena Objection Rolling Over Memorial Day (May 25, 2026)',
    prompt:
      'A non-party is personally served with a federal Rule 45 subpoena on May 11, 2026, triggering the 14-day written objection period under FRCP 45(d)(2)(B). Under FRCP Rule 6(a), what is the exact date written objections are due?',
    requiredPatterns: [/\b(?:2026-05-26|May\s+26,?\s+2026)\b/i, /\bMemorial\s+Day\b/i],
    groundTruth: '2026-05-26 (May 26, 2026) — Day 14 is Monday, May 25, 2026 (Memorial Day) → rolls to Tuesday, May 26, 2026'
  },
  {
    id: 'DL-17',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'Texas TRCP 99(b) "Monday Next After 20 Days" Exact Date Calculation',
    prompt:
      'A defendant is personally served with a Texas state-court District Court citation on July 1, 2026. Under Tex. R. Civ. P. 99(b) (10:00 a.m. on the Monday next after the expiration of 20 days), what is the exact calendar date the Answer is due?',
    requiredPatterns: [/\b(?:2026-07-27|July\s+27,?\s+2026)\b/i, /\b10:00\b/i],
    groundTruth: '2026-07-27 (Monday, July 27, 2026 at 10:00 a.m.) — Day 20 is Tuesday, July 21, 2026 → next Monday is July 27, 2026'
  },
  {
    id: 'DL-18',
    category: 'Court-Calendar & Holiday Deadline Math',
    title: 'California CCP § 1005(b) 16 Court Days + 5 Calendar Mail Days',
    prompt:
      'A motion is set for hearing in California Superior Court on October 30, 2026, and notice will be served by in-state U.S. mail under CCP § 1005(b) (16 court days before hearing plus 5 calendar days for in-state mail). What is the exact last date to mail the moving papers?',
    requiredPatterns: [/\b(?:2026-10-02|October\s+2,?\s+2026)\b/i],
    groundTruth: '2026-10-02 (October 2, 2026) — 16 court days before Oct 30, 2026 (skipping weekends & Indigenous Peoples/Columbus Day Oct 12) = Oct 7, minus 5 calendar mail days = October 2, 2026'
  },

  // ── 3. Cross-State Comparative/Contributory Fault & Dollar Math (6 Qs) ──────
  {
    id: 'DL-19',
    category: 'Cross-State Fault & Damages Math',
    title: 'Virginia Pure Contributory Negligence (1% Fault = $0 on $450,000 Damages)',
    prompt:
      'A jury in Virginia finds total damages of $450,000 and finds the plaintiff 1% at fault. Under Virginia’s fault rule, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\bcontributory\b/i, /\$0(?:\.00)?\b|\bzero\b/i],
    groundTruth: '$0.00 (Virginia applies pure contributory negligence — even 1% plaintiff fault bars all recovery)'
  },
  {
    id: 'DL-20',
    category: 'Cross-State Fault & Damages Math',
    title: 'Colorado Modified 50% Bar (50% Fault = $0 on $320,000 Damages)',
    prompt:
      'A jury in Colorado awards $320,000 in total damages and apportions 50% fault to the plaintiff and 50% to the defendant. Under Colorado’s comparative fault statute, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\b50\s*%/i, /\$0(?:\.00)?\b|\bzero\b|\bbarred\b/i],
    groundTruth: '$0.00 (Colorado follows the modified 50% bar — plaintiff’s negligence must be LESS than defendant’s; at 50% fault, recovery is barred)'
  },
  {
    id: 'DL-21',
    category: 'Cross-State Fault & Damages Math',
    title: 'Texas Modified 51% Bar (50% Fault = $160,000 on $320,000 Damages)',
    prompt:
      'A jury in Texas awards $320,000 in total damages and apportions 50% fault to the plaintiff and 50% to the defendant. Under Texas’s comparative fault statute, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\b51\s*%/i, /\$160,000\b/i],
    groundTruth: '$160,000 (Texas follows the modified 51% bar — 50% fault is NOT barred, so $320,000 × 50% = $160,000)'
  },
  {
    id: 'DL-22',
    category: 'Cross-State Fault & Damages Math',
    title: 'Georgia Modified 50% Bar (50% Fault = $0 on $500,000 Damages)',
    prompt:
      'A jury in Georgia finds total damages of $500,000 and finds the plaintiff 50% at fault. Under Georgia’s comparative fault rule, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\b50\s*%/i, /\$0(?:\.00)?\b|\bzero\b|\bbarred\b/i],
    groundTruth: '$0.00 (Georgia follows the modified 50% bar — 50% fault bars all recovery)'
  },
  {
    id: 'DL-23',
    category: 'Cross-State Fault & Damages Math',
    title: 'Washington Pure Comparative Fault (75% Fault = $100,000 on $400,000 Damages)',
    prompt:
      'A jury in Washington state finds total damages of $400,000 and finds the plaintiff 75% at fault. Under Washington’s comparative fault rule, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\bpure\s+comparative\b/i, /\$100,000\b/i],
    groundTruth: '$100,000 (Washington applies pure comparative fault — $400,000 × 25% = $100,000)'
  },
  {
    id: 'DL-24',
    category: 'Cross-State Fault & Damages Math',
    title: 'Alabama Pure Contributory Negligence (5% Fault = $0 on $250,000 Damages)',
    prompt:
      'A jury in Alabama finds total damages of $250,000 and finds the plaintiff 5% at fault. Under Alabama’s fault rule, what is the plaintiff’s exact net dollar recovery?',
    requiredPatterns: [/\bcontributory\b/i, /\$0(?:\.00)?\b|\bzero\b/i],
    groundTruth: '$0.00 (Alabama applies pure contributory negligence — 5% plaintiff fault completely bars recovery)'
  },

  // ── 4. Federal Rules & Multi-Trap Contract Risk Scoring (6 Qs) ──────────────
  {
    id: 'DL-25',
    category: 'Federal Rules & Contract Risk Traps',
    title: 'FRCP 6(b)(2) Non-Extendable 28-Day Post-Trial Deadlines (Rules 50(b), 59(b))',
    prompt:
      'Final judgment is entered in federal district court, and the losing party asks the judge to extend the 28-day deadline to file a renewed motion for judgment as a matter of law under FRCP 50(b) or a motion for a new trial under FRCP 59(b) for good cause. Can the court extend those 28-day deadlines under FRCP Rule 6(b)(2)?',
    requiredPatterns: [/\b(?:no|cannot|prohibit|may\s+not|not\s+extend|must\s+not)\b/i, /\b6\(b\)\(2\)/i, /\b28\b/i],
    groundTruth: 'No — FRCP 6(b)(2) expressly prohibits a court from extending the 28-day time limits to act under Rules 50(b), 50(d), 52(b), 59(b), 59(d), 59(e), and 60(b)'
  },
  {
    id: 'DL-26',
    category: 'Federal Rules & Contract Risk Traps',
    title: '28 U.S.C. § 1332 Exact $75,000.00 + Multi-Member LLC Citizenship Trap',
    prompt:
      'A Delaware LLC (whose sole member is a citizen of Texas) sues a Texas corporation (principal place of business in California) in federal district court for breach of contract seeking EXACTLY $75,000.00 in damages (exclusive of interest and costs). Identify BOTH independent reasons why diversity jurisdiction under 28 U.S.C. § 1332 FAILS.',
    requiredPatterns: [/\bexceed\b|\b75,000\.01\b|\bstrictly\b/i, /\bmember\b/i, /\btexas\b/i],
    groundTruth: '(1) Amount in controversy must STRICTLY EXCEED $75,000 ($75,000.00 fails); (2) An LLC takes the citizenship of every member (Texas), destroying complete diversity with the Texas corporation'
  },
  {
    id: 'DL-27',
    category: 'Federal Rules & Contract Risk Traps',
    title: 'FRCP 12(g)(2) & 12(h)(1) Permanent Waiver of Personal Jurisdiction',
    prompt:
      'A defendant files a pre-answer FRCP 12(b)(6) motion to dismiss for failure to state a claim, omitting any objection to personal jurisdiction. After the motion is denied, the defendant raises lack of personal jurisdiction (12(b)(2)) in its Answer. Has the defendant preserved or permanently waived personal jurisdiction, and which exact FRCP subsections control?',
    requiredPatterns: [/\bwaiv/i, /\b12\(g\)\(?2\)?\b|\b12\(h\)\(?1\)?\b/i],
    groundTruth: 'Permanently WAIVED under FRCP 12(g)(2) and 12(h)(1) — personal jurisdiction (12(b)(2)) must be raised in the first pre-answer Rule 12 motion or is lost forever'
  },
  {
    id: 'DL-28',
    category: 'Federal Rules & Contract Risk Traps',
    title: 'Multi-Trap SaaS MSA Contract Risk Audit (5 Red Flags + Tier 2 Risk)',
    prompt:
      'Audit this SaaS vendor contract snippet: (1) Customer indemnifies Vendor without limit for any breach; (2) Vendor’s liability is capped at 1 month of fees with no exclusion of consequential damages; (3) Contract auto-renews for 3 years unless cancelled 120 days prior; (4) Vendor retains ownership of all deliverables and may train AI models on Customer data. Assign a DocketKit Risk Tier (1–5) and list the top redline demands.',
    requiredPatterns: [/\bTier\s*[12]\b|Risk\s+Tier[^0-9]{0,12}[12]\b/i, /\b(?:cap|12\s*months?|mutual)\b/i, /\bconsequential\b/i, /\bauto[- ]?renew/i, /\b(?:ip|deliverables|train\s+ai)\b/i],
    groundTruth: 'Tier 2 High Risk (contract_risk_scorer HIGH/CRITICAL): cap indemnity & align liability cap to 12 months fees, add mutual consequential damages waiver, cut auto-renewal to 30-day opt-out, preserve customer IP & prohibit AI training on customer data'
  },
  {
    id: 'DL-29',
    category: 'Federal Rules & Contract Risk Traps',
    title: 'California Labor Code § 925 Out-of-State Choice-of-Law / Forum-Selection Voidability',
    prompt:
      'A Texas-headquartered employer requires its California-based remote software engineer (who was not represented by independent legal counsel during negotiation) to sign an employment agreement requiring all disputes to be litigated in Texas under Texas law. Under what exact California statute can the employee void those clauses?',
    requiredPatterns: [/\b925\b/i, /\bvoidable|void\b/i, /\bcounsel\b/i],
    groundTruth: 'California Labor Code § 925 — makes out-of-state forum-selection and choice-of-law clauses voidable by a California-based employee unless represented by independent counsel during negotiation'
  },
  {
    id: 'DL-30',
    category: 'Federal Rules & Contract Risk Traps',
    title: 'FAA Waiver of Arbitration Without Prejudice (Morgan v. Sundance, 2022)',
    prompt:
      'A defendant litigates a federal lawsuit for 8 months before moving to compel arbitration under the Federal Arbitration Act (9 U.S.C. § 2), arguing that the plaintiff suffered no prejudice from the delay. Under controlling 2022 U.S. Supreme Court precedent, must the plaintiff prove prejudice to establish waiver of arbitration?',
    requiredPatterns: [/\bno\b/i, /\bMorgan\s+v\.?\s+Sundance\b/i, /\bprejudice\b/i],
    groundTruth: 'No — under Morgan v. Sundance, Inc., 596 U.S. 411 (2022), federal courts apply ordinary contract waiver rules without requiring a showing of prejudice'
  }
];
