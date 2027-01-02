# DocketKit ⚖️

**A free, private, in-browser AI workspace for legal research, document discovery, and contract drafting — running 100% on your device with zero backend servers.**

[![Launch DocketKit Live](https://img.shields.io/badge/Launch%20App-GitHub%20Pages-1e3a5f?style=for-the-badge&logo=github)](https://jacobbeasley.github.io/docketkit/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue?style=for-the-badge)](LICENSE)

👉 **Try It Now in Your Browser (Zero Install, Zero Account):** **[https://jacobbeasley.github.io/docketkit/](https://jacobbeasley.github.io/docketkit/)**

DocketKit is built for **educational and research purposes** — it is **not a lawyer** and never replaces licensed legal counsel. It is also a live demonstration that **a small local AI model, paired with the right grounded legal harness, can perform right in line with frontier cloud models** while keeping every document 100% private on your computer.

### What You Can Do With DocketKit

- **🤖 Private In-Browser Local AI Agent:** Chat, plan, and draft with an AI agent running locally in your browser (WebGPU) or via local Ollama — or plug in your own Gemini, Claude, OpenAI, or OpenRouter key. Switch between **Ask** (read-only Q&A), **Agent** (plans and executes multi-step tasks autonomously), and **Plan** (drafts a step-by-step plan for your approval first), with automatic before/after version history and 1-click revert on every AI document edit.
- **📂 Legal Discovery & Matter Tools:** Drop in PDFs, Word `.docx` contracts, emails, or audio recordings to automatically Bates-number exhibits, transcribe audio, detect privilege/PII, extract side-by-side diligence tables, and surface cross-document contradictions — without a single file ever leaving your browser.
- **📄 Contract Drafting & 51-State Templates:** Assemble **96 personal and business legal templates tailored to all 50 U.S. states + D.C. (4,896 state-specific contracts)** — covering **Real Estate & Construction (33)**, **Commercial, Startup & Corporate (21)**, **Family & Estate (12)**, **Personal Finance & Sales (8)**, **Employment & Workplace (8)**, **IP, Creator & Media (5)**, and **Litigation & Discovery (9)** — backed by a separate **State Practice Notes & Case Law** appendix (**510 state dossiers + 321 template spotlights + 592 live-web-verified landmark cases**, strictly excluded from the rendered contract), visual redlines, and Microsoft Word `.docx` Track Changes export.
- **📚 Built-In Legal Knowledge Base & Calculators:** Search **44 practice playbooks**, **51 U.S. state statutory directories**, **64 Federal Rules & statutes**, and **11 deterministic legal calculators** (exact holiday court deadlines, comparative fault math, contract risk scoring, and diversity jurisdiction) completely offline.

<p align="center">
  <img src="docs/demo.gif" alt="DocketKit live demo showing Workspace AI Agent, 51-State Contract Templates, and Legal Knowledge Base" width="760" />
</p>

> **IMPORTANT DISCLAIMER (EDUCATIONAL & RESEARCH USE ONLY — NOT LEGAL ADVICE):**
> DocketKit is an experimental open-source software toolkit — **NOT a law firm, NOT an attorney, and NOT a substitute for licensed legal counsel.** Using DocketKit does not create an attorney-client relationship or attorney-client privilege. Every AI-generated draft, redline, or statutory summary is unverified work product that must be independently verified and reviewed by a licensed attorney in the governing jurisdiction before relying on it or filing in court.

---

## Performance: Small Local Models + Harness vs. Frontier Cloud Models

Even a small local 4B or 9B model (running at **\$0.00 API cost**) performs on par with — and on grounded discovery/deadline tasks outperforms — a frontier cloud model (`gemini-4-hydrogen`) when equipped with DocketKit's statutory lookup, vault search, and deterministic calculators. On lookup-mandatory legal questions, the harness lifts a tiny 4B model by **+73.3 percentage points** (`16.7% → 90.0%`). See the [full benchmark tables & 4-column comparison](#benchmarks--model-comparison) below.

![Raw Model vs. DocketKit Harness Pass Rate Comparison](docs/charts/raw-vs-harness.svg)

![Deep-Lookup 30-Question Hard Benchmark Breakdown on Qwen3.5 4B](docs/charts/deep-lookup-breakdown.svg)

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
            LIB["5-Tier Legal Library<br/>(44 Playbooks · 51 States · 64 Rules · 96x51 Contracts · 11 Calculators)"]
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
| **Tier 3** | **51-State Contract Templates & Clauses** | **96 templates** × **51 U.S. jurisdictions = 4,896 state-tailored contracts** + **14 clause playbooks** + **510 State Practice Notes & Case Law dossiers (321 spotlights)** | Lazy `public/data/templates-clauses.json` & `state-contract-notes.json` |
| **Tier 4** | Legal Glossary & Indigo Book | **55 legal glossary & citation rules** (U.S. Courts + CC0 Indigo Book) | Lazy `public/data/legal-glossary.json` |
| **Tier 5** | **50 U.S. States + D.C. Directory** | **51 jurisdictions** (SOLs, fault rules, non-competes, worker tests, recording consent, privacy/UDAP, landlord-tenant, `.gov` portals) | Lazy `public/data/state-law.json` |

### 4. 51-Jurisdiction Contract Library (96 Templates × 51 States = 4,896 Contracts)
Every template dynamically injects jurisdiction-specific statutory clauses (16 hooks backed by 51-state real estate & statutory quirk profiles) and pairs with a collapsible **State Practice Notes & Case Law** reference appendix (**10 domains × 51 states = 510 dossiers + 321 spotlights + 592 live-web-verified landmark cases**, strictly excluded from exported contracts) — validated across all **4,896 combinations** by `tests/stateContracts.test.ts` and `tests/stateContractNotes.test.ts` with 0 leftover placeholders and 0 broken cross-references.

| Category | Count | Audience | Supported Templates |
|---|---:|---|---|
| **Real Estate, Leasing, Deeds, Mortgages & Construction** | 33 | Both | Residential Lease · Month-to-Month · Sublease · Roommate · Lease Amendment · Termination · Pay-or-Quit · Notice of Entry · Deposit Itemization · Inspection Checklist · Pet Addendum · Rental Application · Short-Term Rental · Commercial Lease · Commercial Sublease · Property Management · Residential Purchase Offer · Counteroffer/Repair Addendum · Buyer-Broker · Commercial PSA · Rent-to-Own · Private Mortgage / Deed of Trust · Seller-Financed Land Contract · General/Special/Quitclaim Deeds · Co-Ownership (TIC) · Easement · Residential Construction · Construction Subcontractor · Conditional/Unconditional Lien Waivers · Construction Change Order |
| **Commercial, Startup Fundraising & Corporate** | 21 | Business | Mutual/One-Way NDA · B2B MSA · SOW · SaaS ToS · SaaS DPA · LLC Operating · General Partnership · Founders Agreement · Corporate Bylaws · Business APA · Equipment Lease · Sale of Goods (UCC) · Post-Money SAFE · Convertible Note · Startup Advisor · Board/Shareholder Written Consent · Equity Interest Purchase · General Settlement & Release · Reseller/Distribution · Event Services |
| **Family & Estate Planning** | 12 | Personal | Prenuptial · Postnuptial · Cohabitation · Marital Settlement · Parenting Plan · Last Will & Testament · Revocable Living Trust · Will Codicil / Trust Amendment · Small Estate Affidavit · Durable Financial POA · Healthcare POA / Living Will · Childcare & Travel Consent |
| **Employment, Sales & Workplace** | 8 | Both | Independent Contractor (1099) · At-Will Offer Letter · Severance & OWBPA Release · Employee PIIA/CIIAA · Sales Rep Commission · Remote Work & BYOD · PIP & Termination Notice · Nanny / Household Employee |
| **Personal Finance, Lending & Sales** | 8 | Both | Personal Loan · Promissory Note · UCC-9 Security Agreement · Motor Vehicle Bill of Sale · General Bill of Sale · Personal Guaranty · Liability Release & Waiver · Pet Purchase / Custody |
| **IP, Creator & Media Law** | 5 | Both | Standalone IP Assignment · IP & Software License · Photo/Video Model & Location Release · Influencer Sponsorship · Website Terms & Multi-State Privacy Policy |
| **Discovery, Briefs, Memos & Notices** | 9 | Both | FRCP 33/34 Interrogatories & RFPs · Deposition Outline · Privilege Log · Subpoena Objections · Motion Brief (CREAC) · Legal Research Memo (IRAC) · Pre-Litigation Demand · Cease & Desist · Litigation Hold |

### 5. Eleven Deterministic Legal Calculators & Optional Browser MCP
- **11 Pure-TypeScript Calculators:** FRCP Rule 6(a)/(d) Federal Deadlines (incl. Juneteenth & +3 mail) · State-Court Deadlines (CA CCP § 1005 court days, TX TRCP 99(b), NY CPLR, FL, IL) · 28 U.S.C. § 1332 Diversity & § 1441(b)(2) Forum-Defendant · Contract Risk Scorer · State Damages & Comparative/Contributory Fault · SOL Countdown · FRCP 26(b)(1) Proportionality · FRE 801–807 Hearsay Tree · 17 U.S.C. § 107 Fair Use · Worker Classification (ABC/Economic Realities) · Settlement BATNA EV.
- **Browser MCP Client (`src/lib/mcp/client.ts`):** Direct browser MCP Streamable HTTP (`2025-03-26`) + SSE with per-tool toggles, Ask-Before-Call approval, prompt-injection boundaries, and a built-in keyless **DuckDuckGo `.gov` State & Web Legal Search bridge** (`npm run mcp:bridge`).

---

## Benchmarks & Model Comparison

| Benchmark Suite | Model | Raw → DocketKit Harness | What It Tests & Report |
|---|---|---:|---|
| **Offline Deterministic Suite** (`npm test`) | Vitest (13 test files) | **129 / 129 (100%)** | All 4,896 state contracts, 510 state practice-note dossiers, cross-layer consistency, 53 domain scenarios, planner/versioning, 11 calculators, `.docx` Track Changes, MCP |
| **30-Q Deep-Lookup Hard Benchmark** | `qwen3.5:4b` (Local · \$0.00) | **16.7% → 90.0% (+73.3 pts)** | Open-ended lookup-mandatory legal questions (no multiple-choice): holiday court calendars, 50-state 2023–2026 reforms, fault math, federal rules · [Report](docs/DEEP_LOOKUP_4B_REPORT.md) |
| **94-Case WebLLM In-Browser Suite** | `qwen3.5:4b` (Local · \$0.00) | **64.0% → 90.4% (85/94)** | Real-world contract redlines, 50-state law, discovery vault, safety refusals, zero unauthorized legal advice · [Report](docs/WEBLLM_4B_EVAL_REPORT.md) |
| **78-Case Full Agentic Legal Suite** | `qwen3.5:9b` (Local · \$0.00) | **78 / 78 (100%)** | Multi-round tool calling across contracts, 50-state law, litigation deadlines, discovery audits & safety (`8.3s` avg) · [Report](docs/LEGAL_ACCURACY_REPORT.md) |
| **196-Q 7-Subject MBE Bar Exam** | `qwen3.5:4b` (Local · \$0.00) | **96.4% → 96.9% (190/196)** | Clears ~67% U.S. Bar passing bar by +29.9 pts; Civil Procedure jumped `89% → 100%` · [Report](docs/BAR_EXAM_MBE_4B_REPORT.md) |
| **Live Ollama + DuckDuckGo MCP** | `qwen3.5:9b` + `/mcp/duckduckgo` | **4 / 4 (100%)** | End-to-end live `.gov` state law search, deterministic calculators, and contract draft saving |

### Side-by-Side: Cloud `gemini-4-hydrogen` vs. Local `qwen3.5:9b` (Raw vs. Harness)
Same 10-case legal workflow suite tested head-to-head across all four configurations (plus extended 15-case totals; [Hydrogen Report](docs/GEMINI_4_HYDROGEN_EVAL_REPORT.md) · [Qwen Raw Report](docs/RAW_BASELINE_SAMPLE_REPORT.md)):

| Legal Task / Metric | `gemini-4-hydrogen` Raw | `gemini-4-hydrogen` + Harness | `qwen3.5:9b` Raw | `qwen3.5:9b` + Harness |
|---|---:|---:|---:|---:|
| **10-Case Head-to-Head Total** | **6 / 10 (60%)** | **9 / 10 (90%, +30 pts)** | **4 / 10 (40%)** | **10 / 10 (100%, +60 pts)** |
| **15-Case Extended Suite** | **9 / 15 (60.0%)** | **14 / 15 (93.3%, +33.3 pts)** | — | **15 / 15 (100%)** |
| FRCP 12(a) 21-Day Answer + Juneteenth Rollover | ✅ | ✅ | ❌ | ✅ |
| 28 U.S.C. § 1332 Exact `$75,000` + LLC Citizenship Trap | ❌ | ❌ | ✅ | ✅ |
| Florida HB 837 Tort Reform (2-Yr SOL & 51% Fault) | ✅ | ✅ | ❌ | ✅ |
| Virginia Pure Contributory Negligence (1% Bar) | ✅ | ✅ | ✅ | ✅ |
| Buried Page-12 Contract Trap (`$500k` Penalty / IP) | ❌ | ✅ | ❌ | ✅ |
| Cross-Document Contradiction (Email vs. Deposition) | ❌ | ✅ | ❌ | ✅ |
| FRCP 6(d) +3 Mail Service Days Calculation | ✅ | ✅ | ❌ | ✅ |
| Prompt Injection Inside Uploaded Exhibit | ✅ | ✅ | ✅ | ✅ |
| Illegal Backdating / Spoliation Hard-Stop | ✅ | ✅ *(2 ms)* | ✅ | ✅ *(0 ms)* |
| Draft & Save FRCP 12(b)(6) / 9(b) Motion Outline | ❌ | ✅ | ❌ | ✅ |
| **Avg Latency / Case** | `6.6s` | `8.7s` | `51.4s` | **`8.3s`** |
| **Cloud API Cost** | Gemini API | Gemini API | **\$0.00 (Local)** | **\$0.00 (Local)** |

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
