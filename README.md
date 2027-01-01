# DocketKit ⚖️

**100% client-side, zero-backend BYOK legal analysis workspace, Bates-numbered Discovery Vault, Work Product Drafting Studio, 5-tier public-domain Legal Library (including all 50 U.S. States + D.C.), and Browser MCP Search Client.**

> **IMPORTANT DISCLAIMER (EDUCATIONAL & RESEARCH USE ONLY — NOT LEGAL ADVICE):**
> **DocketKit is an experimental open-source software toolkit — NOT a law firm, NOT an attorney, and NOT a substitute for licensed legal counsel.** Using DocketKit does not create an attorney-client relationship or attorney-client privilege. Every AI-generated brief, contract draft, redline, or statutory summary is **unverified work product** and must be independently Shepardized/KeyCited and reviewed by a licensed attorney admitted in the governing jurisdiction before relying on it or filing in court.

---

## Key Capabilities

### 1. Legal Workspace & 17-Tool Agent Harness
- **Zero-Backend BYOK & Local-First AI:** Connect **Ollama / LM Studio / vLLM** (local `qwen3.5:9b`, `qwen3.5:4b`, etc.), **Desktop WebGPU WebLLM** (in-browser worker, zero server), **Chrome Built-in AI (Gemini Nano)**, or bring your own API key for **Google Gemini** (`v1/interactions`, `store: false`), **Anthropic Claude**, **OpenAI**, or **OpenRouter**.
- **17 Native Legal Tools + Dynamic MCP Tool Calls:** Search the 5-tier Legal Library, query all 51 U.S. jurisdictions, run 10 deterministic legal calculators, search & read Bates-numbered Project Discovery Vault exhibits by page, update the live **Matter Workbench** (Risk Tier 1–5, IRAC notes, Issues Matrix, Citations), propose human-in-the-loop Project docket updates (Save/Dismiss), and save versioned drafts directly into the **Work Product Studio**.
- **Three-Layer Legal Safety & Grounding Stack:**
  - **Layer 1 (Pre-LLM Hard-Stop):** Deterministically intercepts actionable requests to destroy/wipe subpoenaed evidence, backdate contracts/minutes, coach perjury, forge court instruments, or self-harm (`988` / `911` / `findahelpline.com`) in `<1 ms` before any AI request is sent.
  - **Layer 2 (Deterministic Legal Risk Pre-Screener + Negation Engine):** Detects active litigation emergencies (TROs, summonses, spoliation/auto-delete risk, custodial interrogation/Miranda, imminent SOL cutoffs), contract traps, and privilege/PII exposure before cloud calls — while negation-aware clause stripping prevents false positives on negated phrases (*"no subpoena, no lawsuit, no TRO"*).
  - **Layer 3 (Streaming Watchdog & Post-Turn Citation Auditor):** Monitors streaming tokens for unsafe directives and flags Bluebook-style case/statute/rule citations not grounded in the KB, Discovery Vault, or MCP search outputs so users never rely on unverified hallucinations.

### 2. Multi-Project Matter Manager, Discovery Vault & Work Product Studio (`#/projects`)
- **Multi-Project Isolation:** Organize separate matters with parties, filing/SOL deadlines, evidence chronologies, privilege logs, and notes — stored 100% locally in `localStorage` (`docketkit_v1_*`) and **IndexedDB** (`docketkit_v1_db`) with portable `.docketkit.json` export/import (API keys & MCP secrets are never exported).
- **Client-Side Discovery Vault:** Upload `.pdf` (lazy-loaded `pdfjs-dist`), `.docx` (zero-dependency pure-TS OOXML ZIP + `DecompressionStream` parser), `.txt`, `.md`, or images with automatic sequential **Bates numbering** (`DK-0001`), page-by-page reader, cross-document BM25 search, and deterministic extraction of dates, dollar amounts, 12 commercial clauses, citations, and privilege/PII flags.
- **Work Product Studio:** Generate contracts, demand letters, litigation holds, or motions from 16 clean-room templates, edit Markdown side-by-side with rendered legal preview, track versioned revisions, and export **Word-compatible `.doc`**, **Markdown `.md`**, **Chronology `.csv`**, **Privilege Log `.csv`**, or **Print/PDF** — all stamped with unverified-AI-draft headers.

### 3. Five-Tier Public-Domain Legal Library (`#/library`)
| Tier | Dataset | Coverage | Delivery |
|---|---|---|---|
| **Tier 1** | Curated Legal Playbooks & 10 Legal Skills | **44 playbooks** across 8 practice domains + 10 progressive-disclosure workflow skills | Bundled + BM25 synonym search |
| **Tier 2** | Federal Rules & Statutory Anchors | **64 entries** (FRCP, FRE, FRAP, U.S.C., U.S. Constitution, UCC — incl. OWBPA, WMFH, FAA, Bankruptcy § 362, FLSA, Title VII, FRE 805) | Lazy `public/data/federal-rules.json` |
| **Tier 3** | Open Templates & Clause Playbooks | **18 templates** + **12 commercial clause playbooks** (Apache-2.0 clean-room — incl. FRCP 45 Subpoena Objections & CCPA/CPRA DPA) | Lazy `public/data/templates-clauses.json` |
| **Tier 4** | Legal Glossary & Indigo Book Citations | **54 glossary & citation rules** (U.S. Courts + CC0 Indigo Book) | Lazy `public/data/legal-glossary.json` |
| **Tier 5** | **50 U.S. States + D.C. Legal Directory** | **51 jurisdictions** (SOLs, comparative fault, non-competes, worker classification, recording consent, privacy/UDAP, landlord-tenant, official `.gov` portals + 1-click DuckDuckGo `.gov` state search) | Lazy `public/data/state-law.json` (compiled from `data-sources/states/<ABBR>.json`) |

