#!/usr/bin/env node
/**
 * DocketKit Optional Local MCP Companion Server & CORS/Stdio Bridge
 * Zero external npm dependencies (pure Node.js >= 20).
 *
 * Binds strictly to 127.0.0.1:8787 (override port via MCP_BRIDGE_PORT).
 *
 * Built-in endpoint:
 *   POST http://127.0.0.1:8787/mcp/duckduckgo
 *   - Speaks full MCP Streamable HTTP (2025-03-26 JSON-RPC 2.0)
 *   - Exposes 3 keyless legal research tools:
 *       1. duckduckgo_search
 *       2. duckduckgo_state_law_search (auto-scoped to each state's official .gov domains!)
 *       3. duckduckgo_fetch_page_excerpt (SSRF-guarded public page reader)
 *
 * Optional proxy/stdio routes via gitignored `mcp-bridge.config.json`:
 *   {
 *     "routes": {
 *       "tavily": { "type": "http_proxy", "targetUrl": "https://mcp.tavily.com/mcp/" },
 *       "brave":  { "type": "stdio", "command": "npx", "args": ["-y", "@modelcontextprotocol/server-brave-search"], "env": { "BRAVE_API_KEY": "..." } }
 *     }
 *   }
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchDuckDuckGo, searchStateLawDuckDuckGo } from './ddg-state-research.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DUCKDUCKGO_MCP_TOOLS = [
  {
    name: 'duckduckgo_search',
    description:
      'Search the public web via DuckDuckGo (keyless, privacy-friendly) for statutes, regulations, judicial analyses, or legal updates. Never include confidential client names or PII.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Anonymized legal search query.' },
        site_filter: {
          type: 'string',
          description: 'Optional site filter such as "site:uscourts.gov" or "site:law.cornell.edu".'
        },
        max_results: { type: 'integer', description: 'Max search results (1–10, default 5).' }
      },
      required: ['query']
    }
  },
  {
    name: 'duckduckgo_state_law_search',
    description:
      'Search an individual U.S. state’s statutory/court law via DuckDuckGo, automatically targeting that state’s official .gov legislature and judiciary domains from DocketKit’s 51-jurisdiction State Law KB.',
    inputSchema: {
      type: 'object',
      properties: {
        state_code: {
          type: 'string',
          description: '2-letter U.S. state/DC code (e.g., "CA", "TX", "NY", "CO", "FL", "DC").'
        },
        legal_topic: {
          type: 'string',
          description: 'Specific legal topic (e.g., "non-compete salary threshold 2026", "security deposit return days", "statute of limitations breach of contract").'
        },
        official_gov_only: {
          type: 'boolean',
          description: 'If true (recommended first), restrict search to official state .gov legislature and court portals.'
        },
        max_results: { type: 'integer', description: 'Max search results (1–8, default 5).' }
      },
      required: ['state_code', 'legal_topic']
    }
  },
  {
    name: 'duckduckgo_fetch_page_excerpt',
    description:
      'Fetch and extract clean readable plain text from a public https:// legal or official .gov URL returned by search so you can verify exact statutory language.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Public https:// URL to read.' },
        max_chars: { type: 'integer', description: 'Maximum characters to return (default 4500, max 9000).' }
      },
      required: ['url']
    }
  }
];

/**
 * SSRF Guard: strictly blocks non-HTTP(S), localhost, loopback, IPv6 private,
 * link-local metadata (169.254.169.254), and RFC1918 private LAN addresses.
 */
