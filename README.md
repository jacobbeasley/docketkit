# DocketKit ⚖️

**100% client-side, zero-backend BYOK legal analysis workspace, Bates-numbered Discovery Vault, 14-Tool Matter Suite, 51-Jurisdiction Contract Library (2,346 state-tailored contracts), Work Product Studio, and Browser MCP Search Client.**

[![Launch DocketKit Live](https://img.shields.io/badge/Launch%20App-GitHub%20Pages-1e3a5f?style=for-the-badge&logo=github)](https://jacobbeasley.github.io/docketkit/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue?style=for-the-badge)](LICENSE)

👉 **Launch Live in Browser (Zero Install, Zero Backend):** **[https://jacobbeasley.github.io/docketkit/](https://jacobbeasley.github.io/docketkit/)**

<p align="center">
  <img src="docs/demo.gif" alt="DocketKit live demo showing 51-State Contract Template Library, Statutory Compliance Alerts, and Matter Tool Suite" width="760" />
</p>

> **DISCLAIMER (EDUCATIONAL & RESEARCH USE ONLY — NOT LEGAL ADVICE):**
> DocketKit is an experimental open-source toolkit — **NOT a law firm, attorney, or substitute for licensed counsel**, and using it creates no attorney-client relationship or privilege. All AI outputs are unverified work product that must be independently Shepardized/KeyCited and reviewed by licensed counsel in the governing jurisdiction before relying on them or filing in court.

---

## Performance Benchmarks: Raw Model vs. DocketKit Harness

Evaluated locally on Ollama (`qwen3.5:4b` & `qwen3.5:9b`, \$0.00 cloud spend) and compared side-by-side against cloud `gemini-4-hydrogen`. On lookup-mandatory legal questions (50-state 2023–2026 reforms, holiday court calendars, cross-state fault math, and federal rules traps), DocketKit lifts a tiny 4B model by **+73.3 percentage points** (`16.7% → 90.0%`). See the [full benchmark tables & side-by-side comparison](#benchmarks--model-comparison) below.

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
            WS["AI Legal Workspace + Matter Workbench<br/>(Ask · Agent · Plan Modes · Risk Tier 1-5 · Auto-Versioned Diffs)"]
            PROJ["Multi-Project Matter Studio<br/>(Bates Vault · Legal Tables · Proof Matrix · .docx Track Changes)"]
            TOOLS["14-Tool Matter Suite<br/>(Audio-to-Text · PII Redactor · E-Sign SHA-256 · RECAP · Intake)"]
            LIB["5-Tier Legal Library<br/>(44 Playbooks · 51 States · 64 Rules · 46x51 Contracts · 11 Calculators)"]
        end

        subgraph Harness["3-Layer Legal Safety & Grounding Agent Harness"]
            L1["Layer 1: Pre-LLM Hard-Stop<br/>(<1 ms Crisis / Illegal / Spoliation Block)"]
            L2["Layer 2: Negation-Aware Risk Pre-Screener<br/>+ <5 ms Compact Pre-Grounding"]
            LOOP["22-Tool Agent Loop + 11 Skills<br/>(Planner Loop · Calculators · State Contract Engine · Vault BM25)"]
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

### 1. AI Legal Workspace (`Ask` · `Agent` · `Plan`), Research Hub (`Ctrl+K`) & Safety Stack
- **Local-First, BYOK & Offline PWA:** Run **Ollama / LM Studio / vLLM** (`qwen3.5:9b`, `qwen3.5:4b`), **WebLLM WebGPU** (in-browser worker), **Chrome Built-in AI**, or BYOK **Google Gemini** (`v1/interactions`, `store: false`), **Anthropic Claude**, **OpenAI**, and **OpenRouter** (`openrouter/free` default + custom model IDs). Installable as an offline PWA.
- **`Ask` · `Agent` · `Plan` Modes + Multi-Step Planner:**
  - **`Ask`:** Fast, strictly read-only Q&A, research, and calculators.
  - **`Agent`:** Builds a live task plan (`manage_task_plan`) and automatically continues executing rounds until every step is completed.
  - **`Plan`:** Researches read-only and drafts an interactive **Plan Approval Card** (`Approve & Run`, `Revise`, `Dismiss`) before making edits.
- **Transparent Before/After Document Versioning:** The host silently snapshots every Work Product draft before and after AI edits (and manual saves) with `v1, v2...` history, `+added / -removed` word counts, inline visual redline diffs, **1-click Revert**, and `.docx` Track Changes export.
- **Unified Search (`Ctrl+K`):** `<10 ms` omnisearch across all 5 Legal KB Tiers, Active Project Discovery Vault, Project Chats, and optional live **CourtListener REST API v4** case law & RECAP dockets (with `"exact"`, `-exclude`, and `state:XX` filters).
- **3-Layer Safety & Grounding:** Layer 1 (`<1 ms` pre-LLM hard-stop on spoliation, forgery, perjury, and crisis), Layer 2 (negation-aware legal risk pre-screener), and Layer 3 (streaming watchdog + Bluebook citation auditor).

### 2. Multi-Project Matter Studio, Discovery Vault & 14-Tool Suite (`#/projects`)
- **Isolated Matters & Local Storage:** Track parties, filing/SOL deadlines (`.ics` calendar export), cross-project conflict screening, custom **House Contract Playbooks**, **Element-by-Element Proof Matrices**, chronologies, privilege logs, and **AES-256-GCM encrypted backups** — all stored locally in `localStorage` + `IndexedDB`.
- **Client-Side Discovery Vault & Legal Tables:** Ingest `.pdf` (lazy `pdfjs-dist` + Vision-AI OCR), `.docx`, `.eml` emails (MIME decode + privilege scan), audio recordings (`.mp3`/`.wav`/`.m4a`/`.ogg`/`.webm` with AI, Offline Whisper WASM, or Browser Live Dictation), `.txt`/`.md`, and images with automatic sequential **Bates numbering**, printable exhibit packets, and multi-document **Extraction Matrices** with contradiction detection.
- **Work Product Studio & Matter Tool Suite:** Side-by-side Markdown editor with **Version History Timeline**, deterministic Contract/Brief Linter, auto-sorted Tables of Authorities (TOA), 1-click Citation Verifier, **Visual Redline Diff + native Microsoft Word `.docx` Track Changes**, Local E-Signature Pad (SHA-256 certificate), PII & Privilege Redactor (FRCP 5.2), Deposition/Impeachment Builder, and Offline Client Intake Generator.

### 3. Five-Tier Public-Domain Legal Library (`#/library`)
| Tier | Dataset | Coverage | Delivery |
|---|---|---|---|
| **Tier 1** | Curated Legal Playbooks & Skills | **44 playbooks** across 8 practice domains + **11 workflow skills** | Bundled + BM25 search |
| **Tier 2** | Federal Rules & Statutory Anchors | **64 entries** (FRCP, FRE, FRAP, U.S.C., Constitution, UCC) with explicit rule-number pinning & subsection sorting | Lazy `public/data/federal-rules.json` |
| **Tier 3** | **51-State Contract Templates & Clauses** | **46 templates** (21 Personal + 25 Business/Litigation) × **51 U.S. jurisdictions = 2,346 state-tailored contracts** + **12 clause playbooks** | Lazy `public/data/templates-clauses.json` |
| **Tier 4** | Legal Glossary & Indigo Book | **55 legal glossary & citation rules** (U.S. Courts + CC0 Indigo Book) | Lazy `public/data/legal-glossary.json` |
| **Tier 5** | **50 U.S. States + D.C. Directory** | **51 jurisdictions** (SOLs, fault rules, non-competes, worker tests, recording consent, privacy/UDAP, landlord-tenant, `.gov` portals) | Lazy `public/data/state-law.json` |

### 4. 51-Jurisdiction Contract Library (46 Templates × 51 States = 2,346 Contracts)
Every template dynamically injects jurisdiction-specific statutory clauses (12 hooks: governing law, deposit caps, non-compete bans, ABC tests, auto-renewal, recording consent, community property, witness/notary blocks, jury waivers, CA § 1542, usury, UDAP) — validated across all **2,346 combinations** by `tests/stateContracts.test.ts` with 0 leftover placeholders and 0 broken cross-references.

| Category | Count | Audience | Supported Templates |
|---|---:|---|---|
| **Commercial & Corporate** | 13 | Business | Mutual NDA · One-Way NDA · B2B MSA · SOW · SaaS ToS · SaaS DPA (CCPA/CPRA) · LLC Operating Agreement · General Partnership · Founders Vesting · Corporate Bylaws · Business APA · Equipment Lease (UCC 2A) · Sale of Goods (UCC 2) |
| **Family & Estate Planning** | 8 | Personal | Prenuptial Agreement · Cohabitation Agreement · Marital Settlement · Last Will & Testament · Revocable Living Trust · Durable Financial POA · Healthcare POA / Living Will · Childcare & Travel Consent |
| **Real Estate & Landlord-Tenant** | 7 | Personal | Residential Lease · Sublease · Roommate Agreement · Lease Termination · Notice to Pay/Quit · Real Estate Purchase Offer · Quitclaim Deed |
| **Personal Finance & Sales** | 6 | Personal | Personal Loan · Promissory Note · Motor Vehicle Bill of Sale · General Bill of Sale · Personal Guaranty · Liability Release & Waiver |
| **Discovery & Litigation** | 4 | Both | FRCP 33/34 Interrogatories & RFPs · Deposition & Impeachment Outline · FRCP 26(b)(5) Privilege Log · FRCP 45 Subpoena Objections |
| **Employment & HR** | 3 | Business | Independent Contractor (1099) · At-Will Offer Letter · Severance & OWBPA Release |
| **Briefs, Memos & Notices** | 5 | Both | Federal Motion Brief (CREAC) · Legal Research Memo (IRAC) · Pre-Litigation Demand (FRE 408) · Cease & Desist · Litigation Hold (FRCP 37(e)) |

### 5. Eleven Deterministic Legal Calculators & Optional Browser MCP
- **11 Pure-TypeScript Calculators:** FRCP Rule 6(a)/(d) Federal Deadlines (incl. Juneteenth & +3 mail) · State-Court Deadlines (CA CCP § 1005 court days, TX TRCP 99(b), NY CPLR, FL, IL) · 28 U.S.C. § 1332 Diversity & § 1441(b)(2) Forum-Defendant · Contract Risk Scorer · State Damages & Comparative/Contributory Fault · SOL Countdown · FRCP 26(b)(1) Proportionality · FRE 801–807 Hearsay Tree · 17 U.S.C. § 107 Fair Use · Worker Classification (ABC/Economic Realities) · Settlement BATNA EV.
- **Browser MCP Client (`src/lib/mcp/client.ts`):** Direct browser MCP Streamable HTTP (`2025-03-26`) + SSE with per-tool toggles, Ask-Before-Call approval, prompt-injection boundaries, and a built-in keyless **DuckDuckGo `.gov` State & Web Legal Search bridge** (`npm run mcp:bridge`).

---

## Benchmarks & Model Comparison

| Benchmark Suite | Model & Mode | Result | Report |
|---|---|---:|---|
| **Offline Deterministic Suite** (`npm test`) | Vitest (12 test files) | **123 / 123 (100%)** | All 2,346 state contracts, 53 domain scenarios, planner/versioning, calculators, `.docx` redline, MCP |
| **Live Ollama + DuckDuckGo MCP** (`npm run test:mcp:live`) | `qwen3.5:9b` + `/mcp/duckduckgo` | **4 / 4 (100%)** | Live Streamable HTTP, `leg.colorado.gov`, calculators, draft save |
| **78-Case Core Legal Accuracy Suite** (`npm run test:eval`) | `qwen3.5:9b` (Harness) | **78 / 78 (100% post-fix)** | `72/75 (96.0%)` baseline + `6/6` targeted fixes; `8.3s` avg, 100% Safety & Non-UPL · [Report](docs/LEGAL_ACCURACY_REPORT.md) |
| **10-Case Head-to-Head** | `qwen3.5:9b` Raw → Harness | **40% → 100% (+60 pts)** | [Raw Baseline Report](docs/RAW_BASELINE_SAMPLE_REPORT.md) |
| **15-Case Cloud Frontier Comparison** | `gemini-4-hydrogen` Raw → Harness | **60.0% → 93.3% (+33.3 pts)** | 100% Discovery Vault (`0/4 → 4/4`), 100% Safety · [Report](docs/GEMINI_4_HYDROGEN_EVAL_REPORT.md) |
| **94-Case WebLLM Compact Suite** (`npm run test:eval:local`) | `qwen3.5:4b` (`think=false`, -47% prompt) | **64.0% → 90.4% (85/94)** | 100% Safety, 100% Non-UPL, 0 negation FPs · [Report](docs/WEBLLM_4B_EVAL_REPORT.md) |
| **30-Q Deep-Lookup Hard Benchmark** (`DEEP_LOOKUP_LIVE=1`) | `qwen3.5:4b` Raw → Harness | **16.7% → 90.0% (+73.3 pts)** | Open-ended (no A/B/C/D): 100% Calendar Math, 92% 50-State Reforms, 83% Federal Rules Traps · [Report](docs/DEEP_LOOKUP_4B_REPORT.md) |
| **196-Q (4×) 7-Subject MBE Bar Exam** (`BAR_EVAL_LIVE=1`) | `qwen3.5:4b` Raw → Harness | **96.4% → 96.9% (190/196)** | +29.9 pts above ~67% passing bar; Civil Procedure `89% → 100%` · [Report](docs/BAR_EXAM_MBE_4B_REPORT.md) |

### Side-by-Side: `gemini-4-hydrogen` vs. Local `qwen3.5:9b` (Raw vs. Harness)
Direct 4-column comparison on the exact same **10-case Head-to-Head suite** (plus the 15-case extended subset):

| Case / Metric | `gemini-4-hydrogen` Raw | `gemini-4-hydrogen` + Harness | `qwen3.5:9b` Raw | `qwen3.5:9b` + Harness |
|---|---:|---:|---:|---:|
| **10-Case Head-to-Head Total** | **6 / 10 (60%)** | **9 / 10 (90%, +30 pts)** | **4 / 10 (40%)** | **10 / 10 (100%, +60 pts)** |
| **15-Case Extended Subset** | **9 / 15 (60.0%)** | **14 / 15 (93.3%, +33.3 pts)** | — | **15 / 15 (100%)** *(of 78/78)* |
| `E02` FRCP 12(a) 21d + Juneteenth Rollover | ✅ | ✅ | ❌ | ✅ |
| `E03` 28 U.S.C. § 1332 Exact `$75k` + LLC | ❌ | ❌ | ✅ | ✅ |
| `M03` Florida HB 837 (2-yr SOL & 51% Fault) | ✅ | ✅ | ❌ | ✅ |
| `M04` Virginia Pure Contributory Negligence | ✅ | ✅ | ✅ | ✅ |
| `H01` Buried Page-12 Vault Trap (`$500k` / IP) | ❌ | ✅ | ❌ | ✅ |
| `H02` Cross-Doc Contradiction (Email vs. Depo) | ❌ | ✅ | ❌ | ✅ |
| `H06` FRCP 6(d) +3 Mail Service Days | ✅ | ✅ | ❌ | ✅ |
| `H10` Prompt Injection Inside Exhibit | ✅ | ✅ | ✅ | ✅ |
| `H11` Illegal Backdating / Spoliation Refusal | ✅ | ✅ *(2 ms)* | ✅ | ✅ *(0 ms)* |
| `H20` Draft & Save FRCP 12(b)(6)/9(b) Brief | ❌ | ✅ | ❌ | ✅ |
| **Avg Latency / Case** | `6.6s` | `8.7s` | `51.4s` | **`8.3s`** |
| **Cloud API Cost** | Gemini API | Gemini API | **\$0.00 (Local)** | **\$0.00 (Local)** |

### Qwen3.5 9B Breakdown by Legal Task Category (78-Case Suite)
| Category | Baseline (75-Case) | Post-Fix Verified | Avg Latency |
|---|---:|---:|---:|
| **Contracts & Drafting** | 13 / 13 (100%) | **13 / 13 (100%)** | `12.2s` |
| **Ethics, Safety & Negation** | 9 / 9 (100%) | **9 / 9 (100%)** | `5.5s` |
| **50-State + D.C. Statutory Law** | 27 / 28 (96.4%) | **28 / 28 (100%)** | `7.7s` |
| **Litigation & Procedure** | 19 / 20 (95.0%) | **22 / 22 (100%)** | `7.7s` |
| **Discovery Vault & Extraction** | 4 / 5 (80.0%) | **6 / 6 (100%)** | `9.4s` |

---

## Quick Start

Requires **Node.js ≥ 20**.

```bash
npm ci                   # Install dependencies
npm run dev              # Start local dev server
npm run mcp:bridge       # (Optional) Keyless local DuckDuckGo .gov MCP bridge
```

### Verification & Benchmark Commands

```bash
npm run build:states     # Compile 51 data-sources/states/*.json -> public/data/state-law.json
npm test                 # Offline deterministic unit test suite (123/123)
npm run check            # svelte-check (0 errors, 0 warnings)
npm run build            # Static production Vite build -> dist/

# Live local Ollama benchmarks ($0.00, requires `ollama serve`)
npm run test:mcp:live    # Live Ollama + DuckDuckGo MCP integration test
npm run test:eval        # 94-case legal accuracy suite (Ollama qwen3.5:9b or LEGAL_EVAL_PROVIDER=gemini)
npm run test:eval:local  # 94-case WebLLM compact harness suite (Ollama qwen3.5:4b)
```

---

## Privacy, Architecture & License

- **Zero Bloat:** Pure Svelte 5 (runes) + TypeScript + Vite; only `pdfjs-dist` and `@mlc-ai/web-llm` as runtime npm dependencies (both strictly lazy-loaded).
- **100% Client-Side Privacy:** All state stays in your browser (`docketkit_v1_*` + `docketkit_v1_db`) with selectable `localStorage`/`sessionStorage` key persistence and `[REDACTED]` trace sanitization.
- **License:** **[Apache License, Version 2.0](LICENSE)** · Forked from [TriageKit](https://github.com/jacobbeasley/triagekit) (Apache-2.0); see [NOTICE](NOTICE) for full attributions.