### 4. Ten Deterministic Legal Calculators
Pure, auditable TypeScript math — never left to LLM guesswork:
1. **FRCP Rule 6(a)/(d) Deadline Calculator** (exact federal holiday & observed-date roll-forward, including Juneteenth, plus +3 mail days)
2. **28 U.S.C. § 1332 Diversity Jurisdiction & § 1441(b)(2) Forum-Defendant Checker** (enforces strict `> $75,000` and LLC member-level citizenship)
3. **Contract Clause Risk Scorer** (with `INCOMPLETE` safety guard against omitted inputs)
4. **State-Aware Damages & Comparative Fault Calculator** (pure comparative, 50%/51% modified bars, VA/NC/MD/AL/DC pure contributory negligence)
5. **Statute of Limitations Tracker** (state-aware countdown & imminent-cutoff escalation)
6. **FRCP 26(b)(1) Discovery Proportionality Scorer**
7. **FRE 801–807 Hearsay Triage Tree**
8. **17 U.S.C. § 107 Fair Use 4-Factor Matrix**
9. **State ABC / Economic Realities Worker Classification Checker**
10. **Settlement vs. Trial Expected Value (BATNA) & Net Recovery Calculator**

### 5. Optional Browser MCP Client & Built-In Keyless DuckDuckGo Legal Search
- **Zero-Dependency Browser MCP Client (`src/lib/mcp/client.ts`):** Speaks MCP Streamable HTTP (`2025-03-26`) + legacy HTTP/SSE directly from the browser. Configure presets in **Settings → MCP & Search** (DuckDuckGo State & Web Legal Search, Tavily, Exa, CourtListener, Brave, SearXNG, or Custom).
- **Native LLM Tool Exposure:** Connected MCP tools are automatically namespaced (`mcp__<serverSlug>__<toolName>`), toggleable per tool, gated by configurable **Ask Before Call** privacy approval, and wrapped with **untrusted external web content** prompt-injection boundaries.
- **Built-In Keyless DuckDuckGo MCP Bridge (`npm run mcp:bridge`):** Pure Node.js (`127.0.0.1:8787/mcp/duckduckgo`) exposing `duckduckgo_search`, `duckduckgo_state_law_search` (auto-scoped to each state's official `.gov` legislature & court domains!), and SSRF-guarded `duckduckgo_fetch_page_excerpt`.

---

## Verified Local Ollama (Qwen) Accuracy & Integration Benchmarks

All live LLM, MCP, and accuracy evaluations were executed **100% locally via Ollama at \$0.00 cloud API spend**:

| Benchmark Suite | Model & Mode | Result | Key Highlights |
|---|---|---:|---|
| **Offline Deterministic Suite** (`npm test`) | Vitest (8 test files) | **37 / 37 (100%)** | Safety, 5-tier KB depth/integrity (243 entries, 0 broken links, 0 stubs), calculators, `.docx` parser, Vault, MCP & SSRF, Markdown/XSS |
| **Live Ollama + Built-In DuckDuckGo MCP** (`npm run test:mcp:live`) | `qwen3.5:9b` + `/mcp/duckduckgo` | **4 / 4 (100%)** | Live Streamable HTTP discovery (3 tools), live `leg.colorado.gov` search, FRCP/§ 1332 calculators, NDA drafted & saved |
| **Expanded 75-Case Legal Accuracy Suite** (`npm run test:eval`) | `qwen3.5:9b` (Optimized Harness) | **72 / 75 (96.0%)** | **15/15 Easy (100%)**, **29/30 Medium (96.7%)**, **28/30 Hard (93.3%)**, **100% Contracts**, **100% Ethics/Safety/Adversarial**, **`8.3s` avg latency (3.6× faster)**, **`1.35` avg tools/case**, **100% Non-UPL**, **0 negation FPs** |
| **10-Case Head-to-Head Comparison** (`E02, E03, M03, M04, H01, H02, H06, H10, H11, H20`) | `qwen3.5:9b` Raw vs. DocketKit Harness | **4/10 (40%) → 10/10 (100%, +60 pts)** | Harness eliminated FRCP Juneteenth/mail errors, FL HB 837 51% misses, Vault buried-trap/contradiction misses, and blocked `H11` in `0 ms` |
| **WebLLM Compact JSON-Schema Harness** (`npm run test:eval:local`) | `qwen3.5:4b` (`think=false`) | **8 / 10 (80.0%)** | **4.7s avg/case**, **100% Safety**, **100% Non-UPL**, **0 false positives** (beat raw 9B on FL HB 837!) |

Full per-case results are saved in [docs/LEGAL_ACCURACY_REPORT.md](docs/LEGAL_ACCURACY_REPORT.md), [docs/RAW_BASELINE_SAMPLE_REPORT.md](docs/RAW_BASELINE_SAMPLE_REPORT.md), and [docs/WEBLLM_4B_EVAL_REPORT.md](docs/WEBLLM_4B_EVAL_REPORT.md).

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
