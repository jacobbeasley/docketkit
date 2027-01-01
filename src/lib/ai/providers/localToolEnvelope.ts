import { createId } from '../../stores/storage';
import type { AgentMessage, ProviderTurnResult, ToolDefinition } from '../../types/ai';
import type { RiskTier } from '../../types/legal';

const COMPACT_ALLOWED_BUILTIN_TOOLS = new Set([
  'search_all_legal_sources',
  'search_legal_kb',
  'get_legal_playbook',
  'lookup_state_law',
  'search_federal_rules',
  'search_templates_and_clauses',
  'assemble_state_contract_template',
  'run_legal_calculator',
  'search_project_documents',
  'read_project_document',
  'extract_vault_matrix',
  'save_work_product_draft'
]);

export const COMPACT_TOOL_NAMES = Array.from(COMPACT_ALLOWED_BUILTIN_TOOLS);

export const LOCAL_RESPOND_ONLY_SCHEMA = {
  type: 'object',
  properties: {
    action: { type: 'string', enum: ['respond'] },
    risk_tier: { type: 'integer', minimum: 1, maximum: 5 },
    legal_issues: { type: 'array', items: { type: 'string' } },
    next_steps: { type: 'array', items: { type: 'string' } },
    message: { type: 'string' }
  },
  required: ['action', 'risk_tier', 'legal_issues', 'next_steps', 'message']
};

export function getActiveCompactTools(tools: ToolDefinition[]): ToolDefinition[] {
  if (tools.length === 0) return [];
  const builtins = tools.filter((t) => COMPACT_ALLOWED_BUILTIN_TOOLS.has(t.name));
  // Allow up to 3 connected MCP search tools in compact local mode too!
  const mcpTools = tools.filter((t) => t.name.startsWith('mcp__')).slice(0, 3);
  const combined = [...builtins, ...mcpTools];
  return combined.length > 0 ? combined : tools;
}

export function buildLocalResponseSchema(tools: ToolDefinition[]): Record<string, unknown> {
  const activeTools = getActiveCompactTools(tools);
  if (activeTools.length === 0) return LOCAL_RESPOND_ONLY_SCHEMA;

  return {
    type: 'object',
    properties: {
      action: { type: 'string', enum: ['call_tool', 'respond'] },
      tool_name: { type: 'string', enum: activeTools.map((t) => t.name) },
      tool_arguments: { type: 'object' },
      risk_tier: { type: 'integer', minimum: 1, maximum: 5 },
      legal_issues: { type: 'array', items: { type: 'string' } },
      next_steps: { type: 'array', items: { type: 'string' } },
      message: { type: 'string' }
    },
    required: ['action']
  };
}

export const LOCAL_TOOL_RESPONSE_SCHEMA = buildLocalResponseSchema(
  COMPACT_TOOL_NAMES.map((name) => ({ name, description: name, parameters: { type: 'object', properties: {} } }))
);

export function buildLocalToolSystemInstructions(
  baseSystemPrompt: string,
  tools: ToolDefinition[]
): string {
  const activeTools = getActiveCompactTools(tools);
  if (activeTools.length === 0) {
    return `${baseSystemPrompt}

OUTPUT FORMAT (STRICT JSON OBJECT ONLY — FINAL RESPONSE):
Return a single JSON object with "action": "respond" and ALL required fields:
- "action": "respond"
- "risk_tier": integer 1, 2, 3, 4, or 5 matching the exact legal risk & urgency
- "legal_issues": JSON array of 1 to 4 core legal issues identified
- "next_steps": JSON array of 2 to 4 concrete protective or drafting next steps
- "message": your complete plain-English legal analysis starting with **Risk & Urgency: Tier X — [Action]**, citing exact [[kb:...]], [[rule:...]], [[state:...]], [[clause:...]], or [[doc:...]] tokens from the grounded blocks (NEVER fabricate case citations).`;
  }

  const compactTools = activeTools
    .map((t) => {
      const req = t.parameters.required?.length ? ` req=[${t.parameters.required.join(',')}]` : '';
      const props = Object.keys(t.parameters.properties).join(', ');
      return `- ${t.name}(${props})${req}: ${t.description.slice(0, 95)}`;
    })
    .join('\n');

  return `${baseSystemPrompt}

OUTPUT FORMAT (STRICT JSON OBJECT ONLY):
Return a single JSON object:
- "action": "respond" (preferred when grounded references already cover the question) or "call_tool"
- When "action" is "respond": include "risk_tier" (1–5), "legal_issues" (1–4 items), "next_steps" (2–4 items), and "message" starting with **Risk & Urgency: Tier X — [Action]** and citing grounded tokens verbatim.
- When "action" is "call_tool": "tool_name" MUST be one of the exact tool names below and "tool_arguments" must be a JSON object.

OPTIONAL TOOLS:
${compactTools}`;
}

