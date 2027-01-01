import type {
  ProviderAdapter,
  ProviderPreset,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import { runOpenAiCompatibleTurn } from './openai';

export const DEFAULT_SELFHOSTED_BASE_URL = 'http://127.0.0.1:11434/v1';

/**
 * Normalizes a user-supplied Ollama / self-hosted OpenAI-compatible base URL.
 * Accepts bare origins (e.g. `http://localhost:11434`), `/v1` roots, or pasted full
 * `/chat/completions` / `/models` / `/api/tags` URLs and returns a clean base URL.
 */
export function normalizeSelfHostedBaseUrl(rawUrl?: string): string {
  let cleaned = (rawUrl || DEFAULT_SELFHOSTED_BASE_URL).trim();
  if (!cleaned) cleaned = DEFAULT_SELFHOSTED_BASE_URL;
  cleaned = cleaned.replace(/\/+$/, '');
  cleaned = cleaned.replace(/\/chat\/completions$/i, '');
  cleaned = cleaned.replace(/\/models$/i, '');
  cleaned = cleaned.replace(/\/api\/tags$/i, '');
  cleaned = cleaned.replace(/\/+$/, '');

  // Standard Ollama root (port 11434 with no path) -> auto-append /v1 for OpenAI-compatible API
  if (/^https?:\/\/[^/]+:11434$/i.test(cleaned)) {
    cleaned = `${cleaned}/v1`;
  }
  return cleaned;
}

export function isLoopbackUrl(rawUrl: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(rawUrl.trim());
}

function buildAuthHeaders(apiKey?: string): Record<string, string> {
  const trimmed = (apiKey || '').trim();
  return trimmed ? { Authorization: `Bearer ${trimmed}` } : {};
}

function formatByteSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
  const gb = bytes / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.round(bytes / (1024 ** 2))} MB`;
}

export interface SelfHostedModelDiscoveryResult {
  models: ProviderPreset[];
  source: 'openai_models' | 'ollama_tags';
  endpointUsed: string;
}

/**
 * Attempts to list models from any OpenAI-compatible `/models` endpoint (Ollama `/v1/models`,
 * LM Studio, vLLM, llama.cpp, OpenWebUI, LiteLLM, etc.), falling back to Ollama's native
 * `/api/tags` when `/models` is unavailable.
 */
export async function fetchSelfHostedModels(
  baseUrl?: string,
  apiKey?: string,
  signal?: AbortSignal
): Promise<SelfHostedModelDiscoveryResult> {
  const base = normalizeSelfHostedBaseUrl(baseUrl);
  const headers = buildAuthHeaders(apiKey);
  const modelsEndpoint = `${base}/models`;

  let primaryError: string | null = null;

  // 1. Try standard OpenAI-compatible GET {base}/models
  try {
    const res = await fetch(modelsEndpoint, { method: 'GET', headers, signal });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{ id?: string; owned_by?: string }>;
        models?: Array<{
          name?: string;
          model?: string;
          size?: number;
          details?: { parameter_size?: string; quantization_level?: string };
        }>;
      };
      if (Array.isArray(json.data) && json.data.length > 0) {
        const models: ProviderPreset[] = json.data
          .filter((m): m is { id: string; owned_by?: string } => typeof m.id === 'string' && m.id.trim().length > 0)
          .map((m) => ({
            id: m.id.trim(),
            label: m.id.trim(),
            note: m.owned_by ? `Owner: ${m.owned_by}` : 'OpenAI-compatible /models'
          }))
          .sort((a, b) => a.id.localeCompare(b.id));
        if (models.length > 0) {
          return { models, source: 'openai_models', endpointUsed: modelsEndpoint };
        }
      }
      if (Array.isArray(json.models) && json.models.length > 0) {
        const models: ProviderPreset[] = json.models
          .map((m) => {
            const id = (m.name || m.model || '').trim();
            const bits = [
              m.details?.parameter_size,
              m.details?.quantization_level,
              formatByteSize(m.size)
            ].filter(Boolean);
            return {
              id,
              label: id,
              note: bits.length > 0 ? bits.join(' · ') : 'Self-hosted model'
            };
          })
          .filter((m) => m.id.length > 0)
          .sort((a, b) => a.id.localeCompare(b.id));
        if (models.length > 0) {
          return { models, source: 'ollama_tags', endpointUsed: modelsEndpoint };
        }
      }
      // Valid 200 OK with empty array
      return { models: [], source: 'openai_models', endpointUsed: modelsEndpoint };
    }
    primaryError = `HTTP ${res.status} from ${modelsEndpoint}`;
  } catch (err) {
    if (signal?.aborted) throw err;
    primaryError = err instanceof Error ? err.message : String(err);
  }

  // 2. Fallback: try Ollama native GET {origin}/api/tags
  try {
    const parsedUrl = new URL(base);
    const ollamaTagsEndpoint = `${parsedUrl.origin}/api/tags`;
    const res = await fetch(ollamaTagsEndpoint, { method: 'GET', headers, signal });
    if (res.ok) {
      const json = (await res.json()) as {
        models?: Array<{
          name?: string;
          model?: string;
          size?: number;
          details?: { parameter_size?: string; quantization_level?: string };
        }>;
      };
      const models: ProviderPreset[] = (json.models ?? [])
        .map((m) => {
          const id = (m.name || m.model || '').trim();
          const bits = [
            m.details?.parameter_size,
            m.details?.quantization_level,
            formatByteSize(m.size)
          ].filter(Boolean);
          return {
            id,
            label: id,
            note: bits.length > 0 ? bits.join(' · ') : 'Ollama local model'
          };
        })
        .filter((m) => m.id.length > 0)
        .sort((a, b) => a.id.localeCompare(b.id));
      return { models, source: 'ollama_tags', endpointUsed: ollamaTagsEndpoint };
    }
  } catch (err) {
    if (signal?.aborted) throw err;
  }

  // Provide actionable browser CORS / Mixed-Content troubleshooting guidance
  const isHttpsPage = typeof window !== 'undefined' && window.location?.protocol === 'https:';
  const isRemoteHttp = /^http:\/\//i.test(base) && !isLoopbackUrl(base);
  const hint = isHttpsPage && isRemoteHttp
    ? 'Browsers block plain HTTP requests to non-localhost servers from HTTPS pages (Mixed Content). Use an HTTPS URL or localhost/127.0.0.1.'
    : isLoopbackUrl(base)
      ? 'If using Ollama from a hosted HTTPS page, start Ollama with OLLAMA_ORIGINS=* (or your origin) so browser CORS allows requests. You can still type any model ID manually above.'
      : 'Check that the server URL is reachable, CORS allows this origin, and any required API key is set. You can still type any model ID manually above.';

  throw new Error(`Could not list models (${primaryError || 'network/CORS error'}). ${hint}`);
}

export const selfhostedProvider: ProviderAdapter = {
  id: 'selfhosted',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    const base = normalizeSelfHostedBaseUrl(request.baseUrl);
    if (!request.model.trim()) {
      throw new Error('Model ID is required. Pick a discovered model or type any model name in AI Settings.');
    }

    const headers = buildAuthHeaders(request.apiKey);
    const endpoint = `${base}/chat/completions`;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await runOpenAiCompatibleTurn(endpoint, headers, request, callbacks, signal);
      } catch (err) {
        lastErr = err;
        if (signal?.aborted) throw err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          /API error \(50[023]\)|fetch failed|ETIMEDOUT|ECONNRESET|socket hang up/i.test(msg);
        if (!isTransient || attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
      }
    }
    throw lastErr;
  }
};
