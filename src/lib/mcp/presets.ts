import type { McpServerConfig, McpServerPreset } from '../types/mcp';
import { createId } from '../stores/storage';

export const MCP_SERVER_PRESETS: McpServerPreset[] = [
  {
    id: 'duckduckgo-legal',
    name: 'DuckDuckGo State & Web Legal Search',
    slug: 'duckduckgo',
    badge: 'Keyless · Built-In Bridge',
    description:
      'Privacy-friendly keyless web search plus state-by-state official .gov statutory/court research (exposes duckduckgo_search, duckduckgo_state_law_search, and duckduckgo_fetch_page_excerpt).',
    defaultUrl: 'http://127.0.0.1:8787/mcp/duckduckgo',
    transport: 'streamable_http',
    authType: 'none',
    requiresBridge: true,
    bridgeNote: 'Start locally with `npm run mcp:bridge` (zero extra packages, zero API keys).'
  },
  {
    id: 'tavily-mcp',
    name: 'Tavily Search MCP',
    slug: 'tavily',
    badge: 'Remote Streamable HTTP',
    description:
      'AI-optimized web search & page extraction for legal commentary, agency updates, and statutory cross-checks.',
    defaultUrl: 'https://mcp.tavily.com/mcp/',
    transport: 'streamable_http',
    authType: 'query_param',
    authParamName: 'tavilyApiKey',
    keyUrl: 'https://app.tavily.com/home',
    keyUrlLabel: 'Get Tavily Key',
    keyPlaceholder: 'tvly-...',
    bridgeNote: 'If browser CORS blocks direct access, route via local `npm run mcp:bridge`.'
  },
  {
    id: 'exa-mcp',
    name: 'Exa Semantic Search MCP',
    slug: 'exa',
    badge: 'Remote Streamable HTTP',
    description:
      'Neural semantic search ideal for finding judicial opinions, law review analyses, and regulatory notices.',
    defaultUrl: 'https://mcp.exa.ai/mcp',
    transport: 'streamable_http',
    authType: 'header',
    authHeaderName: 'x-api-key',
    keyUrl: 'https://dashboard.exa.ai/api-keys',
    keyUrlLabel: 'Get Exa Key',
    keyPlaceholder: 'exa-...',
    bridgeNote: 'Supports direct CORS or local `npm run mcp:bridge`.'
  },
  {
    id: 'courtlistener-mcp',
    name: 'CourtListener / Free Law Project MCP',
    slug: 'courtlistener',
    badge: 'Case Law & Dockets',
    description:
      'Connect a CourtListener MCP endpoint (or local stdio bridge) to verify real U.S. federal & state judicial opinions and dockets.',
    defaultUrl: 'http://127.0.0.1:8787/mcp/courtlistener',
    transport: 'streamable_http',
    authType: 'bearer',
    keyUrl: 'https://www.courtlistener.com/help/api/rest/',
    keyUrlLabel: 'CourtListener API',
    keyPlaceholder: 'Optional CourtListener token',
    requiresBridge: true,
    bridgeNote: 'Configure your CourtListener MCP in local `mcp-bridge.config.json` or enter a custom HTTP MCP URL.'
  },
  {
    id: 'brave-mcp',
    name: 'Brave Search MCP',
    slug: 'brave',
    badge: 'Independent Web Index',
    description:
      'Independent web search via Brave Search MCP (connect via local `npm run mcp:bridge` wrapping @modelcontextprotocol/server-brave-search).',
    defaultUrl: 'http://127.0.0.1:8787/mcp/brave',
    transport: 'streamable_http',
    authType: 'header',
    authHeaderName: 'X-Subscription-Token',
    keyUrl: 'https://brave.com/search/api/',
    keyUrlLabel: 'Brave Search API',
    keyPlaceholder: 'BSA...',
    requiresBridge: true,
    bridgeNote: 'Wrap `@modelcontextprotocol/server-brave-search` in `mcp-bridge.config.json`.'
  },
  {
    id: 'searxng-mcp',
    name: 'SearXNG Self-Hosted Search MCP',
    slug: 'searxng',
    badge: '100% Self-Hosted',
    description:
      'Privacy-preserving local/LAN meta-search engine exposed over Streamable HTTP MCP.',
    defaultUrl: 'http://127.0.0.1:8787/mcp/searxng',
    transport: 'streamable_http',
    authType: 'none',
    requiresBridge: true,
    bridgeNote: 'Point to your self-hosted SearXNG MCP server URL.'
  },
  {
    id: 'custom-mcp',
    name: 'Custom Streamable HTTP / SSE MCP Server',
    slug: 'custom',
    badge: 'Custom Endpoint',
    description:
      'Connect any MCP-compliant Streamable HTTP (2025-03-26) or legacy HTTP+SSE server.',
    defaultUrl: 'http://127.0.0.1:8787/mcp/custom',
    transport: 'streamable_http',
    authType: 'none'
  }
];

export function sanitizeMcpSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 20) || 'mcp'
  );
}

export function createConfigFromPreset(preset: McpServerPreset): McpServerConfig {
  return {
    id: createId('mcp'),
    name: preset.name,
    slug: sanitizeMcpSlug(preset.slug),
    presetId: preset.id,
    enabled: false,
    transport: preset.transport,
    url: preset.defaultUrl,
    authType: preset.authType,
    authHeaderName: preset.authHeaderName,
    authParamName: preset.authParamName,
    approvalMode: 'ask_before_call',
    timeoutMs: 20000,
    disabledTools: [],
    description: preset.description
  };
}
