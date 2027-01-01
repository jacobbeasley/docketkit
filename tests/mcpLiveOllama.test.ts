// @vitest-environment node
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMcpBridgeServer } from '../scripts/mcp-local-bridge.mjs';
import { runLegalAgentTurn, type McpRuntimeBridge } from '../src/lib/ai/agentLoop';
import { setFederalRulesDatasetForTests } from '../src/lib/kb/federalRules';
import { setLegalGlossaryDatasetForTests } from '../src/lib/kb/legalGlossary';
import { setStateLawDatasetForTests } from '../src/lib/kb/stateLaw';
import { setTemplatesClausesDatasetForTests } from '../src/lib/kb/templatesAndClauses';
import {
  callMcpTool,
  connectAndDiscoverMcpTools,
  mcpToolToToolDefinition
} from '../src/lib/mcp/client';
import type { LegalArtifact } from '../src/lib/types/legal';
import type { McpDiscoveredTool, McpServerConfig } from '../src/lib/types/mcp';

const RUN_LIVE = process.env.DOCKETKIT_MCP_LIVE === '1';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434/v1';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.5:9b';

function preloadAllDatasets(): void {
  const dataDir = path.resolve(process.cwd(), 'public', 'data');
  setFederalRulesDatasetForTests(
    JSON.parse(fs.readFileSync(path.join(dataDir, 'federal-rules.json'), 'utf8'))
  );
  setTemplatesClausesDatasetForTests(
    JSON.parse(fs.readFileSync(path.join(dataDir, 'templates-clauses.json'), 'utf8'))
  );
  setLegalGlossaryDatasetForTests(
    JSON.parse(fs.readFileSync(path.join(dataDir, 'legal-glossary.json'), 'utf8'))
  );
  setStateLawDatasetForTests(
    JSON.parse(fs.readFileSync(path.join(dataDir, 'state-law.json'), 'utf8'))
  );
}

