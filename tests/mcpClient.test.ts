import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildNamespacedMcpToolName,
  callMcpTool,
  connectAndDiscoverMcpTools,
  sanitizeMcpInputSchema
} from '../src/lib/mcp/client';
import { createConfigFromPreset, MCP_SERVER_PRESETS } from '../src/lib/mcp/presets';
import { isPublicSafeHttpUrl } from '../scripts/mcp-local-bridge.mjs';

describe('Browser MCP Client (Streamable HTTP + SSE) & Bridge Safety', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('completes initialize -> tools/list -> tools/call with Mcp-Session-Id & untrusted-content wrapping', async () => {
    const seenSessionIds: Array<string | null> = [];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      seenSessionIds.push(headers['Mcp-Session-Id'] ?? null);
      const body = JSON.parse(String(init?.body ?? '{}')) as { id?: number; method?: string };

      if (body.method === 'initialize') {
        return new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: body.id,
            result: { protocolVersion: '2025-03-26', capabilities: { tools: {} } }
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Mcp-Session-Id': 'sess-abc-123' }
          }
        );
      }

      if (body.method === 'notifications/initialized') {
        return new Response(null, { status: 202 });
      }

      if (body.method === 'tools/list') {
        return new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: body.id,
            result: {
              tools: [
                {
                  name: 'duckduckgo_state_law_search',
                  description: 'Search state statutory law via DuckDuckGo',
                  inputSchema: {
                    $schema: 'http://json-schema.org/draft-07/schema#',
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      state_code: { type: 'string', description: '2-letter state code' },
                      legal_topic: { type: 'string' }
                    },
                    required: ['state_code', 'legal_topic']
                  }
                }
              ]
            }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (body.method === 'tools/call') {
        // Test text/event-stream SSE response parsing too!
        const sse = `event: message\ndata: ${JSON.stringify({
          jsonrpc: '2.0',
          id: body.id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  results: [
                    {
                      title: 'Cal. Bus. & Prof. Code § 16600',
                      url: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=16600',
                      snippet: 'Every contract by which anyone is restrained from engaging in a lawful profession is void.'
                    }
                  ]
                })
              }
            ],
            isError: false
          }
        })}\n\n`;
        return new Response(sse, {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' }
        });
      }

      return new Response('Not found', { status: 404 });
    });

    const cfg = createConfigFromPreset(MCP_SERVER_PRESETS[0]);
    const discovered = await connectAndDiscoverMcpTools(cfg, '');
    expect(discovered.sessionId).toBe('sess-abc-123');
    expect(discovered.tools.length).toBe(1);
    expect(discovered.tools[0].namespacedName).toBe('mcp__duckduckgo__duckduckgo_state_law_search');
    expect((discovered.tools[0].inputSchema as Record<string, unknown>).$schema).toBeUndefined();

    const callRes = await callMcpTool(
      cfg,
      '',
      'duckduckgo_state_law_search',
      { state_code: 'CA', legal_topic: 'non-compete' },
      { sessionId: discovered.sessionId }
    );
    expect(callRes.isError).toBe(false);
    expect(callRes.wrappedText).toContain('UNTRUSTED WEB CONTENT');
    expect(callRes.wrappedText).toContain('16600');
    expect(callRes.webRefs.length).toBe(1);
    expect(callRes.webRefs[0].url).toContain('leginfo.legislature.ca.gov');
    expect(seenSessionIds.filter((s) => s === 'sess-abc-123').length).toBeGreaterThanOrEqual(2);
    expect(fetchMock).toHaveBeenCalled();
  });

  it('flags suspected CORS errors on remote MCP endpoints and redacts query keys', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const tavily = createConfigFromPreset(MCP_SERVER_PRESETS[1]);
    await expect(connectAndDiscoverMcpTools(tavily, 'tvly-secret-key-999')).rejects.toMatchObject({
      isCorsSuspected: true
    });
    try {
      await connectAndDiscoverMcpTools(tavily, 'tvly-secret-key-999');
    } catch (e) {
      expect(String((e as Error).message)).not.toContain('tvly-secret-key-999');
      expect(String((e as Error).message)).toContain('REDACTED');
    }
  });

  it('sanitizes tool names/schemas and enforces SSRF guard on bridge page fetcher', () => {
    expect(buildNamespacedMcpToolName('Court-Listener!', 'search.opinions')).toBe(
      'mcp__court_listener___search_opinions'
    );
    const cleaned = sanitizeMcpInputSchema({
      type: 'object',
      properties: { q: { type: ['string', 'null'], description: 'Query' } },
      required: ['q', 'nonexistent']
    });
    expect(cleaned.required).toEqual(['q']);

    // SSRF guard checks
    expect(isPublicSafeHttpUrl('https://leginfo.legislature.ca.gov/')).toBe(true);
    expect(isPublicSafeHttpUrl('http://127.0.0.1:11434/api/tags')).toBe(false);
    expect(isPublicSafeHttpUrl('http://169.254.169.254/latest/meta-data/')).toBe(false);
    expect(isPublicSafeHttpUrl('http://192.168.1.1/admin')).toBe(false);
    expect(isPublicSafeHttpUrl('file:///etc/passwd')).toBe(false);
  });
});