export function isPublicSafeHttpUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^f[cd][0-9a-f]{2}:/i.test(host) ||
      /^fe80:/i.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function stripHtmlToReadableText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<\/(?:p|div|li|tr|h[1-6]|section|article|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function handleBuiltInDuckDuckGoTool(name, args) {
  if (name === 'duckduckgo_search') {
    const res = await searchDuckDuckGo(String(args?.query || ''), {
      siteFilter: typeof args?.site_filter === 'string' ? args.site_filter : '',
      maxResults: Number(args?.max_results || 5)
    });
    return {
      content: [{ type: 'text', text: JSON.stringify(res, null, 2) }],
      isError: false
    };
  }

  if (name === 'duckduckgo_state_law_search') {
    const res = await searchStateLawDuckDuckGo({
      stateCode: String(args?.state_code || ''),
      legalTopic: String(args?.legal_topic || ''),
      officialGovOnly: args?.official_gov_only !== false,
      maxResults: Number(args?.max_results || 5)
    });
    return {
      content: [{ type: 'text', text: JSON.stringify(res, null, 2) }],
      isError: false
    };
  }

  if (name === 'duckduckgo_fetch_page_excerpt') {
    const targetUrl = String(args?.url || '').trim();
    if (!isPublicSafeHttpUrl(targetUrl)) {
      return {
        content: [{ type: 'text', text: JSON.stringify({ error: 'Blocked non-public or unsafe URL by SSRF guard.' }) }],
        isError: true
      };
    }
    const maxChars = Math.max(500, Math.min(9000, Number(args?.max_chars || 4500)));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DocketKitLegalResearch/1.0)',
          Accept: 'text/html,text/plain;q=0.9,*/*;q=0.8'
        },
        signal: controller.signal
      });
      if (!res.ok) {
        return {
          content: [{ type: 'text', text: JSON.stringify({ url: targetUrl, error: `HTTP ${res.status}` }) }],
          isError: true
        };
      }
      const raw = await res.text();
      const text = stripHtmlToReadableText(raw).slice(0, maxChars);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ url: targetUrl, charCount: text.length, excerpt: text }, null, 2)
          }
        ],
        isError: false
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    content: [{ type: 'text', text: JSON.stringify({ error: `Unknown DuckDuckGo MCP tool '${name}'.` }) }],
    isError: true
  };
}

function loadBridgeConfig() {
  const cfgPath = path.join(ROOT, 'mcp-bridge.config.json');
  if (!fs.existsSync(cfgPath)) return { routes: {} };
  try {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  } catch {
    return { routes: {} };
  }
}

const stdioWorkers = new Map();

function getOrStartStdioWorker(slug, routeCfg) {
  if (stdioWorkers.has(slug)) return stdioWorkers.get(slug);
  const child = spawn(routeCfg.command, routeCfg.args || [], {
    env: { ...process.env, ...(routeCfg.env || {}) },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  let buffer = '';
  const pending = new Map();
  child.stdout.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        if (msg.id !== undefined && pending.has(msg.id)) {
          const { resolve } = pending.get(msg.id);
          pending.delete(msg.id);
          resolve(msg);
        }
      } catch {
        // Ignore non-JSON stdout
      }
    }
  });
  child.on('exit', () => {
    for (const { reject } of pending.values()) {
      reject(new Error(`Stdio MCP worker '${slug}' exited.`));
    }
    pending.clear();
    stdioWorkers.delete(slug);
  });

  const worker = {
    send(rpcPayload) {
      return new Promise((resolve, reject) => {
        if (rpcPayload.id === undefined) {
          child.stdin.write(JSON.stringify(rpcPayload) + '\n');
          resolve(null);
          return;
        }
        const timer = setTimeout(() => {
          pending.delete(rpcPayload.id);
          reject(new Error(`Stdio MCP worker '${slug}' timed out.`));
        }, 25000);
        pending.set(rpcPayload.id, {
          resolve: (v) => {
            clearTimeout(timer);
            resolve(v);
          },
          reject: (e) => {
            clearTimeout(timer);
            reject(e);
          }
        });
        child.stdin.write(JSON.stringify(rpcPayload) + '\n');
      });
    },
    kill() {
      child.kill();
    }
  };
  stdioWorkers.set(slug, worker);
  return worker;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept, Authorization, X-Api-Key, X-Subscription-Token, Mcp-Session-Id, MCP-Protocol-Version'
  );
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, MCP-Protocol-Version');
}