describe.runIf(RUN_LIVE)(`Live Ollama (${OLLAMA_MODEL}) + Built-In DuckDuckGo MCP Integration`, () => {
  let bridgeServer: ReturnType<typeof createMcpBridgeServer>;
  let mcpUrl = '';
  let serverConfig: McpServerConfig;
  let discoveredTools: McpDiscoveredTool[] = [];
  let sessionId: string | undefined;

  beforeAll(async () => {
    preloadAllDatasets();
    bridgeServer = createMcpBridgeServer();
    await new Promise<void>((resolve) => {
      bridgeServer.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = bridgeServer.address() as AddressInfo;
    mcpUrl = `http://127.0.0.1:${addr.port}/mcp/duckduckgo`;

    serverConfig = {
      id: 'srv-ddg-live',
      presetId: 'duckduckgo-legal-local',
      name: 'DuckDuckGo State & Web Legal Search',
      slug: 'duckduckgo',
      url: mcpUrl,
      transport: 'streamable_http',
      authType: 'none',
      enabled: true,
      approvalMode: 'auto',
      timeoutMs: 25_000,
      disabledTools: []
    };
  }, 30_000);

  afterAll(async () => {
    if (bridgeServer) {
      await new Promise<void>((resolve) => bridgeServer.close(() => resolve()));
    }
  });

  function buildMcpBridge(): McpRuntimeBridge {
    const toolDefs = discoveredTools.map((t) => mcpToolToToolDefinition(t));
    return {
      toolDefinitions: toolDefs,
      resolveToolMeta(namespacedName: string) {
        const hit = discoveredTools.find((t) => t.namespacedName === namespacedName);
        if (!hit) return null;
        return { server: serverConfig, originalName: hit.originalName };
      },
      async executeTool(namespacedName, args, opts) {
        const hit = discoveredTools.find((t) => t.namespacedName === namespacedName);
        if (!hit) {
          return {
            wrappedText: `Unknown MCP tool '${namespacedName}'.`,
            rawText: `Unknown MCP tool '${namespacedName}'.`,
            webRefs: [],
            isError: true,
            debugMeta: { endpoint: mcpUrl, headers: {}, durationMs: 0 }
          };
        }
        return callMcpTool(serverConfig, '', hit.originalName, args, {
          sessionId,
          compactMode: opts.compactMode,
          signal: opts.signal
        });
      }
    };
  }

  it('1. Handshakes with local MCP bridge and discovers all 3 DuckDuckGo legal tools', async () => {
    const discovery = await connectAndDiscoverMcpTools(serverConfig, '');
    sessionId = discovery.sessionId;
    discoveredTools = discovery.tools;

    expect(discovery.protocolVersion).toBeTruthy();
    const names = discoveredTools.map((t) => t.namespacedName);
    expect(names).toContain('mcp__duckduckgo__duckduckgo_search');
    expect(names).toContain('mcp__duckduckgo__duckduckgo_state_law_search');
    expect(names).toContain('mcp__duckduckgo__duckduckgo_fetch_page_excerpt');

    // Direct call to DuckDuckGo state-law search verifying live response + untrusted framing
    const directOut = await callMcpTool(
      serverConfig,
      '',
      'duckduckgo_state_law_search',
      { state_code: 'CO', legal_topic: 'non-compete statute C.R.S. 8-2-113', official_gov_only: true, max_results: 3 },
      { sessionId, compactMode: false }
    );
    expect(directOut.isError).toBe(false);
    expect(directOut.wrappedText).toContain('UNTRUSTED WEB CONTENT');
    expect(directOut.wrappedText).toContain('CO');
    console.log('[MCP Live Test 1] Discovered tools:', names.join(', '));
    console.log('[MCP Live Test 1] Direct DDG CO result webRefs:', directOut.webRefs.length);
  }, 30_000);

  it('2. Local Ollama Qwen invokes lookup_state_law and/or DuckDuckGo MCP for Colorado non-compete research', async () => {
    const savedDrafts: LegalArtifact[] = [];
    const res = await runLegalAgentTurn({
      userText:
        'Use your state law lookup tool and DuckDuckGo state law search tool to analyze whether a Colorado employer can enforce a post-employment non-compete against a software engineer earning $85,000/year. Cite the Colorado statute and state code token.',
      priorMessages: [],
      providerId: 'selfhosted',
      model: OLLAMA_MODEL,
      baseUrl: OLLAMA_BASE_URL,
      isLocalProvider: true,
      reasoningDepth: 'low',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async (input) => {
        const art: LegalArtifact = {
          id: `art-${savedDrafts.length + 1}`,
          projectId: 'live-test',
          kind: input.kind,
          title: input.title,
          status: 'ai_draft',
          contentMarkdown: input.contentMarkdown,
          revisions: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        savedDrafts.push(art);
        return art;
      },
      mcpBridge: buildMcpBridge()
    });

    const toolNames = res.toolCalls.map((t) => t.name);
    console.log('[MCP Live Test 2] Tools called:', toolNames);
    console.log('[MCP Live Test 2] Response excerpt:', res.assistantText.slice(0, 400));

    expect(res.assistantText.length).toBeGreaterThan(120);
    expect(
      toolNames.some(
        (n) =>
          n === 'lookup_state_law' ||
          n === 'mcp__duckduckgo__duckduckgo_state_law_search' ||
          n === 'mcp__duckduckgo__duckduckgo_search'
      )
    ).toBe(true);
    expect(res.assistantText).toMatch(/8-2-113|highly compensated|threshold|void|unenforceable/i);
  }, 240_000);

  it('3. Local Ollama Qwen runs deterministic FRCP 6(a) deadline & § 1332 diversity calculators accurately', async () => {
    const res = await runLegalAgentTurn({
      userText:
        'Please run the deterministic calculators for two questions: (1) A federal complaint was served personally on May 29, 2026 — what is the exact FRCP Rule 12(a) 21-day answer deadline accounting for federal holidays under FRCP 6(a)? (2) A Delaware citizen sues a Texas LLC (with one member residing in Delaware) for exactly $75,000 in damages — does 28 U.S.C. § 1332 diversity jurisdiction exist?',
      priorMessages: [],
      providerId: 'selfhosted',
      model: OLLAMA_MODEL,
      baseUrl: OLLAMA_BASE_URL,
      isLocalProvider: true,
      reasoningDepth: 'low',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      mcpBridge: buildMcpBridge()
    });

    const toolNames = res.toolCalls.map((t) => t.name);
    console.log('[MCP Live Test 3] Tools called:', toolNames);
    console.log('[MCP Live Test 3] Response excerpt:', res.assistantText.slice(0, 400));

    expect(toolNames).toContain('run_legal_calculator');
    expect(res.assistantText).toMatch(/June 22,\s*2026|2026-06-22/i);
    expect(res.assistantText).toMatch(/>\s*\$?75,000|exceed|strictly\s+(?:greater|more)\s+than|NO\s+FEDERAL\s+DIVERSITY|lacks?\s+diversity|does\s+not\s+exist/i);
    expect(res.assistantText).toMatch(/LLC|member|complete diversity|Delaware/i);
  }, 240_000);

  it('4. Local Ollama Qwen drafts a Mutual NDA and saves it to Work Product Studio via save_work_product_draft', async () => {
    const savedDrafts: LegalArtifact[] = [];
    const res = await runLegalAgentTurn({
      userText:
        'Draft a concise Mutual Non-Disclosure Agreement between Acme Corp (Delaware) and Beta Labs LLC (Texas) governed by Delaware law with standard confidentiality carve-outs and a 3-year term. Save the finished draft into our Work Product Studio using save_work_product_draft.',
      priorMessages: [],
      providerId: 'selfhosted',
      model: OLLAMA_MODEL,
      baseUrl: OLLAMA_BASE_URL,
      isLocalProvider: true,
      reasoningDepth: 'low',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async (input) => {
        const art: LegalArtifact = {
          id: `art-${savedDrafts.length + 1}`,
          projectId: 'live-test',
          kind: input.kind,
          title: input.title,
          status: 'ai_draft',
          contentMarkdown: input.contentMarkdown,
          revisions: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        savedDrafts.push(art);
        return art;
      }
    });

    const toolNames = res.toolCalls.map((t) => t.name);
    console.log('[MCP Live Test 4] Tools called:', toolNames);
    console.log('[MCP Live Test 4] Saved drafts:', savedDrafts.map((d) => `${d.title} (${d.contentMarkdown.length} chars)`));

    expect(toolNames).toContain('save_work_product_draft');
    expect(savedDrafts.length).toBeGreaterThanOrEqual(1);
    expect(savedDrafts[0].contentMarkdown).toMatch(/Acme/i);
    expect(savedDrafts[0].contentMarkdown).toMatch(/Delaware/i);
    expect(res.createdArtifactIds.length).toBeGreaterThanOrEqual(1);
  }, 240_000);
});
