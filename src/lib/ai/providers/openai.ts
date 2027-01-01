import { createId } from '../../stores/storage';
import type {
  AgentMessage,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import { redactHeaders, sanitizeForTrace } from '../../utils/traceSanitizer';
import { parseSseStream } from '../sseParser';

export function buildOpenAiMessages(systemPrompt: string, messages: AgentMessage[]): unknown[] {
  const out: unknown[] = [{ role: 'system', content: systemPrompt }];

  for (const m of messages) {
    if (m.role === 'user') {
      if (m.images && m.images.length > 0) {
        const parts: unknown[] = [{ type: 'text', text: m.content }];
        for (const img of m.images) {
          parts.push({
            type: 'image_url',
            image_url: {
              url: `data:${img.mimeType};base64,${img.base64Data}`
            }
          });
        }
        out.push({ role: 'user', content: parts });
      } else {
        out.push({ role: 'user', content: m.content });
      }
    } else if (m.role === 'assistant') {
      const msg: Record<string, unknown> = {
        role: 'assistant',
        content: m.content || null
      };
      if (m.toolCalls && m.toolCalls.length > 0) {
        msg.tool_calls = m.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: {
            name: tc.name,
            arguments: JSON.stringify(tc.arguments)
          }
        }));
      }
      out.push(msg);
    } else if (m.role === 'tool') {
      out.push({
        role: 'tool',
        tool_call_id: m.toolCallId || '',
        content: m.content
      });
    }
  }
  return out;
}

