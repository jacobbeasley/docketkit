#!/usr/bin/env node
/**
 * Zero-dependency DuckDuckGo HTML/Lite state legal research helper.
 * Usage:
 *   node scripts/ddg-state-research.mjs --state=CA --topic="statute of limitations written contract" [--gov-only] [--limit=6]
 *   node scripts/ddg-state-research.mjs --query="California Business and Professions Code 16600 non-compete"
 *
 * Also exports `searchDuckDuckGo` and `searchStateLawDuckDuckGo` for reuse by `scripts/mcp-local-bridge.mjs`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const US_STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia',
  FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
  ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada',
  NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
};

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function unwrapDdgRedirect(href) {
  if (!href) return '';
  let clean = href.replace(/&amp;/g, '&');
  if (clean.startsWith('//')) clean = `https:${clean}`;
  try {
    const u = new URL(clean, 'https://duckduckgo.com');
    const uddg = u.searchParams.get('uddg');
    if (uddg) return decodeURIComponent(uddg);
    return u.toString();
  } catch {
    return clean;
  }
}

export function parseDuckDuckGoHtml(html, maxResults = 6) {
  const results = [];
  const seen = new Set();

  // Pattern 1: html.duckduckgo.com/html/ markup
  const linkRegex =
    /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const snippetRegex =
    /<(?:a|div|span)[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/gi;

  const links = Array.from(html.matchAll(linkRegex));
  const snippets = Array.from(html.matchAll(snippetRegex));

  for (let i = 0; i < links.length && results.length < maxResults; i++) {
    const url = unwrapDdgRedirect(links[i][1]);
    const title = decodeHtml(links[i][2]);
    const snippet = snippets[i] ? decodeHtml(snippets[i][1]) : '';
    if (!url || !title || seen.has(url)) continue;
    if (!/^https?:\/\//i.test(url)) continue;
    seen.add(url);
    results.push({ title, url, snippet });
  }

  // Pattern 2: lite.duckduckgo.com/lite/ markup fallback
  if (results.length === 0) {
    const liteLinks = Array.from(
      html.matchAll(/<a[^>]*class=['"]result-link['"][^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi)
    );
    const liteSnippets = Array.from(
      html.matchAll(/<td[^>]*class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/gi)
    );
    for (let i = 0; i < liteLinks.length && results.length < maxResults; i++) {
      const url = unwrapDdgRedirect(liteLinks[i][1]);
      const title = decodeHtml(liteLinks[i][2]);
      const snippet = liteSnippets[i] ? decodeHtml(liteSnippets[i][1]) : '';
      if (!url || !title || seen.has(url) || !/^https?:\/\//i.test(url)) continue;
      seen.add(url);
      results.push({ title, url, snippet });
    }
  }

  return results;
}

export async function searchDuckDuckGo(query, options = {}) {
  const maxResults = Math.max(1, Math.min(12, Number(options.maxResults ?? 6)));
  const siteFilter = typeof options.siteFilter === 'string' ? options.siteFilter.trim() : '';
  const finalQuery = siteFilter ? `${siteFilter} ${query}`.trim() : String(query || '').trim();
  if (!finalQuery) {
    return { query: '', results: [], source: 'duckduckgo' };
  }

  const endpoints = [
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(finalQuery)}`,
    `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(finalQuery)}`
  ];

  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9'
  };

  let lastError = null;
  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 12000);
      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status} from ${url}`);
        continue;
      }
      const html = await res.text();
      const results = parseDuckDuckGoHtml(html, maxResults);
      if (results.length > 0) {
        return { query: finalQuery, results, source: 'duckduckgo' };
      }
    } catch (err) {
      lastError = err;
    }
  }

  // Fallback to DuckDuckGo Instant Answer JSON API if HTML scraping was throttled
  try {
    const apiRes = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(finalQuery)}&format=json&no_html=1&skip_disambig=1`
    );
    if (apiRes.ok) {
      const data = await apiRes.json();
      const results = [];
      if (data.AbstractURL && data.AbstractText) {
        results.push({
          title: data.Heading || finalQuery,
          url: data.AbstractURL,
          snippet: data.AbstractText
        });
      }
      for (const topic of data.RelatedTopics ?? []) {
        if (results.length >= maxResults) break;
        if (topic.FirstURL && topic.Text) {
          results.push({
            title: topic.Text.split(' - ')[0].slice(0, 100),
            url: topic.FirstURL,
            snippet: topic.Text
          });
        }
      }
      if (results.length > 0) {
        return { query: finalQuery, results, source: 'duckduckgo_instant_api' };
      }
    }
  } catch {
    // Ignore instant API fallback error
  }

  return {
    query: finalQuery,
    results: [],
    source: 'duckduckgo',
    warning: lastError ? String(lastError.message || lastError) : 'No results returned by DuckDuckGo.'
  };
}

let cachedStateDomains = null;

function loadStateOfficialDomains() {
  if (cachedStateDomains) return cachedStateDomains;
  cachedStateDomains = {};
  const kbPath = path.resolve(__dirname, '..', 'public', 'data', 'state-law.json');
  if (fs.existsSync(kbPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(kbPath, 'utf8'));
      for (const st of parsed.states ?? []) {
        if (st.stateCode && Array.isArray(st.officialDomains)) {
          cachedStateDomains[st.stateCode.toUpperCase()] = st.officialDomains;
        }
      }
    } catch {
      // Ignore parse error if not yet built
    }
  }
  return cachedStateDomains;
}

export async function searchStateLawDuckDuckGo(params) {
  const code = String(params.stateCode || '').trim().toUpperCase();
  const stateName = US_STATE_NAMES[code] || code;
  const topic = String(params.legalTopic || '').trim();
  const officialGovOnly = Boolean(params.officialGovOnly);
  const maxResults = Math.max(1, Math.min(10, Number(params.maxResults ?? 6)));

  const domainsMap = loadStateOfficialDomains();
  const domains = domainsMap[code] || [];

  let siteFilter = '';
  if (officialGovOnly && domains.length > 0) {
    siteFilter = domains.slice(0, 3).map((d) => `site:${d}`).join(' OR ');
    if (domains.length > 1) siteFilter = `(${siteFilter})`;
  } else if (officialGovOnly) {
    siteFilter = 'site:.gov';
  }

  const query = `${stateName} ${topic} statute law`.trim();
  const res = await searchDuckDuckGo(query, { siteFilter, maxResults });
  return {
    stateCode: code,
    stateName,
    officialDomainsUsed: officialGovOnly ? domains : [],
    ...res
  };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const found = args.find((a) => a.startsWith(`${flag}=`));
    return found ? found.slice(flag.length + 1) : '';
  };
  const state = getArg('--state');
  const topic = getArg('--topic');
  const query = getArg('--query');
  const govOnly = args.includes('--gov-only');
  const limit = Number(getArg('--limit') || 6);

  const run = state
    ? searchStateLawDuckDuckGo({
        stateCode: state,
        legalTopic: topic || 'statutes legislature courts',
        officialGovOnly: govOnly,
        maxResults: limit
      })
    : searchDuckDuckGo(query, { maxResults: limit });

  run.then((out) => {
    console.log(JSON.stringify(out, null, 2));
  });
}