export function createMcpBridgeServer() {
  const sessions = new Set();

  return http.createServer(async (req, res) => {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
    if (urlObj.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          service: 'docketkit-mcp-bridge',
          builtInEndpoints: ['/mcp/duckduckgo'],
          configuredRoutes: Object.keys(loadBridgeConfig().routes || {})
        })
      );
      return;
    }

    const match = urlObj.pathname.match(/^\/mcp\/([a-z0-9_-]+)$/i);
    if (!match || req.method !== 'POST') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Use POST /mcp/duckduckgo or a configured /mcp/<slug> route.' }));
      return;
    }

    const slug = match[1].toLowerCase();
    const chunks = [];
    for await (const ch of req) chunks.push(ch);
    const rawBody = Buffer.concat(chunks).toString('utf8');

    let rpc;
    try {
      rpc = JSON.parse(rawBody);
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
      return;
    }

    // 1. Built-in Keyless DuckDuckGo State & Web Legal Search MCP
    if (slug === 'duckduckgo') {
      let sessionId = req.headers['mcp-session-id'];
      if (rpc.method === 'initialize') {
        sessionId = crypto.randomUUID();
        sessions.add(sessionId);
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Mcp-Session-Id': sessionId
        });
        res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            id: rpc.id,
            result: {
              protocolVersion: '2025-03-26',
              capabilities: { tools: {} },
              serverInfo: { name: 'docketkit-duckduckgo-legal-mcp', version: '1.0.0' }
            }
          })
        );
        return;
      }

      if (rpc.method === 'notifications/initialized') {
        res.writeHead(202);
        res.end();
        return;
      }

      if (rpc.method === 'tools/list') {
        res.writeHead(200, {
          'Content-Type': 'application/json',
          ...(sessionId ? { 'Mcp-Session-Id': String(sessionId) } : {})
        });
        res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            id: rpc.id,
            result: { tools: DUCKDUCKGO_MCP_TOOLS }
          })
        );
        return;
      }

      if (rpc.method === 'tools/call') {
        try {
          const result = await handleBuiltInDuckDuckGoTool(
            rpc.params?.name,
            rpc.params?.arguments || {}
          );
          res.writeHead(200, {
            'Content-Type': 'application/json',
            ...(sessionId ? { 'Mcp-Session-Id': String(sessionId) } : {})
          });
          res.end(JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result }));
        } catch (err) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              jsonrpc: '2.0',
              id: rpc.id,
              result: {
                content: [{ type: 'text', text: JSON.stringify({ error: String(err.message || err) }) }],
                isError: true
              }
            })
          );
        }
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id ?? null,
          error: { code: -32601, message: `Method not found: ${rpc.method}` }
        })
      );
      return;
    }

    // 2. Optional configured HTTP CORS proxy or stdio MCP wrapper
    const cfg = loadBridgeConfig();
    const route = cfg.routes?.[slug];
    if (!route) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: `No MCP route configured for '${slug}'. Built-in route is /mcp/duckduckgo; add custom stdio/http routes in mcp-bridge.config.json.`
        })
      );
      return;
    }

    try {
      if (route.type === 'stdio') {
        const worker = getOrStartStdioWorker(slug, route);
        const reply = await worker.send(rpc);
        if (!reply) {
          res.writeHead(202);
          res.end();
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(reply));
        }
        return;
      }

      if (route.type === 'http_proxy' && route.targetUrl) {
        const forwardHeaders = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
        for (const h of ['authorization', 'x-api-key', 'x-subscription-token', 'mcp-session-id', 'mcp-protocol-version']) {
          if (req.headers[h]) forwardHeaders[h] = String(req.headers[h]);
        }
        const target = new URL(route.targetUrl);
        for (const [k, v] of urlObj.searchParams.entries()) {
          target.searchParams.set(k, v);
        }
        const upstream = await fetch(target.toString(), {
          method: 'POST',
          headers: forwardHeaders,
          body: rawBody
        });
        const upstreamBody = await upstream.text();
        res.writeHead(upstream.status, {
          'Content-Type': upstream.headers.get('content-type') || 'application/json',
          ...(upstream.headers.get('mcp-session-id')
            ? { 'Mcp-Session-Id': upstream.headers.get('mcp-session-id') }
            : {})
        });
        res.end(upstreamBody);
        return;
      }
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: `Bridge upstream error: ${String(err.message || err)}` }));
      return;
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.MCP_BRIDGE_PORT || 8787);
  const server = createMcpBridgeServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`DocketKit Local MCP Bridge listening on http://127.0.0.1:${port}`);
    console.log(`  Built-in Keyless DuckDuckGo State & Web Legal MCP: http://127.0.0.1:${port}/mcp/duckduckgo`);
    console.log(`  Health check: http://127.0.0.1:${port}/health`);
  });
}
