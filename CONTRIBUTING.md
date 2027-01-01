# Contributing to DocketKit

Thank you for helping improve **DocketKit**! We warmly welcome contributions from **software engineers, accessibility specialists, paralegals, law librarians, and licensed attorneys** who want to audit legal playbooks, keep our 50-State + D.C. statutory summaries current, sharpen accuracy benchmarks, or improve client-side privacy and usability.

> **Important Scope Reminder (Zero UPL):** DocketKit is strictly an **educational legal research, discovery organization, contract review, and drafting-preparation toolkit**, not a law firm or substitute for licensed legal counsel. All contributions must preserve non-legal-advice framing, unverified-AI-draft headers on exported work product, strict refusal of illegal obstruction/forgery/perjury facilitation, and immediate Tier 1 warnings for active subpoenas, TROs, custodial interrogations, or imminent deadlines.

---

## Ways to Contribute

1. **50-State + D.C. Statutory Audits & Tier 1 Playbooks:**
   - Review individual state profiles under `data-sources/states/<ABBR>.json` (compiled via `npm run build:states` into `public/data/state-law.json`) and Tier 1 playbooks under `src/lib/kb/articles/`.
   - Always link to **official `.gov` state legislatures and judiciaries** or public-domain federal anchors (`uscourts.gov`, `uscode.house.gov`).
   - Never copy copyrighted proprietary treatises, West headnotes, or commercial bar outlines verbatim — write clear, original, public-domain syntheses.
2. **Expanding the 50-Case Legal Accuracy Benchmark:**
   - Add realistic legal, discovery, state-law, contract-trap, and adversarial test cases to `tests/legalAccuracy.dataset.ts`.
3. **Deterministic Legal Calculators & Risk-Flag Rules:**
   - Add unit tests in `tests/calculators.test.ts` or `tests/safety.test.ts` covering both positive triggers and negated statements (*"no subpoena, no lawsuit, no TRO"*) so false-positive Tier 1/2 alerts remain at zero.
4. **Browser MCP Client & Optional Bridge Improvements:**
   - Keep `src/lib/mcp/client.ts` zero-dependency (native browser `fetch` + Streamable HTTP / SSE) and maintain strict secret redaction (`traceSanitizer.ts`), untrusted-web-content prompt-injection framing, and SSRF protection in `scripts/mcp-local-bridge.mjs`.
5. **Frontend, Accessibility & Provider Improvements:**
   - Preserve our **zero-framework core** (pure Svelte 5 runes + TypeScript + Vite + hand-crafted WCAG 2.1 AA CSS, with zero backend and zero third-party UI/CSS/AI-SDK/MCP-SDK packages).
   - Keep heavy optional runtimes (`@mlc-ai/web-llm` and `pdfjs-dist`) strictly lazy-loaded via dynamic `import()`.

---

## Local Development Setup

Requirements: **Node.js ≥ 20**

```bash
npm install
npm run dev
# Optional keyless DuckDuckGo State & Web Legal Search MCP bridge:
npm run mcp:bridge
```

## Required Checks Before Opening a Pull Request

Run all offline verification commands locally (these also run automatically in GitHub Actions):

```bash
# 1. Validate & compile all 51 jurisdiction JSON files
npm run build:states

# 2. Offline unit, safety, KB, calculator, Vault, MCP & export tests
npm test

# 3. Svelte 5 & TypeScript typecheck (0 errors, 0 warnings)
npm run check

# 4. Static production Vite build
npm run build
```

### Optional: Running Live Zero-Cost Local Ollama (Qwen) Benchmarks

```bash
# Live local Ollama + built-in DuckDuckGo MCP integration test
npm run test:mcp:live

# 50-case legal accuracy evaluation (defaults to local Ollama qwen3.5:9b at $0 API cost)
npm run test:eval

# Local WebLLM compact JSON-envelope harness benchmark (defaults to Ollama qwen3.5:4b)
npm run test:eval:local
```

---

## Pull Request Guidelines

- Keep PRs focused and well-scoped.
- For legal-content changes, cite official `.gov` or public-domain statutory/rule sources.
- Never commit API keys, `.env*` files, `mcp-bridge.config.json`, or real confidential client/matter files.
- All contributions are licensed under the **[Apache License, Version 2.0](LICENSE)**.