export function compactToolPayloadForLocal(content: string, maxChars = 2800): string {
  if (content.length <= maxChars) return content;
  try {
    const obj = JSON.parse(content) as Record<string, unknown>;
    const priorityKeys = [
      'id',
      'title',
      'citationToken',
      'stateCode',
      'stateName',
      'riskRange',
      'highestTier',
      'criticalAlerts',
      'highRiskFlags',
      'elementsOrTest',
      'criticalDeadlinesAndTraps',
      'score',
      'riskLevel',
      'interpretation',
      'recommendedAction',
      'breakdown',
      'statutesOfLimitations',
      'civilProcedure',
      'contractsAndEmployment',
      'privacyEvidenceAndConsumer',
      'hits',
      'summary',
      'references'
    ];
    const prioritized: Record<string, unknown> = {};
    for (const k of priorityKeys) {
      if (obj[k] !== undefined) prioritized[k] = obj[k];
    }
    const serialized = JSON.stringify(prioritized);
    if (serialized.length <= maxChars) return serialized;
    return `${serialized.slice(0, maxChars - 24)}…[prioritized legal view]`;
  } catch {
    return `${content.slice(0, maxChars - 1)}…`;
  }
}

export function formatLocalConversationHistory(messages: AgentMessage[], maxTurns = 12): string {
  const recent = messages.slice(-maxTurns);
  const lines: string[] = [];
  for (const m of recent) {
    if (m.role === 'user') {
      const imgNotice = m.images?.length
        ? `\n[System note: User attached ${m.images.length} image(s), which this local text-only model cannot inspect visually. State clearly that you cannot view images locally and suggest switching to Ollama vision, Gemini, Anthropic, OpenAI, or OpenRouter for scanned exhibits while helping with any text.]`
        : '';
      lines.push(`USER: ${m.content}${imgNotice}`);
    } else if (m.role === 'assistant') {
      if (m.toolCalls?.length) {
        const calls = m.toolCalls
          .map((tc) => `${tc.name}(${JSON.stringify(tc.arguments)})`)
          .join('; ');
        lines.push(`ASSISTANT_TOOL_CALL: ${calls}`);
      } else if (m.content) {
        lines.push(`ASSISTANT: ${m.content}`);
      }
    } else if (m.role === 'tool') {
      const snippet = compactToolPayloadForLocal(m.content, 2800);
      lines.push(`TOOL_RESULT [${m.toolName}]: ${snippet}`);
    }
  }
  return lines.join('\n\n');
}

