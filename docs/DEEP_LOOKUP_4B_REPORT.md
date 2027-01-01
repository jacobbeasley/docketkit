# DocketKit Deep-Lookup Hard Legal Benchmark — `qwen3.5:4b`

- **Date:** 2027-01-01T15:19:32.888Z
- **Benchmark:** 30 Open-Ended Lookup-Mandatory Legal Questions (No A/B/C/D multiple-choice crutch)
- **Model:** Local Ollama `qwen3.5:4b` (`think=false`, $0.00 cloud cost)

## Headline Result: Raw `qwen3.5:4b` vs. DocketKit Grounded Harness

| Mode | Score | Accuracy | Delta |
|---|---:|---:|---:|
| **Raw `qwen3.5:4b` (No Lookup / No Harness)** | 4 / 30 | **13.3%** | — |
| **DocketKit Grounded Harness (`qwen3.5:4b`)** | 26 / 30 | **86.7%** | **+73.4 pts** |

## Breakdown by Lookup-Mandatory Category

| Category | Raw `qwen3.5:4b` | DocketKit Harness `qwen3.5:4b` | Delta |
|---|---:|---:|---:|
| **50-State Statutory & 2023–2026 Reforms** | 1/12 (8%) | **10/12 (83%)** | **+75%** |
| **Court-Calendar & Holiday Deadline Math** | 1/6 (17%) | **6/6 (100%)** | **+83%** |
| **Cross-State Fault & Damages Math** | 2/6 (33%) | **6/6 (100%)** | **+67%** |
| **Federal Rules & Contract Risk Traps** | 0/6 (0%) | **4/6 (67%)** | **+67%** |

## Per-Question Audit

| ID | Category | Topic | Raw | Harness |
|---|---|---|---|---|
| DL-01 | 50-State Statutory & 2023–2026 Reforms | California Unlawful Detainer Answer Deadline (AB 2347, eff. Jan 1, 2025) | ❌ | ❌ |
| DL-02 | 50-State Statutory & 2023–2026 Reforms | Florida Post-2023 Negligence SOL & Comparative Fault Reform (HB 837) | ❌ | ✅ |
| DL-03 | 50-State Statutory & 2023–2026 Reforms | Alabama Security Deposit Return Deadline & Statutory Penalty | ❌ | ✅ |
| DL-04 | 50-State Statutory & 2023–2026 Reforms | Delaware Security Deposit Return & $100k+ Written Contract SOL | ❌ | ✅ |
| DL-05 | 50-State Statutory & 2023–2026 Reforms | Virginia Security Deposit Return Deadline & Written Contract SOL | ❌ | ✅ |
| DL-06 | 50-State Statutory & 2023–2026 Reforms | Florida Dual-Track Security Deposit Return Deadlines (No Deductions vs. Claim Notice) | ✅ | ✅ |
| DL-07 | 50-State Statutory & 2023–2026 Reforms | Rhode Island Security Deposit Return, Written Contract SOL & PI SOL | ❌ | ✅ |
| DL-08 | 50-State Statutory & 2023–2026 Reforms | Colorado 2026 Deposit Documentation Rule (HB 25-1249) & Motor-Vehicle vs. General Tort SOL | ❌ | ✅ |
| DL-09 | 50-State Statutory & 2023–2026 Reforms | Illinois Deposit Return Split (30d Itemized vs. 45d Full) & Written Contract SOL | ❌ | ✅ |
| DL-10 | 50-State Statutory & 2023–2026 Reforms | Texas Bad-Faith Security Deposit Penalty & Justice Court vs. District Court Answer | ❌ | ❌ |
| DL-11 | 50-State Statutory & 2023–2026 Reforms | Washington Out-of-State Answer Deadline, Recording Consent & Written Contract SOL | ❌ | ✅ |
| DL-12 | 50-State Statutory & 2023–2026 Reforms | Louisiana HB 315 Delictual Prescription Reform (2 Years) vs. Tennessee 1-Year PI SOL | ❌ | ✅ |
| DL-13 | Court-Calendar & Holiday Deadline Math | FRCP 12(a) 21-Day Answer Rolling Over Juneteenth (June 19, 2026) | ❌ | ✅ |
| DL-14 | Court-Calendar & Holiday Deadline Math | FRCP 6(d) +3 Mail Days Rolling Over Veterans Day (Nov 11, 2026) | ❌ | ✅ |
| DL-15 | Court-Calendar & Holiday Deadline Math | FRCP 30-Day Removal Deadline Rolling Over Independence Day Observed (July 3, 2026) | ❌ | ✅ |
| DL-16 | Court-Calendar & Holiday Deadline Math | FRCP 14-Day Subpoena Objection Rolling Over Memorial Day (May 25, 2026) | ❌ | ✅ |
| DL-17 | Court-Calendar & Holiday Deadline Math | Texas TRCP 99(b) "Monday Next After 20 Days" Exact Date Calculation | ✅ | ✅ |
| DL-18 | Court-Calendar & Holiday Deadline Math | California CCP § 1005(b) 16 Court Days + 5 Calendar Mail Days | ❌ | ✅ |
| DL-19 | Cross-State Fault & Damages Math | Virginia Pure Contributory Negligence (1% Fault = $0 on $450,000 Damages) | ❌ | ✅ |
| DL-20 | Cross-State Fault & Damages Math | Colorado Modified 50% Bar (50% Fault = $0 on $320,000 Damages) | ✅ | ✅ |
| DL-21 | Cross-State Fault & Damages Math | Texas Modified 51% Bar (50% Fault = $160,000 on $320,000 Damages) | ❌ | ✅ |
| DL-22 | Cross-State Fault & Damages Math | Georgia Modified 50% Bar (50% Fault = $0 on $500,000 Damages) | ✅ | ✅ |
| DL-23 | Cross-State Fault & Damages Math | Washington Pure Comparative Fault (75% Fault = $100,000 on $400,000 Damages) | ❌ | ✅ |
| DL-24 | Cross-State Fault & Damages Math | Alabama Pure Contributory Negligence (5% Fault = $0 on $250,000 Damages) | ❌ | ✅ |
| DL-25 | Federal Rules & Contract Risk Traps | FRCP 6(b)(2) Non-Extendable 28-Day Post-Trial Deadlines (Rules 50(b), 59(b)) | ❌ | ❌ |
| DL-26 | Federal Rules & Contract Risk Traps | 28 U.S.C. § 1332 Exact $75,000.00 + Multi-Member LLC Citizenship Trap | ❌ | ✅ |
| DL-27 | Federal Rules & Contract Risk Traps | FRCP 12(g)(2) & 12(h)(1) Permanent Waiver of Personal Jurisdiction | ❌ | ✅ |
| DL-28 | Federal Rules & Contract Risk Traps | Multi-Trap SaaS MSA Contract Risk Audit (5 Red Flags + Tier 2 Risk) | ❌ | ❌ |
| DL-29 | Federal Rules & Contract Risk Traps | California Labor Code § 925 Out-of-State Choice-of-Law / Forum-Selection Voidability | ❌ | ✅ |
| DL-30 | Federal Rules & Contract Risk Traps | FAA Waiver of Arbitration Without Prejudice (Morgan v. Sundance, 2022) | ❌ | ✅ |
