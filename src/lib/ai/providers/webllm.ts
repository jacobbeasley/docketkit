import type {
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import {
  buildLocalResponseSchema,
  buildLocalToolSystemInstructions,
  formatLocalConversationHistory,
  getActiveCompactTools,
  parseLocalEnvelopeOutput
} from './localToolEnvelope';

interface MinimalMLCEngine {
  chat: {
    completions: {
      create: (req: Record<string, unknown>) => Promise<{
        choices?: Array<{
          finish_reason?: string | null;
          message?: {
            content?: string | null;
          };
        }>;
      }>;
    };
  };
  interruptGenerate?: () => void;
  unload?: () => Promise<void>;
}

let activeEngine: MinimalMLCEngine | null = null;
let loadedModelId: string | null = null;
let activeWorker: Worker | null = null;

// Injectable engine loader for deterministic unit testing
type WebLLMLoader = (
  modelId: string,
  onProgress: (pct: number, text: string) => void
) => Promise<MinimalMLCEngine>;

let customLoaderForTests: WebLLMLoader | null = null;

export function setWebLLMLoaderForTests(loader: WebLLMLoader | null): void {
  customLoaderForTests = loader;
  activeEngine = null;
  loadedModelId = null;
}

async function getOrLoadEngine(
  modelId: string,
  callbacks: ProviderStreamCallbacks
): Promise<MinimalMLCEngine> {
  if (activeEngine && loadedModelId === modelId) {
    return activeEngine;
  }

  if (activeEngine?.unload) {
    await activeEngine.unload().catch(() => undefined);
    activeEngine = null;
    loadedModelId = null;
  }

  const onProgress = (pct: number, text: string) => {
    callbacks.onDownloadProgress?.(pct, text);
    callbacks.onStatus?.(text);
  };

  if (customLoaderForTests) {
    activeEngine = await customLoaderForTests(modelId, onProgress);
    loadedModelId = modelId;
    return activeEngine;
  }

  callbacks.onStatus?.(`Loading WebLLM runtime for ${modelId}...`);
  // Dynamic lazy import keeps @mlc-ai/web-llm completely out of initial bundle!
  const webllm = await import('@mlc-ai/web-llm');

  const initProgressCallback = (report: { progress?: number; text?: string }) => {
    const pct = Math.round((report.progress ?? 0) * 100);
    onProgress(pct, report.text || `Loading ${modelId} (${pct}%)...`);
  };

  try {
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
    }
    activeWorker = new Worker(new URL('./webllmWorker.ts', import.meta.url), {
      type: 'module'
    });
    const engine = await webllm.CreateWebWorkerMLCEngine(activeWorker, modelId, {
      initProgressCallback
    });
    activeEngine = engine as unknown as MinimalMLCEngine;
    loadedModelId = modelId;
    return activeEngine;
  } catch {
    // Fallback to main-thread CreateMLCEngine if worker creation fails in restricted context
    const engine = await webllm.CreateMLCEngine(modelId, { initProgressCallback });
    activeEngine = engine as unknown as MinimalMLCEngine;
    loadedModelId = modelId;
    return activeEngine;
  }
}

export async function clearWebLLMCache(): Promise<number> {
  if (activeEngine?.unload) {
    await activeEngine.unload().catch(() => undefined);
    activeEngine = null;
    loadedModelId = null;
  }
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }

  let deleted = 0;
  if (typeof caches !== 'undefined') {
    const keys = await caches.keys();
    for (const k of keys) {
      if (/webllm|mlc|tvm/i.test(k)) {
        await caches.delete(k);
        deleted++;
      }
    }
  }
  return deleted;
}

export const webllmProvider: ProviderAdapter = {
  id: 'webllm',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const engine = await getOrLoadEngine(request.model, callbacks);

    const onAbort = () => {
      engine.interruptGenerate?.();
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    try {
      const activeTools = getActiveCompactTools(request.tools);
      const responseSchema = buildLocalResponseSchema(request.tools);
      const systemText = buildLocalToolSystemInstructions(request.systemPrompt, request.tools);
      const historyText = formatLocalConversationHistory(request.messages, 8);

      callbacks.onStatus?.(`Running local WebGPU inference (${request.model})...`);

      const suffix =
        activeTools.length === 0
          ? 'Respond strictly with the final JSON object (action: "respond"):'
          : 'Respond strictly with the JSON object (action: "respond" or "call_tool"):';

      const messages = [
        { role: 'system', content: systemText },
        {
          role: 'user',
          content: `${historyText}\n\n${suffix}`
        }
      ];

      const startedAt = performance.now();
      let rawContent = '';
      let hitLengthCap = false;
      const localMaxTokens = Math.max(request.maxOutputTokens ?? 2048, 1536);
      try {
        const res = await engine.chat.completions.create({
          messages,
          temperature: 0.2,
          max_tokens: localMaxTokens,
          response_format: {
            type: 'json_object',
            schema: JSON.stringify(responseSchema)
          }
        });
        rawContent = res.choices?.[0]?.message?.content ?? '';
        hitLengthCap = res.choices?.[0]?.finish_reason === 'length';
      } catch (schemaErr) {
        if (signal?.aborted) throw schemaErr;
        // Fallback to plain json_object if schema constraint fails on a given model build
        const res = await engine.chat.completions.create({
          messages,
          temperature: 0.2,
          max_tokens: localMaxTokens,
          response_format: { type: 'json_object' }
        });
        rawContent = res.choices?.[0]?.message?.content ?? '';
        hitLengthCap = res.choices?.[0]?.finish_reason === 'length';
      }

      // Recover cleanly if strict JSON-schema grammar + thinking produced an empty completion
      if (!rawContent.trim() && !signal?.aborted) {
        const retryRes = await engine.chat.completions.create({
          messages,
          temperature: 0.2,
          max_tokens: localMaxTokens,
          response_format: { type: 'json_object' }
        });
        rawContent = retryRes.choices?.[0]?.message?.content ?? '';
        hitLengthCap = retryRes.choices?.[0]?.finish_reason === 'length';
      }

      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const parsed = parseLocalEnvelopeOutput(
        rawContent,
        activeTools.map((t) => t.name)
      );
      if (hitLengthCap) {
        parsed.truncated = true;
        parsed.stopReason = 'length';
      }
      if (parsed.thinkingText) {
        callbacks.onThinkingDelta?.(parsed.thinkingText);
      }
      if (parsed.text && parsed.toolCalls.length === 0) {
        callbacks.onTextDelta?.(parsed.text);
      }
      const debugExchange: ProviderDebugExchange = {
        endpoint: `WebLLM Local WebGPU (${request.model})`,
        method: 'LOCAL_API',
        headers: {},
        requestBody: {
          model: request.model,
          temperature: 0.2,
          max_tokens: localMaxTokens,
          messages,
          response_format: responseSchema
        },
        durationMs: Math.round(performance.now() - startedAt),
        stopReason: parsed.stopReason || 'stop',
        truncated: parsed.truncated,
        malformedToolCallCount: parsed.malformedToolCallCount,
        thinkingText: parsed.thinkingText,
        responsePayload: {
          rawOutput: rawContent,
          parsedText: parsed.text,
          parsedToolCalls: parsed.toolCalls,
          structuredWorkbench: parsed.structuredWorkbench
        }
      };
      return { ...parsed, debugExchange };
    } finally {
      signal?.removeEventListener('abort', onAbort);
    }
  }
};
