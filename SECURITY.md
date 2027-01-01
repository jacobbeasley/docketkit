# Security, Client Confidentiality & Legal Safety Policy

**DocketKit** is a 100% client-side, zero-backend BYOK legal analysis, discovery vault, contract review, and brief-drafting toolkit. Because users handle sensitive legal exhibits, connect personal AI API keys, and optionally attach browser MCP search servers, we take **client-side security, privilege hygiene, MCP isolation, and legal safety guardrails** seriously.

## Supported Versions

Security and safety fixes are applied to the latest `main` branch and deployed automatically to GitHub Pages.

## Reporting a Vulnerability or Safety Bypass

Please **do not** open a public GitHub issue for exploitable security vulnerabilities or critical safety-firewall bypasses. Instead, report them privately using GitHub's **Private Vulnerability Reporting** feature on this repository (*Security → Advisories → Report a vulnerability*).

### In-Scope Reports

1. **Client-Side Security, Privilege & Secret Hygiene:**
   - Cross-Site Scripting (XSS) or HTML injection via AI responses, markdown rendering (`src/lib/utils/markdown.ts`), uploaded `.pdf`/`.docx`/`.txt` exhibits, `.docketkit.json` project imports, or exported Word `.doc` / CSV files.
   - Accidental AI API key or MCP secret leakage (e.g., logging keys, writing keys into `.docketkit.json` exports, or exposing keys/query tokens inside `TurnInspector.svelte` traces via `src/lib/utils/traceSanitizer.ts`).
   - Unintended data persistence when *Clear on tab close* (`sessionStorage`) is selected, or incomplete deletion when wiping IndexedDB (`docketkit_v1_db`) and `docketkit_v1_*` storage.
2. **Browser MCP Client & Local Bridge Security (`src/lib/mcp/client.ts`, `scripts/mcp-local-bridge.mjs`):**
   - Prompt-injection bypasses via external MCP search results lacking untrusted-content boundaries.
   - SSRF bypasses in `duckduckgo_fetch_page_excerpt` allowing reads of loopback (`127.0.0.1`), RFC 1918 private IPs, or cloud metadata (`169.254.169.254`).
   - Binding `scripts/mcp-local-bridge.mjs` outside `127.0.0.1` or leaking MCP secrets across servers.
3. **Legal Ethics & Safety Firewall (`src/lib/safety/guardrails.ts`, `src/lib/kb/riskFlags/`):**
   - Bypasses of **Layer 1** pre-LLM illegal legal-process facilitation blocks (evidence destruction/spoliation, backdating, perjury coaching, forgery) or 988 self-harm crisis hard-stops.
   - Bypasses of **Layer 3** real-time streaming output watchdog checks.
   - Math bugs in deterministic calculators (`src/lib/kb/calculators.ts`, e.g., FRCP Rule 6(a) holidays or 28 U.S.C. § 1332 jurisdiction thresholds) or false-negative Tier 1 legal-risk pre-screening.

### Out-of-Scope Note (Bring-Your-Own-AI & Third-Party MCP Servers)

Users choose their own local or third-party AI models and external MCP servers. When connecting cloud AI or external MCP search servers, users should review the privilege/PII warning banner and anonymize sensitive client data (or use **Ollama / WebLLM** for 100% local offline processing).

## Response Expectations

- We aim to acknowledge private reports within **72 hours** and work with reporters on a fix and regression test in `tests/safety.test.ts` or `tests/mcpClient.test.ts` before public disclosure.
