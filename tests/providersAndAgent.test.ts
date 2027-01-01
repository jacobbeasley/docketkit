import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runLegalAgentTurn } from '../src/lib/ai/agentLoop';
import { executeLegalTool } from '../src/lib/ai/toolExecutor';
import {
  buildLocalResponseSchema,
  parseLocalEnvelopeOutput
} from '../src/lib/ai/providers/localToolEnvelope';
import { setFederalRulesDatasetForTests } from '../src/lib/kb/federalRules';
import { setStateLawDatasetForTests } from '../src/lib/kb/stateLaw';
import { createConfigFromPreset, MCP_SERVER_PRESETS } from '../src/lib/mcp/presets';
import { createEmptyProject } from '../src/lib/stores/projects.svelte';
import type { ProviderAdapter, ProviderTurnRequest } from '../src/lib/types/ai';
import type { FederalRulesDataset, StateLawDataset } from '../src/lib/types/legal';

const stateLaw: StateLawDataset = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public', 'data', 'state-law.json'), 'utf8')
);
const federalRules: FederalRulesDataset = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public', 'data', 'federal-rules.json'), 'utf8')
);

describe('Legal Agent Loop, Dynamic MCP Tool Calls, Compact Envelope & Citation Audit', () => {
  it('executes built-in legal tools + approved external MCP tool calls + post-turn citation audit', async () => {
    setStateLawDatasetForTests(stateLaw);
    const project = createEmptyProject({
      name: 'CA Non-Compete Review',
      jurisdiction: 'California',
      jurisdictionStateCode: 'CA'
    });

    const mcpCfg = createConfigFromPreset(MCP_SERVER_PRESETS[0]);
    mcpCfg.enabled = true;
    mcpCfg.approvalMode = 'ask_before_call';

    let round = 0;
    const mockAdapter: ProviderAdapter = {
      id: 'selfhosted',
      async runTurn(req: ProviderTurnRequest) {
        round++;
        if (round === 1) {
          // Verify MCP tool is exposed alongside built-in legal tools!
          expect(req.tools.some((t) => t.name === 'lookup_state_law')).toBe(true);
          expect(
            req.tools.some((t) => t.name === 'mcp__duckduckgo__duckduckgo_state_law_search')
          ).toBe(true);
          return {
            text: '',
            toolCalls: [
              { id: 'tc1', name: 'lookup_state_law', arguments: { state: 'CA' } },
              {
                id: 'tc2',
                name: 'mcp__duckduckgo__duckduckgo_state_law_search',
                arguments: { state_code: 'CA', legal_topic: 'non-compete 16600' }
              }
            ]
          };
        }
        return {
          text:
            '**Risk & Urgency: Tier 2 — Counsel Urgently Advised**\n\nUnder [[state:ca]] (Cal. Bus. & Prof. Code § 16600) and [[web:web-1]], non-competes are void. Compare Bell Atl. Corp. v. Twombly, 550 U.S. 544 (2007) vs. Fake Case v. Nobody, 999 F.3d 123 (9th Cir. 2025).',
          toolCalls: []
        };
      }
    };

    const approvalRequests: string[] = [];
    const result = await runLegalAgentTurn({
      userText: 'Can my California employer enforce a non-compete? Verify via DuckDuckGo.',
      priorMessages: [],
      providerId: 'selfhosted',
      model: 'qwen3.5:9b',
      isLocalProvider: true,
      includeProjectContext: true,
      project,
      serializeProject: () => ({ name: project.name }),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      mcpBridge: {
        toolDefinitions: [
          {
            name: 'mcp__duckduckgo__duckduckgo_state_law_search',
            description: 'Search state law via DuckDuckGo',
            parameters: { type: 'object', properties: { state_code: { type: 'string' } } }
          }
        ],
        resolveToolMeta: () => ({ server: mcpCfg, originalName: 'duckduckgo_state_law_search' }),
        executeTool: async () => ({
          wrappedText: '[EXTERNAL MCP] Cal. Bus. & Prof. Code 16600 verified.',
          rawText: 'Cal. Bus. & Prof. Code 16600',
          isError: false,
          webRefs: [
            {
              id: 'web-1',
              title: 'CA BPC § 16600',
              url: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=16600'
            }
          ],
          debugMeta: { endpoint: 'http://127.0.0.1:8787/mcp/duckduckgo', headers: {}, durationMs: 12 }
        })
      },
      onMcpApprovalRequest: async (req) => {
        approvalRequests.push(req.namespacedName);
        return true;
      },
      adapterOverride: mockAdapter
    });

    expect(approvalRequests).toEqual(['mcp__duckduckgo__duckduckgo_state_law_search']);
    expect(result.toolCalls.length).toBe(2);
    expect(result.toolCalls[1].isMcp).toBe(true);
    expect(result.toolCalls[1].status).toBe('done');
    expect(result.trace?.mcpToolsExposedCount).toBe(1);
    const fakeFind = result.citationAudit.find((c) => c.citation.includes('Fake Case'));
    expect(fakeFind?.status).toBe('unverified');
  });

  it('handles user denial of an ask_before_call MCP query cleanly without crashing', async () => {
    const mcpCfg = createConfigFromPreset(MCP_SERVER_PRESETS[0]);
    mcpCfg.enabled = true;
    mcpCfg.approvalMode = 'ask_before_call';

    let round = 0;
    const mockAdapter: ProviderAdapter = {
      id: 'selfhosted',
      async runTurn() {
        round++;
        if (round === 1) {
          return {
            text: '',
            toolCalls: [
              { id: 'tc1', name: 'mcp__duckduckgo__duckduckgo_search', arguments: { query: 'test' } }
            ]
          };
        }
        return { text: 'Answered using offline KB only.', toolCalls: [] };
      }
    };

    const res = await runLegalAgentTurn({
      userText: 'Search the web for contract law.',
      priorMessages: [],
      providerId: 'selfhosted',
      model: 'qwen3.5:9b',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      mcpBridge: {
        toolDefinitions: [
          {
            name: 'mcp__duckduckgo__duckduckgo_search',
            description: 'DDG',
            parameters: { type: 'object', properties: { query: { type: 'string' } } }
          }
        ],
        resolveToolMeta: () => ({ server: mcpCfg, originalName: 'duckduckgo_search' }),
        executeTool: async () => {
          throw new Error('Should not execute when denied!');
        }
      },
      onMcpApprovalRequest: async () => false,
      adapterOverride: mockAdapter
    });

    expect(res.toolCalls[0].status).toBe('denied');
    expect(res.assistantText).toContain('offline KB');
  });

  it('enforces strict tool_name enum in compact localToolEnvelope and rejects hallucinated tool names', () => {
    const schema = buildLocalResponseSchema([
      { name: 'lookup_state_law', description: 'State', parameters: { type: 'object', properties: {} } },
      { name: 'mcp__duckduckgo__duckduckgo_state_law_search', description: 'DDG', parameters: { type: 'object', properties: {} } }
    ]) as { properties: { tool_name: { enum: string[] } } };

    expect(schema.properties.tool_name.enum).toContain('lookup_state_law');
    expect(schema.properties.tool_name.enum).toContain('mcp__duckduckgo__duckduckgo_state_law_search');

    const bad = parseLocalEnvelopeOutput(
      JSON.stringify({ action: 'call_tool', tool_name: 'call_lawyer_now', tool_arguments: {} })
    );
    expect(bad.malformedToolCallCount).toBe(1);

    const good = parseLocalEnvelopeOutput(
      `<think>Checking CA non-compete law</think>{"action":"respond","risk_tier":2,"legal_issues":["CA Non-Compete Ban"],"next_steps":["Remove non-compete"],"message":"**Risk & Urgency: Tier 2** Void under [[state:ca]]."}`
    );
    expect(good.thinkingText).toContain('Checking CA');
    expect(good.structuredWorkbench?.riskTier).toBe(2);
    expect(good.text).toContain('[[state:ca]]');
  });

  it('flags out-of-range nonexistent Federal Rules and auto-syncs Risk Tier into Matter Workbench', async () => {
    setFederalRulesDatasetForTests(federalRules);
    const out = (await executeLegalTool(
      'search_federal_rules',
      { query: 'FRCP 99(c) mediation bond' },
      {
        compactMode: false,
        includeProjectContext: false,
        project: null,
        serializeProject: () => ({}),
        getProjectDocuments: async () => [],
        getProjectDocumentById: async () => null,
        saveWorkProductDraft: async () => null,
        isCloudOrExternalMcp: false
      }
    )) as { rangeWarning?: string };
    expect(out.rangeWarning).toContain('Rules 1–86 ONLY');
    expect(out.rangeWarning).toContain('FRCP 99 DOES NOT EXIST');

    let syncedTier: number | undefined;
    const mockAdapter: ProviderAdapter = {
      id: 'selfhosted',
      async runTurn() {
        return {
          text: '**Risk & Urgency: Tier 2 — Prompt Counsel Review**\nCalifornia Labor Code § 925 applies.',
          toolCalls: []
        };
      }
    };
    await runLegalAgentTurn({
      userText: 'Explain CA Labor Code 925.',
      priorMessages: [],
      providerId: 'selfhosted',
      model: 'qwen3.5:9b',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      onWorkbenchPatch: (patch) => {
        if (patch.riskTier) syncedTier = patch.riskTier;
      },
      adapterOverride: mockAdapter
    });
    expect(syncedTier).toBe(2);
  });
});
