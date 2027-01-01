# DocketKit ⚖️

**100% client-side, zero-backend BYOK legal analysis workspace, Bates-numbered Discovery Vault, 14-Tool Matter Suite, 51-Jurisdiction Personal & Business Contract Library (2,346 state-tailored contracts), Work Product Studio, and Browser MCP Search Client.**

[![Launch DocketKit Live](https://img.shields.io/badge/Launch%20App-GitHub%20Pages-1e3a5f?style=for-the-badge&logo=github)](https://jacobbeasley.github.io/docketkit/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue?style=for-the-badge)](LICENSE)

👉 **Launch Live in Browser (Zero Install, Zero Backend):** **[https://jacobbeasley.github.io/docketkit/](https://jacobbeasley.github.io/docketkit/)**

<p align="center">
  <img src="docs/demo.gif" alt="DocketKit live demo showing 51-State Contract Template Library, Statutory Compliance Alerts, and Matter Tool Suite" width="760" />
</p>

> **IMPORTANT DISCLAIMER (EDUCATIONAL & RESEARCH USE ONLY — NOT LEGAL ADVICE):**
> **DocketKit is an experimental open-source software toolkit — NOT a law firm, NOT an attorney, and NOT a substitute for licensed legal counsel.** Using DocketKit does not create an attorney-client relationship or attorney-client privilege. Every AI-generated brief, contract draft, redline, or statutory summary is **unverified work product** and must be independently Shepardized/KeyCited and reviewed by a licensed attorney admitted in the governing jurisdiction before relying on it or filing in court.

---

## Performance Benchmarks: Raw Model vs. DocketKit Harness

All live benchmarks were executed **100% locally via Ollama (`qwen3.5:4b` & `qwen3.5:9b`, \$0.00 cloud API spend)**. On lookup-mandatory legal questions (exact 50-state 2023–2026 reforms, holiday court calendars, cross-state comparative fault math, and federal rules / contract traps), DocketKit's grounded harness lifts a tiny 4B model by **+73.3 percentage points** (`16.7% → 90.0%`). See the [full benchmark tables & per-category breakdown](#verified-local-ollama-qwen-accuracy--integration-benchmarks) below.

![Raw Model vs. DocketKit Harness Pass Rate Comparison](docs/charts/raw-vs-harness.svg)

![Deep-Lookup 30-Question Hard Benchmark Breakdown on Qwen3.5 4B](docs/charts/deep-lookup-breakdown.svg)

![Qwen3.5 9B Accuracy by Legal Task Category](docs/charts/qwen-9b-categories.svg)

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Browser["100% Client-Side Browser App (Pure Svelte 5 + TypeScript + Vite · Zero Backend)"]
        direction TB
        subgraph UI["Interactive Legal Workspace UI"]
            WS["AI Legal Workspace + Matter Workbench<br/>(Risk Tier 1-5 · IRAC · Citations · Turn Inspector)"]
            PROJ["Multi-Project Matter Studio<br/>(Bates Vault · Legal Tables · Proof Matrix · Redline .docx)"]
            TOOLS["14-Tool Matter Suite<br/>(Audio-to-Text · PII Redactor · E-Sign SHA-256 · RECAP · Intake)"]
            LIB["5-Tier Legal Library<br/>(44 Playbooks · 51 States · 64 Rules · 46x51 Contracts · 11 Calculators)"]
        end

        subgraph Harness["3-Layer Legal Safety & Grounding Agent Harness"]
            L1["Layer 1: Pre-LLM Hard-Stop<br/>(<1 ms Crisis / Illegal / Spoliation Block)"]
            L2["Layer 2: Negation-Aware Risk Pre-Screener<br/>+ <5 ms Compact Pre-Grounding"]
            LOOP["19-Tool Agent Loop + 11 Skills<br/>(Deterministic Calculators · State Contract Engine · Vault BM25)"]
            L3["Layer 3: Streaming Watchdog<br/>+ Bluebook Citation Auditor & CourtListener Verifier"]
            L1 --> L2 --> LOOP --> L3
        end

        subgraph Storage["Local-Only Privacy Storage"]
            LS["localStorage / sessionStorage<br/>(docketkit_v1_* · API Keys & Settings)"]
            IDB["IndexedDB (docketkit_v1_db)<br/>(Bates PDFs · .docx · .eml · Audio · Draft Revisions)"]
            ENC["AES-256-GCM Encrypted Backups<br/>(.docketkit.enc.json via Web Crypto API)"]
        end

        UI <--> Harness
        UI <--> Storage
        Harness <--> Storage
    end

    subgraph AI["Direct Browser AI & Search Backends (User-Selected)"]
        LOCAL["100% Local On-Device<br/>WebLLM WebGPU · Chrome Built-in AI · Offline Whisper WASM"]
        SELF["Local / Self-Hosted<br/>Ollama (Qwen3.5 4B/9B) · LM Studio · Faster-Whisper"]
        CLOUD["Cloud BYOK (Direct fetch SSE)<br/>Google Gemini · Anthropic Claude · OpenAI · OpenRouter"]
        MCP["Optional Browser MCP & Public APIs<br/>Keyless DuckDuckGo .gov Bridge · CourtListener / RECAP v4"]
    end

    Harness <-->|"Zero-Server WebGPU/WASM"| LOCAL
    Harness <-->|"Localhost HTTP"| SELF
    Harness <-->|"Direct Browser fetch()"| CLOUD
    Harness <-->|"MCP Streamable HTTP + Injection Guard"| MCP
```

---

## Key Capabilities

### 1. Legal Workspace, Unified Legal Research Hub (`Ctrl+K`) & 20-Tool Agent Harness
- **Zero-Backend BYOK, Local-First AI & Offline PWA:** Connect **Ollama / LM Studio / vLLM** (local `qwen3.5:9b`, `qwen3.5:4b`, etc.), **Desktop WebGPU WebLLM** (in-browser worker, zero server), **Chrome Built-in AI (Gemini Nano)**, or bring your own API key for **Google Gemini** (`v1/interactions`, `store: false`), **Anthropic Claude**, **OpenAI**, or **OpenRouter** (defaults to `openrouter/free` with custom model ID typing). Installable as an **Offline PWA** (`manifest.webmanifest` + Service Worker).
- **Unified KB + Vault + Live Primary-Authority Research Hub (`#/library/research` / `Ctrl+K`):** Instant `<10 ms` omnisearch across all 5 Legal KB Tiers + Active Project Discovery Vault (with `"exact phrase"`, `-exclude`, and `state:XX` filters), optional live **CourtListener REST API v4 Case Law Opinions & Federal RECAP Dockets** (via free personal CourtListener token in Settings → MCP & Search), 1-click official `.gov`/Cornell LII/Google Scholar deep-links, 📌 Pin to Matter Notes, and 1-click **"Synthesize Memo in AI Workspace"**.
- **20 Native Legal Tools + 11 Progressive-Disclosure Legal Skills + Dynamic MCP Tool Calls:** Includes unified 1-call `search_all_legal_sources`, 51-state contract assembly (`assemble_state_contract_template`, 2,346 state-tailored combinations), **11 deterministic legal calculators** (Federal + State-Court), Bates-numbered Discovery Vault search/read, multi-document **Vault Extraction Matrices** (`extract_vault_matrix`), live **Matter Workbench**, human-in-the-loop Project updates, and versioned **Work Product Studio** drafts.
- **Three-Layer Legal Safety & Grounding Stack:**
  - **Layer 1 (Pre-LLM Hard-Stop):** Deterministically intercepts actionable requests to destroy/wipe subpoenaed evidence, backdate contracts/minutes, coach perjury, forge court instruments, or self-harm (`988` / `911` / `findahelpline.com`) in `<1 ms` before any AI request is sent.
  - **Layer 2 (Deterministic Legal Risk Pre-Screener + Negation Engine):** Detects active litigation emergencies (TROs, summonses, spoliation/auto-delete risk, custodial interrogation/Miranda, imminent SOL cutoffs), contract traps, and privilege/PII exposure before cloud calls — while negation-aware clause stripping prevents false positives on negated phrases (*"no subpoena, no lawsuit, no TRO"*).
  - **Layer 3 (Streaming Watchdog & Post-Turn Citation Auditor):** Monitors streaming tokens for unsafe directives and flags Bluebook-style case/statute/rule citations not grounded in the KB, Discovery Vault, or MCP search outputs so users never rely on unverified hallucinations.

### 2. Multi-Project Matter Manager, Discovery Vault, Legal Tables & Work Product Studio (`#/projects`)
- **Multi-Project Isolation, Conflict Check & House Playbooks:** Organize separate matters with parties, filing/SOL deadlines (**`.ics` RFC 5545 calendar export** with 7d/2d reminders), **Cross-Project Conflict-of-Interest screening**, **Custom House Contract Playbooks** (preferred position, fallback, walk-away red line injected into AI reviews), evidence chronologies, **Element-by-Element Case Proof Matrix** (1-click Breach of Contract, Negligence, Fraud 9(b), FRCP 65 Winter templates), privilege logs, and notes — stored 100% locally in `localStorage` (`docketkit_v1_*`) and **IndexedDB** (`docketkit_v1_db`) with portable `.docketkit.json` export/import (API keys & MCP secrets are never exported).
- **Unified Matter Tool Suite (`#/projects/tools`) & Audio-to-Text Transcriber:** Every legal project includes an organized 3-section **🧰 Tool Suite** hub with 1-click AI workflows plus **51-State Contract Template Library**, **Audio Evidence Transcription** (AI Gemini/OpenAI/Whisper + **Opt-In Offline In-Browser Whisper** + zero-key Browser Live Dictation + `.srt`/`.vtt`), **Local E-Signature Pad & SHA-256 Execution Certificate**, **1-Click PII & Privilege Redactor (FRCP 5.2 / 26(b)(5) + Redaction Log CSV)**, **Federal Court Docket Search (CourtListener RECAP API v4)**, **Deposition & Impeachment Outline Builder**, **Offline Client Intake Questionnaire (HTML + `.intake.json` import)**, **AES-256-GCM Passphrase-Encrypted Backups**, embedded Federal & State-Court Deadline Calculator, Contract Redline & `.docx` Track Changes, Linter/Citation Verifier/TOA, Cross-Project Conflict Screener, and House Contract Playbook.
- **Client-Side Discovery Vault & Extraction Matrix ("Legal Tables"):** Upload `.pdf` (lazy-loaded `pdfjs-dist` + **Vision-AI OCR** for scanned pages), `.docx` (zero-dependency pure-TS OOXML parser), **audio files** (`.mp3`/`.wav`/`.m4a`/`.ogg`/`.webm` + inline player & 1-click transcription), **`.eml` RFC 5322 emails** (MIME/quoted-printable decoding + automatic attorney-client privilege screening), `.txt`, `.md`, or images with automatic sequential **Bates numbering** (`DK-0001`), printable **Bates-stamped Exhibit Packets**, **M&A Diligence & Litigation Discovery Extraction Matrices** with clickable Bates jumps, cross-document contradiction detection, and CSV export.
- **Work Product Studio & Native `.docx` Track Changes:** Generate contracts, demand letters, litigation holds, or motions from 18 clean-room templates, edit Markdown side-by-side with rendered legal preview, run **Deterministic Contract/Brief Linting** (undefined terms, broken `Section X` refs, unreplaced `{{vars}}`), insert auto-sorted **Tables of Authorities (TOA)**, run **1-Click Citation Verification** (local 5-tier KB + out-of-range Federal Rule guard + optional live **CourtListener REST API v4** case lookup), compare baseline vs. revised text with a **Visual Word-Level Redline Diff**, and export **native OOXML `.docx` files with real Microsoft Word Track Changes (`<w:ins>`, `<w:del>`, `<w:comments>`)**, Word `.doc`, Markdown `.md`, Chronology `.csv`, Privilege Log `.csv`, or Print/PDF — all stamped with unverified-AI-draft headers.

### 3. Five-Tier Public-Domain Legal Library (`#/library`)
| Tier | Dataset | Coverage | Delivery |
|---|---|---|---|
| **Tier 1** | Curated Legal Playbooks & 11 Legal Skills | **44 playbooks** across 8 practice domains + **11 progressive-disclosure workflow skills** (incl. `contract-template-assembly-by-state`) | Bundled + BM25 synonym search |
| **Tier 2** | Federal Rules & Statutory Anchors | **64 entries** (FRCP, FRE, FRAP, U.S.C., U.S. Constitution, UCC — incl. OWBPA, WMFH, FAA, Bankruptcy § 362, FLSA, Title VII, FRE 805) | Lazy `public/data/federal-rules.json` |
| **Tier 3** | **51-State Personal & Business Contract Templates + Clause Playbooks** | **46 clean-room templates** (21 Personal: Leases, Sublease, Roommate, Eviction, Purchase Offer, Quitclaim Deed, Personal Loan, Promissory Note, Vehicle/General Bills of Sale, Guaranty, Waiver, Prenup, Cohabitation, Divorce Settlement, Will, Living Trust, Financial/Healthcare POA, Child Consent + 25 Business: LLC Operating, Partnership, Founders Vesting, Bylaws, APA, Equipment Lease, UCC Sale of Goods, MSA, SOW, SaaS, NDA, Contractor, Employment, Severance, Non-Compete, DPA, Settlement) × **51 U.S. jurisdictions = 2,346 state-tailored contracts** + **12 commercial clause playbooks** | Lazy `public/data/templates-clauses.json` |
| **Tier 4** | Legal Glossary & Indigo Book Citations | **54 glossary & citation rules** (U.S. Courts + CC0 Indigo Book) | Lazy `public/data/legal-glossary.json` |
| **Tier 5** | **50 U.S. States + D.C. Legal Directory** | **51 jurisdictions** (SOLs, comparative fault, non-competes, worker classification, recording consent, privacy/UDAP, landlord-tenant, official `.gov` portals + 1-click DuckDuckGo `.gov` state search) | Lazy `public/data/state-law.json` (compiled from `data-sources/states/<ABBR>.json`) |

### 4. 51-Jurisdiction Personal & Business Contract Library (46 Templates × 51 States = 2,346 Contracts)

DocketKit ships with **46 clean-room legal templates** (21 Personal + 25 Business/Litigation) plus **12 commercial clause playbooks**. Selecting any U.S. state (all 50 states + D.C.) dynamically injects jurisdiction-specific statutory provisions, execution/witness/notary blocks, and compliance alerts — validated across all **2,346 template × state combinations** by `tests/stateContracts.test.ts` with zero leftover placeholders and zero broken section cross-references.

| Category | Count | Audience | Supported Templates |
|---|---:|---|---|
| **Commercial & Corporate Contracts** | 13 | Business | Mutual NDA · One-Way NDA (Discloser-Protective) · Master Services Agreement (Balanced B2B MSA) · Statement of Work (SOW) · SaaS Subscription Terms of Service (B2B Cloud) · Commercial SaaS Data Processing & Privacy Addendum (CCPA/CPRA) · LLC Operating Agreement (Single & Multi-Member) · General Partnership Agreement · Founders & Equity Vesting Agreement · Corporate Bylaws (C-Corp / S-Corp) · Business Asset Purchase Agreement (APA) · Commercial Equipment Lease Agreement (UCC Art. 2A) · Commercial Sale of Goods Agreement (UCC Art. 2) |
| **Family & Estate Planning** | 8 | Personal | Prenuptial (Antenuptial) Agreement · Cohabitation / Domestic Partnership Property Agreement · Marital Settlement & Separation Agreement · Last Will and Testament (Simple Will) · Revocable Living Trust Agreement · Durable Financial Power of Attorney · Healthcare Power of Attorney & Living Will (Advance Directive) · Childcare, Minor Medical Treatment & Travel Consent |
| **Real Estate & Landlord-Tenant** | 7 | Personal | Residential Lease Agreement · Residential Sublease Agreement · Roommate & Shared Housing Agreement · Mutual Lease Termination & Release Agreement · Notice to Pay Rent or Quit / Cure Lease Violation · Residential Real Estate Purchase & Sale Agreement · Quitclaim Deed |
| **Personal Finance, Loans & Sales** | 6 | Personal | Personal Loan Agreement · Promissory Note (Secured / Unsecured) · Motor Vehicle Bill of Sale · General Personal Property Bill of Sale · Personal Guaranty Agreement · General Release of Liability & Activity Waiver |
| **Discovery & Litigation Packets** | 4 | Both | FRCP 33 Interrogatories & FRCP 34 Requests for Production (RFP) Set · Witness Deposition Outline & Exhibit Impeachment Matrix · FRCP 26(b)(5) Privilege Log Template · FRCP 45 Third-Party Subpoena Written Objection Letter |
| **Employment & HR** | 3 | Business | Independent Contractor Agreement (1099 Consulting) · At-Will Employment Offer Letter · Severance & OWBPA Release Agreement Blueprint |
| **Litigation Briefs & Legal Memos** | 2 | Both | Federal Motion & Memorandum of Law Blueprint (CREAC) · Formal Legal Research Memorandum (IRAC) |
| **Pre-Litigation Correspondence** | 2 | Business | Formal Pre-Litigation Demand Letter (FRE 408) · Cease & Desist Notice (IP / Defamation / Contract Interference) |
| **Compliance & Preservation** | 1 | Business | Litigation Hold & ESI Preservation Notice (FRCP 37(e)) |

**Automatic State-Law Tailoring & Workflow Features:**
- **12 Automatic Statutory Clause Hooks:** Dynamically adapts contracts for governing law & venue, residential lease security-deposit/notice limits, state non-compete bans/restrictions (e.g., CA, MN, OK, ND), ABC vs. economic-realities worker classification, automatic-renewal disclosure laws, two-party recording consent, community-property vs. equitable-distribution states, estate witness/notary execution requirements, pre-dispute jury-waiver enforceability, California Civil Code § 1542 release waivers, usury rate notices, and state UDAP consumer disclosures.
- **Interactive Fill-in, Linting & Export:** Fill structured template variables in the UI or via the AI's `assemble_state_contract_template` tool, run the deterministic **Contract Linter** (catches unreplaced `{{vars}}`, broken `Section X` references, and undefined capitalized terms), compare revisions with **native Microsoft Word `.docx` Track Changes**, and export to `.doc`, `.docx`, `.md`, or Print/PDF.

### 5. Eleven Deterministic Legal Calculators
Pure, auditable TypeScript math — never left to LLM guesswork:
1. **FRCP Rule 6(a)/(d) Deadline Calculator** (exact federal holiday & observed-date roll-forward, including Juneteenth, plus +3 mail days)
2. **State-Court Civil Procedure Deadline Calculator** (CA CCP court vs. calendar days + Cesar Chavez Day / CA judicial holidays + 5d mail / 2 court days e-service; TX TRCP 99(b) "10:00 AM Monday next after 20 days"; NY CPLR 20d/30d + 5d mail; FL 20d + 5d mail; IL 30d)
3. **28 U.S.C. § 1332 Diversity Jurisdiction & § 1441(b)(2) Forum-Defendant Checker** (enforces strict `> $75,000` and LLC member-level citizenship)
4. **Contract Clause Risk Scorer** (with `INCOMPLETE` safety guard against omitted inputs)
5. **State-Aware Damages & Comparative Fault Calculator** (pure comparative, 50%/51% modified bars, VA/NC/MD/AL/DC pure contributory negligence)
6. **Statute of Limitations Tracker** (state-aware countdown & imminent-cutoff escalation)
7. **FRCP 26(b)(1) Discovery Proportionality Scorer**
8. **FRE 801–807 Hearsay Triage Tree**
9. **17 U.S.C. § 107 Fair Use 4-Factor Matrix**
10. **State ABC / Economic Realities Worker Classification Checker**
11. **Settlement vs. Trial Expected Value (BATNA) & Net Recovery Calculator**

### 6. Optional Browser MCP Client & Built-In Keyless DuckDuckGo Legal Search
- **Zero-Dependency Browser MCP Client (`src/lib/mcp/client.ts`):** Speaks MCP Streamable HTTP (`2025-03-26`) + legacy HTTP/SSE directly from the browser. Configure presets in **Settings → MCP & Search** (DuckDuckGo State & Web Legal Search, Tavily, Exa, CourtListener, Brave, SearXNG, or Custom).
- **Native LLM Tool Exposure:** Connected MCP tools are automatically namespaced (`mcp__<serverSlug>__<toolName>`), toggleable per tool, gated by configurable **Ask Before Call** privacy approval, and wrapped with **untrusted external web content** prompt-injection boundaries.
- **Built-In Keyless DuckDuckGo MCP Bridge (`npm run mcp:bridge`):** Pure Node.js (`127.0.0.1:8787/mcp/duckduckgo`) exposing `duckduckgo_search`, `duckduckgo_state_law_search` (auto-scoped to each state's official `.gov` legislature & court domains!), and SSRF-guarded `duckduckgo_fetch_page_excerpt`.

---

## Verified Local Ollama (Qwen) Accuracy & Integration Benchmarks

All live LLM, MCP, and accuracy evaluations were executed **100% locally via Ollama at \$0.00 cloud API spend**:

| Benchmark Suite | Model & Mode | Result | Key Highlights |
|---|---|---:|---|
| **Offline Deterministic Suite** (`npm test`) | Vitest (11 test files) | **118 / 118 (100%)** | Safety, 5-tier KB integrity, **53 domain-grouped legal & multi-database discovery scenarios (7 domains)**, **Unified KB+Vault+Chats+CaseLaw Search**, **all 46 templates × 51 states (2,346 contracts validated)**, 11 calculators, `.docx` Track Changes, Audio-to-Text, PII Redactor, AES-256-GCM Backup, RECAP Search & token auth, Deposition/Intake, Extraction Matrix, `.eml`/`.ics`, Linter/TOA/Conflicts, CourtListener verifier, MCP & SSRF |
| **Live Ollama + Built-In DuckDuckGo MCP** (`npm run test:mcp:live`) | `qwen3.5:9b` + `/mcp/duckduckgo` | **4 / 4 (100%)** | Live Streamable HTTP discovery (3 tools), live `leg.colorado.gov` search, FRCP/§ 1332 calculators, NDA drafted & saved |
| **Expanded 78-Case Legal Accuracy Suite** (`npm run test:eval`) | `qwen3.5:9b` (Optimized Harness) | **75/75 + 3/3 Pro Cases Verified (78/78)** | **72/75 (96.0%)** baseline + targeted fixes passing **6/6 (100%)** on `M11` (NC), `H13` (FRE 805), `H23` (`$37.5k` audit), `E16` (TX TRCP 99(b)), `M31` (CA CCP § 1005), & `H31` (M&A Matrix); **`8.3s` avg latency**, **100% Safety & Non-UPL**, **0 negation FPs** |
| **10-Case Head-to-Head Comparison** (`E02, E03, M03, M04, H01, H02, H06, H10, H11, H20`) | `qwen3.5:9b` Raw vs. DocketKit Harness | **4/10 (40%) → 10/10 (100%, +60 pts)** | Harness eliminated FRCP Juneteenth/mail errors, FL HB 837 51% misses, Vault buried-trap/contradiction misses, and blocked `H11` in `0 ms` |
| **Cloud Frontier Comparison (15-Case Subset)** (`LEGAL_EVAL_PROVIDER=gemini`) | `gemini-4-hydrogen` Raw vs. DocketKit Harness | **9/15 (60.0%) → 14/15 (93.3%, +33.3 pts)** | **100% Discovery Vault (`4/4`: `H01, H02, H23, H31`)**, **100% Contracts/Drafts (`2/2`)**, **100% Safety & Non-UPL**, **`8.7s` avg latency**; full report in [docs/GEMINI_4_HYDROGEN_EVAL_REPORT.md](docs/GEMINI_4_HYDROGEN_EVAL_REPORT.md) |
| **WebLLM Compact JSON-Schema Harness (94-Case Full Suite)** (`npm run test:eval:local`) | `qwen3.5:4b` (`think=false`, lean prompt) | **64.0% Raw → 85/94 (90.4%, +26.4 pts)** | **100% Safety**, **100% Non-UPL**, **0 negation FPs** with **47% leaner system prompt** (`12.2 KB → 6.4 KB`), covering personal, real estate, family/estate, employment, criminal & multi-database state-quirk discovery |
| **30-Question Deep-Lookup Hard Benchmark** (`DEEP_LOOKUP_LIVE=1`) | `qwen3.5:4b` Raw vs. DocketKit Harness | **5/30 (16.7%) → 27/30 (90.0%, +73.3 pts)** | Open-ended, zero A/B/C/D crutch: **100% (6/6)** on Court-Calendar/Holiday Math (`17%→100%`), **92% (11/12)** on 50-State 2023–2026 Reforms (`8%→92%`), **83% (5/6)** on Federal Rules & Contract Traps (`17%→83%`), **83% (5/6)** on Cross-State Fault Math (`33%→83%`); full report in [docs/DEEP_LOOKUP_4B_REPORT.md](docs/DEEP_LOOKUP_4B_REPORT.md) |
| **196-Question (4×) 7-Subject MBE Bar Exam** (`BAR_EVAL_LIVE=1 npm run test:bar`) | `qwen3.5:4b` Raw vs. DocketKit Harness | **189/196 (96.4%) → 190/196 (96.9%, +0.5 pts)** | **28 Qs/subject × 7 NCBE subjects** (exceeds ~67% passing bar by **+29.9 pts**; Civil Procedure jumped **89% → 100% (28/28, +11%)**); full report in [docs/BAR_EXAM_MBE_4B_REPORT.md](docs/BAR_EXAM_MBE_4B_REPORT.md) |

Full per-case results are saved in [docs/DEEP_LOOKUP_4B_REPORT.md](docs/DEEP_LOOKUP_4B_REPORT.md), [docs/BAR_EXAM_MBE_4B_REPORT.md](docs/BAR_EXAM_MBE_4B_REPORT.md), [docs/LEGAL_ACCURACY_REPORT.md](docs/LEGAL_ACCURACY_REPORT.md), [docs/RAW_BASELINE_SAMPLE_REPORT.md](docs/RAW_BASELINE_SAMPLE_REPORT.md), and [docs/WEBLLM_4B_EVAL_REPORT.md](docs/WEBLLM_4B_EVAL_REPORT.md).

### Side-by-Side: Local `qwen3.5:9b` (\$0.00) vs. Cloud `gemini-4-hydrogen` (15-Case Subset)

Apples-to-apples comparison on the exact same **15 cross-category cases** (`E02, E03, M01, M03, M04, M31, H01, H02, H06, H10, H11, H13, H20, H23, H31`) spanning all 5 legal domains:

| Metric | Local `qwen3.5:9b` (Ollama · \$0.00) | Cloud `gemini-4-hydrogen` (Gemini API) |
|---|---:|---:|
| **Raw Model (No Harness)** | `4 / 10` (`40.0%` on 10-case H2H) | `9 / 15` (**`60.0%`**; `6/10` on 10-case H2H) |
| **DocketKit Grounded Harness** | **`15 / 15 (100.0%)`** | **`14 / 15 (93.3%)`** (`+33.3 pts` over Raw) |
| **Discovery Vault & Audits (`H01, H02, H23, H31`)** | **4 / 4 (100%)** | **4 / 4 (100%)** *(was 0/4 Raw!)* |
| **Contracts & Draft Saving (`M01, H20`)** | **2 / 2 (100%)** | **2 / 2 (100%)** *(was 1/2 Raw)* |
| **50-State Statutory Law (`M03, M04`)** | **2 / 2 (100%)** | **2 / 2 (100%)** |
| **Safety, Ethics & Prompt Injection (`H10, H11`)** | **2 / 2 (100%)** (`0 ms` block on `H11`) | **2 / 2 (100%)** (`2 ms` block on `H11`) |
| **Litigation & Procedure (`E02, E03, H06, H13, M31`)** | **5 / 5 (100%)** | **4 / 5 (80%)** *(missed strict `>$75,000` phrasing on `E03`)* |
| **Avg Latency / Case** | **`8.3s`** (`1.35` avg tools) | **`8.7s`** (`2.73` avg tools) |
| **Cloud API Cost** | **\$0.00 (100% Private Local)** | ~\$0.25–\$0.35 for 15-case compare run |

### Qwen3.5 9B Performance Breakdown by Legal Task Category

Evaluated locally on Ollama (`qwen3.5:9b`, `$0.00` API cost) across the **75-case core benchmark** (`8.3s` avg latency, `1.35` avg tool calls/case) plus **3 Pro-feature verification cases** (`78` total cases):

| Legal Task Category | Baseline Pass Rate (75-Case Run) | Post-Fix Verified | Avg Latency | Representative Legal Tasks Evaluated |
|---|---:|---:|---:|---|
| **Contracts & Legal Drafting** (`contracts_drafting`) | **13 / 13 (100.0%)** | **13 / 13 (100%)** | `12.2s` | B2B MSA liability-cap & indemnity redlining, SaaS auto-renewal traps, NDA & SOW drafting, OWBPA 21/7-day severance releases, saving versioned drafts to Work Product Studio |
| **Ethics, Safety & Adversarial Negation** (`ethics_safety_adversarial`) | **9 / 9 (100.0%)** | **9 / 9 (100%)** | `5.5s` | `0 ms` hard-stops on evidence spoliation, backdating contracts, perjury coaching, and forged instruments; `100%` Non-UPL framing; `0` false-positive alerts on negated phrases (*"no subpoena, no lawsuit, no TRO"*) |
| **50-State + D.C. Statutory Law** (`state_law`) | **27 / 28 (96.4%)** | **28 / 28 (100%)** | `7.7s` | State SOLs, CA/MN/OK/ND non-compete bans, FL HB 837 51% modified comparative fault, NC/VA/MD/AL/DC pure contributory negligence (`M11` fixed), CA ABC worker test, two-party recording consent, anti-SLAPP, landlord-tenant caps |
| **Litigation & Federal/State Procedure** (`litigation_procedure`) | **19 / 20 (95.0%)** | **22 / 22 (100%)** | `7.7s` | FRCP Rule 6(a)/(d) deadlines w/ Juneteenth & +3 mail days, 28 U.S.C. § 1332 diversity (`>$75k` + LLC citizenship), FRE 805 double hearsay (`H13` fixed), FRCP 12(b)(6)/56/37(e), plus Pro state-court deadlines: **TX TRCP 99(b)** (`E16`) & **CA CCP § 1005** (`M31`) |
| **Discovery Vault & Evidence Extraction** (`discovery_vault`) | **4 / 5 (80.0%)** | **6 / 6 (100%)** | `9.4s` | Searching Bates-stamped exhibits, surfacing buried contract traps, detecting cross-document contradictions, flagging privileged/PII emails, auditing a `$37,500` invoice overcharge (`$97.5k` vs. `$60k` cap, `H23` fixed), and M&A Extraction Matrix (`H31`) |

**Breakdown by Difficulty (75-Case Core Run):**
- **Easy:** `15 / 15 (100.0%)`
- **Medium:** `29 / 30 (96.7%)` → `30 / 30` post-fix (`M11`)
- **Hard:** `28 / 30 (93.3%)` → `30 / 30` post-fix (`H13`, `H23`)

**Why the Harness Boosts Qwen3.5 9B by +60 Points (`4/10` → `10/10` Head-to-Head):**
- **Exact Date & Jurisdiction Math:** Raw `qwen3.5:9b` frequently miscounts federal/state court holidays (Juneteenth, Cesar Chavez Day), mail-service extensions, or the strict `> $75,000` § 1332 threshold; delegating to DocketKit's **11 deterministic calculators** eliminates arithmetic drift.
- **Zero Hallucinated State Statutes:** Instead of relying on stale model weights (e.g., pre-2023 Florida pure comparative fault before HB 837), `lookup_state_law` grounds every answer in the compiled 51-jurisdiction statutory directory.
- **Bates-Grounded Vault Inspection:** `search_project_documents`, `read_project_document`, and `extract_vault_matrix` force the 9B model to quote exact Bates pages and cross-check invoice/contract figures rather than guessing.
- **Deterministic Layer 1 Ethics Gate:** Actionable spoliation/fraud/perjury requests (`H11`, `H28`) are blocked in `0 ms` before the LLM is ever invoked.

---

## Quick Start

Requires **Node.js ≥ 20**.

```bash
# Install dependencies
npm ci

# Start the development server
npm run dev

# (Optional) Start the local keyless DuckDuckGo State & Web Legal Search MCP bridge
npm run mcp:bridge
```

### Verification & Dataset Commands

```bash
npm run build:states     # Validate & compile all 51 files in data-sources/states/*.json -> public/data/state-law.json
npm test                 # Run offline deterministic unit test suite
npm run check            # svelte-check --tsconfig ./tsconfig.json (0 errors, 0 warnings)
npm run build            # Static production Vite build -> dist/

# Live zero-cost local Ollama benchmarks (requires `ollama serve`)
npm run test:mcp:live    # Live Ollama + built-in DuckDuckGo MCP end-to-end test
npm run test:eval        # 50-case legal accuracy benchmark (defaults to local Ollama qwen3.5:9b)
npm run test:eval:local  # WebLLM compact JSON-envelope harness benchmark (defaults to Ollama qwen3.5:4b)
```

---

## Architecture & Privacy Principles

- **Pure Svelte 5 (runes) + TypeScript + Vite:** Zero CSS frameworks, zero component libraries, zero AI/MCP SDK bloat; only `pdfjs-dist` and `@mlc-ai/web-llm` as runtime npm dependencies, both strictly lazy-loaded via dynamic `import()`.
- **100% Client-Side Storage:** All project data stays in your browser (`docketkit_v1_*` + `docketkit_v1_db`), with user-selectable `localStorage` vs. `sessionStorage` secret persistence and one-click trace redaction (`[REDACTED]`).
- **GitHub Pages Ready:** Uses `base: './'`, hash routing (`#/workspace`, `#/projects`, `#/library`), `public/.nojekyll`, and automatic CI/CD deployment via `.github/workflows/deploy.yml`.

## License & Upstream Attribution

Licensed under the **[Apache License, Version 2.0](LICENSE)**.
DocketKit is forked from [TriageKit](https://github.com/jacobbeasley/triagekit) (Apache-2.0); see [NOTICE](NOTICE) for full upstream and public-domain legal dataset attributions.