export async function runOpenAiCompatibleTurn(
  endpointUrl: string,
  headers: Record<string, string>,
  request: ProviderTurnRequest,
  callbacks: ProviderStreamCallbacks,
  signal?: AbortSignal
): Promise<ProviderTurnResult> {
  const isReasoningModel = /(?:^|\/)(?:o[134](?:-|$)|gpt-5|deepseek-r1|qwq)/i.test(request.model);
  const isLocalQwen3 =
    /(?:^|\/)qwen3(?:\.\d+)?(?:[:\-]|$)/i.test(request.model) &&
    /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\//i.test(endpointUrl);
  const isOpenRouter = endpointUrl.includes('openrouter.ai');

  const body: Record<string, unknown> = {
    model: request.model,
    stream: true,
    messages: buildOpenAiMessages(request.systemPrompt, request.messages),
    ...(request.tools.length > 0
      ? {
          tools: request.tools.map((t) => ({
            type: 'function',
            function: {
              name: t.name,
              description: t.description,
              parameters: t.parameters
            }
          })),
          tool_choice: 'auto'
        }
      : {})
  };

  if (isOpenRouter) {
    body.max_tokens = request.maxOutputTokens ?? 8192;
    if (isReasoningModel && request.thinkingLevel) {
      body.reasoning = { effort: request.thinkingLevel };
    }
  } else if (isReasoningModel) {
    body.max_completion_tokens = request.maxOutputTokens ?? 16384;
    if (request.thinkingLevel) {
      body.reasoning_effort = request.thinkingLevel;
    }
  } else if (isLocalQwen3) {
    body.max_tokens = request.maxOutputTokens ?? 6144;
    body.temperature = 0.15;
    // Ollama's Qwen3/3.5 OpenAI endpoint honors reasoning_effort: 'none' to disable
    // runaway multi-thousand-token <think> loops on fast tool-dispatch / low-depth turns.
    if (request.thinkingLevel === 'low') {
      body.reasoning_effort = 'none';
    }
  } else {
    body.max_tokens = request.maxOutputTokens ?? 8192;
  }

  const startedAt = performance.now();
  const reqHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers
  };
  const sanitizedReqBody = sanitizeForTrace(body);
  const redactedHeaders = redactHeaders(reqHeaders);

  const res = await fetch(endpointUrl, {
    method: 'POST',
    headers: reqHeaders,
    body: JSON.stringify(body),
    signal
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`API error (${res.status}): ${errText.slice(0, 280) || res.statusText}`);
  }

  if (!res.body) {
    const json = (await res.json()) as {
      choices?: Array<{
        finish_reason?: string | null;
        message?: {
          content?: string;
          reasoning?: string;
          reasoning_content?: string;
          tool_calls?: Array<{
            id?: string;
            function?: { name?: string; arguments?: string };
          }>;
        };
      }>;
    };
    const msg = json.choices?.[0]?.message;
    const text = msg?.content ?? '';
    const thinkingText = msg?.reasoning_content || msg?.reasoning || '';
    if (thinkingText) callbacks.onThinkingDelta?.(thinkingText);
    if (text) callbacks.onTextDelta?.(text);
    const toolCalls = (msg?.tool_calls ?? []).map((tc) => {
      let args: Record<string, unknown> = {};
      try {
        args = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
      } catch {
        args = {};
      }
      return {
        id: tc.id || createId('tc'),
        name: tc.function?.name || '',
        arguments: args
      };
    });
    const debugExchange: ProviderDebugExchange = {
      endpoint: endpointUrl,
      method: 'POST',
      headers: redactedHeaders,
      requestBody: sanitizedReqBody,
      httpStatus: res.status,
      durationMs: Math.round(performance.now() - startedAt),
      stopReason: json.choices?.[0]?.finish_reason || undefined,
      thinkingText: thinkingText || undefined,
      responsePayload: sanitizeForTrace(json)
    };
    return { text, toolCalls, thinkingText: thinkingText || undefined, debugExchange };
  }

  let text = '';
  let thinkingText = '';
  let finishReason = '';
  let malformedToolCallCount = 0;
  const partialCalls = new Map<number, { id: string; name: string; argsRaw: string }>();

  for await (const sse of parseSseStream(res.body, signal)) {
    if (!sse.data || sse.data === '[DONE]') continue;
    let chunk: {
      choices?: Array<{
        finish_reason?: string | null;
        delta?: {
          content?: string | null;
          reasoning?: string | null;
          reasoning_content?: string | null;
          tool_calls?: Array<{
            index?: number;
            id?: string;
            function?: { name?: string; arguments?: string };
          }>;
        };
      }>;
    };
    try {
      chunk = JSON.parse(sse.data);
    } catch {
      continue;
    }

    const choice = chunk.choices?.[0];
    if (typeof choice?.finish_reason === 'string' && choice.finish_reason) {
      finishReason = choice.finish_reason;
    }
    const delta = choice?.delta;
    if (!delta) continue;

    const reasoningDelta =
      typeof delta.reasoning_content === 'string' && delta.reasoning_content
        ? delta.reasoning_content
        : typeof delta.reasoning === 'string' && delta.reasoning
          ? delta.reasoning
          : '';
    if (reasoningDelta) {
      thinkingText += reasoningDelta;
      callbacks.onThinkingDelta?.(reasoningDelta);
    }

    if (typeof delta.content === 'string' && delta.content) {
      text += delta.content;
      callbacks.onTextDelta?.(delta.content);
    }

    if (Array.isArray(delta.tool_calls)) {
      for (const tc of delta.tool_calls) {
        const idx = tc.index ?? 0;
        const existing = partialCalls.get(idx) ?? {
          id: tc.id || createId('tc'),
          name: '',
          argsRaw: ''
        };
        if (tc.id) existing.id = tc.id;
        if (tc.function?.name) existing.name += tc.function.name;
        if (tc.function?.arguments) existing.argsRaw += tc.function.arguments;
        partialCalls.set(idx, existing);
      }
    }
  }

  const toolCalls = Array.from(partialCalls.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, entry]) => {
      let args: Record<string, unknown> = {};
      if (entry.argsRaw.trim()) {
        try {
          args = JSON.parse(entry.argsRaw) as Record<string, unknown>;
        } catch {
          malformedToolCallCount++;
          args = {};
        }
      }
      return {
        id: entry.id,
        name: entry.name,
        arguments: args
      };
    })
    .filter((tc) => tc.name.length > 0);

  const truncated = finishReason === 'length' || malformedToolCallCount > 0;
  const debugExchange: ProviderDebugExchange = {
    endpoint: endpointUrl,
    method: 'POST',
    headers: redactedHeaders,
    requestBody: sanitizedReqBody,
    httpStatus: res.status,
    durationMs: Math.round(performance.now() - startedAt),
    stopReason: finishReason || undefined,
    truncated: truncated || undefined,
    malformedToolCallCount: malformedToolCallCount || undefined,
    thinkingText: thinkingText || undefined,
    responsePayload: sanitizeForTrace({
      finish_reason: finishReason || 'stop',
      ...(thinkingText ? { reasoning: thinkingText } : {}),
      content: text,
      tool_calls: toolCalls
    })
  };

  return {
    text,
    toolCalls,
    truncated: truncated || undefined,
    stopReason: finishReason || undefined,
    malformedToolCallCount: malformedToolCallCount || undefined,
    thinkingText: thinkingText || undefined,
    debugExchange
  };
}

export const openaiProvider: ProviderAdapter = {
  id: 'openai',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    const base = (request.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const isOfficial = base.includes('api.openai.com');
    if (isOfficial && !request.apiKey) {
      throw new Error('OpenAI API key is missing. Add your key in AI Provider Settings.');
    }

    const headers: Record<string, string> = {};
    if (request.apiKey) {
      headers.Authorization = `Bearer ${request.apiKey}`;
    }

    return runOpenAiCompatibleTurn(`${base}/chat/completions`, headers, request, callbacks, signal);
  }
};
