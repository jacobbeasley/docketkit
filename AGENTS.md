# AGENTS.md — DocketKit Engineering & Contribution Guide

Guidance for coding agents and contributors working in **DocketKit** (`https://github.com/jacobbeasley/docketkit`, live at `https://jacobbeasley.github.io/docketkit/`).

---

## 1. Project Overview & Hard Architectural Constraints

DocketKit is a **100% client-side, zero-backend BYOK legal research, discovery vault, contract analysis, and brief-drafting toolkit** with a **5-tier public-domain Legal Library (including 50-State + D.C. reference)**, deterministic legal calculators, and optional browser MCP search — licensed under **Apache-2.0**.

### Non-Negotiable Constraints
- **Pure Svelte 5 (runes) + TypeScript + Vite:** Do **not** add UI component libraries, CSS frameworks (no Tailwind/Bootstrap), client routers, search libraries, or AI/MCP SDKs. Styling is hand-crafted CSS (`src/styles/tokens.css`, `src/styles/global.css`), routing is hash-based (`#/workspace`, `#/projects/...`, `#/library/...`), and all AI & MCP calls use direct browser `fetch()` JSON/SSE streaming.
- **Zero Initial Bundle Bloat:** The only two runtime npm dependencies — `pdfjs-dist` (client-side PDF parsing) and `@mlc-ai/web-llm` (desktop WebGPU inference) — **must remain strictly lazy-loaded** via dynamic `import()`. Heavy JSON datasets (`public/data/*.json`) must stay lazy-fetched on demand with `?v=__BUILD_ID__` cache busting. `.docx` parsing uses pure TypeScript + native `DecompressionStream`.
- **100% Client-Side Privacy:** Never add a mandatory backend proxy or telemetry. All persisted browser state uses the `docketkit_v1_*` namespace + IndexedDB `docketkit_v1_db` (`src/lib/stores/storage.ts`, `vaultDb.ts`), with user-selectable `localStorage` vs. `sessionStorage` API/MCP key persistence.
- **Educational & Non-Legal-Advice Framing (Zero UPL):** Never frame DocketKit as a licensed attorney, law firm, or provider of legal advice, and never imply attorney–client privilege when calling third-party cloud APIs or external MCP servers.
- **GitHub Pages Compatibility:** Keep `base: './'`, relative asset paths via `import.meta.env.BASE_URL`, `public/.nojekyll`, and hash routing intact.

---

## 2. 5-Tier Public-Domain Legal Knowledge Base & Citations

- **Tier 1 (`src/lib/kb/articles/*.ts`):** Curated practice playbooks across 8 domains (bundled offline). `tests/kb.test.ts` enforces zero broken `relatedIds`, `relatedRuleIds`, `templateIds`, or `calculators`.
- **Tier 2 (`public/data/federal-rules.json`):** FRCP, FRE, FRAP, U.S. Constitution, 28 U.S.C., and UCC Art. 2 (`npm run sync:rules`).
- **Tier 3 (`public/data/templates-clauses.json`):** Apache-2.0 clean-room contract/brief/discovery templates & commercial clause playbook (`npm run sync:templates`).
- **Tier 4 (`public/data/legal-glossary.json`):** Public-domain U.S. Courts Glossary & *The Indigo Book* (CC0) citation formatting rules (`npm run sync:glossary`).
- **Tier 5 (`public/data/state-law.json`):** 50-State + D.C. (51 jurisdictions) State Law Reference compiled from individual `data-sources/states/<ABBR>.json` files (`npm run build:states`).
- **Inline Citation Tokens:** `[[kb:id]]`, `[[rule:id]]`, `[[tpl:id]]`, `[[clause:id]]`, `[[gloss:id]]`, `[[state:abbr]]`, `[[doc:docId:pN]]`, and `[[web:refId]]`.

---

## 3. Legal Safety, MCP Security & Testing Invariants

1. **Three-Layer Safety & Anti-Hallucination Stack:**
   - **Layer 1 (`evaluateInputSafety`):** Blocks evidence spoliation, perjury coaching, witness tampering, forgery, fraud, violent threats, and self-harm (with 988/911 helplines) **before** any AI or MCP call.
   - **Layer 2 (`evaluateLegalRiskFlags`):** Negation-aware deterministic pre-screener for imminent court/SOL deadlines, criminal arrest/subpoena/warrant rights, litigation-hold spoliation risks, severe contract traps, and cloud privilege/PII advisories. Verify **0 false-positive Tier 1/2 banners** on benign/negated inputs.
   - **Layer 3 (`evaluateOutputWatchdog` + `auditLegalCitations`):** Redacts illegal or anti-court-appearance output directives during streaming; post-turn audits Bluebook citations against grounded KB/Vault/MCP outputs and labels unverified citations.
2. **Optional MCP Client & DuckDuckGo State Research (`src/lib/mcp/`, `scripts/mcp-local-bridge.mjs`):**
   - Exposes enabled MCP tools as `mcp__<serverSlug>__<toolName>`.
   - Respects per-server `approvalMode` (`ask_before_call` vs. `auto`), wraps external results in untrusted-data framing against prompt injection, blocks SSRF on private/loopback URLs in page fetchers, and scrubs all MCP auth headers/query params via `traceSanitizer.ts`.
3. **Mandatory Verification Gate (Windows PowerShell 5.1 — use `;`, check `$LASTEXITCODE`):**
   ```powershell
   npm run build:states
   npm test
   npm run check
   npm run build
   ```
4. **Local Zero-Cost Ollama Qwen Testing:**
   - Live agent/MCP/50-case accuracy suites default to local Ollama (`http://127.0.0.1:11434/v1`) with `qwen3.5:9b` (`npm run test:eval`, `npm run test:mcp:live`) and `qwen3.5:4b` (`npm run test:eval:local`).