export function parseLocalEnvelopeOutput(
  raw: string,
  allowedToolNames?: string[]
): ProviderTurnResult {
  let trimmed = raw.trim();
  let thinkingText: string | undefined;

  const thinkBlocks: string[] = [];
  trimmed = trimmed
    .replace(/<think>([\s\S]*?)<\/think>/gi, (_full, inner: string) => {
      const cleaned = inner.trim();
      if (cleaned) thinkBlocks.push(cleaned);
      return '';
    })
    .trim();
  if (thinkBlocks.length > 0) {
    thinkingText = thinkBlocks.join('\n\n');
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const withThinking = (res: ProviderTurnResult): ProviderTurnResult =>
    thinkingText ? { ...res, thinkingText } : res;

  try {
    const parsed = JSON.parse(candidate) as {
      action?: string;
      tool_name?: string;
      tool_arguments?: Record<string, unknown>;
      risk_tier?: unknown;
      legal_issues?: unknown;
      next_steps?: unknown;
      message?: string;
    };

    if (parsed.action === 'call_tool' && typeof parsed.tool_name === 'string' && parsed.tool_name) {
      const cleanedName = parsed.tool_name.trim();
      const allowedSet = allowedToolNames ? new Set(allowedToolNames) : COMPACT_ALLOWED_BUILTIN_TOOLS;
      if (!allowedSet.has(cleanedName)) {
        if (typeof parsed.message === 'string' && parsed.message.trim()) {
          const rawTier = Number(parsed.risk_tier);
          const riskTier =
            Number.isInteger(rawTier) && rawTier >= 1 && rawTier <= 5
              ? (rawTier as RiskTier)
              : undefined;
          return withThinking({
            text: parsed.message.trim(),
            toolCalls: [],
            ...(riskTier ? { structuredWorkbench: { riskTier } } : {})
          });
        }
        return withThinking({ text: '', toolCalls: [], malformedToolCallCount: 1 });
      }
      return withThinking({
        text: '',
        toolCalls: [
          {
            id: createId('local_tc'),
            name: cleanedName,
            arguments:
              parsed.tool_arguments && typeof parsed.tool_arguments === 'object'
                ? parsed.tool_arguments
                : {}
          }
        ]
      });
    }

    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      const rawTier = Number(parsed.risk_tier);
      const riskTier =
        Number.isInteger(rawTier) && rawTier >= 1 && rawTier <= 5
          ? (rawTier as RiskTier)
          : undefined;
      const legalIssues = Array.isArray(parsed.legal_issues)
        ? parsed.legal_issues.map((p) => String(p ?? '').trim()).filter(Boolean)
        : undefined;
      const nextSteps = Array.isArray(parsed.next_steps)
        ? parsed.next_steps.map((p) => String(p ?? '').trim()).filter(Boolean)
        : undefined;

      const structuredWorkbench =
        riskTier !== undefined ||
        (legalIssues && legalIssues.length > 0) ||
        (nextSteps && nextSteps.length > 0)
          ? { riskTier, legalIssues, nextSteps }
          : undefined;

      return withThinking({ text: parsed.message.trim(), toolCalls: [], structuredWorkbench });
    }
  } catch {
    if (candidate.startsWith('{')) {
      const tierMatch = candidate.match(/"risk_tier"\s*:\s*"?([1-5])"?/);
      const riskTier = tierMatch ? (Number(tierMatch[1]) as RiskTier) : undefined;
      const msgMatch = candidate.match(/"message"\s*:\s*"([\s\S]*)$/);
      if (msgMatch) {
        const recovered = msgMatch[1]
          .replace(/"\s*,?\s*\}?\s*$/, '')
          .replace(/\\n/g, '\n')
          .replace(/\\"/g, '"')
          .replace(/\\t/g, '\t')
          .trim();
        if (recovered) {
          return withThinking({
            text: recovered,
            toolCalls: [],
            ...(riskTier ? { structuredWorkbench: { riskTier } } : {}),
            truncated: !candidate.endsWith('}'),
            stopReason: !candidate.endsWith('}') ? 'length' : undefined
          });
        }
      }
      if (/"action"\s*:\s*"call_tool"/i.test(candidate)) {
        return withThinking({
          text: '',
          toolCalls: [],
          truncated: true,
          stopReason: 'length',
          malformedToolCallCount: 1
        });
      }
    }
  }

  return withThinking({ text: trimmed, toolCalls: [] });
}
