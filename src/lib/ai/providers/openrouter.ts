import type {
  ProviderAdapter,
  ProviderPreset,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import { runOpenAiCompatibleTurn } from './openai';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';

export const openrouterProvider: ProviderAdapter = {
  id: 'openrouter',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    if (!request.apiKey) {
      throw new Error('OpenRouter API key is missing. Add your key in AI Provider Settings.');
    }

    const referer =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://jacobbeasley.github.io/docketkit/';

    return runOpenAiCompatibleTurn(
      OPENROUTER_URL,
      {
        Authorization: `Bearer ${request.apiKey}`,
        'HTTP-Referer': referer,
        'X-Title': 'DocketKit'
      },
      request,
      callbacks,
      signal
    );
  }
};

export async function fetchOpenRouterToolModels(): Promise<ProviderPreset[]> {
  const res = await fetch(OPENROUTER_MODELS_URL);
  if (!res.ok) {
    throw new Error(`OpenRouter model catalog error (${res.status})`);
  }
  const json = (await res.json()) as {
    data?: Array<{
      id: string;
      name?: string;
      supported_parameters?: string[];
      context_length?: number;
    }>;
  };
  const list = (json.data ?? [])
    .filter((m) => Array.isArray(m.supported_parameters) && m.supported_parameters.includes('tools'))
    .slice(0, 120)
    .map((m) => ({
      id: m.id,
      label: m.name ? `${m.name} (${m.id})` : m.id,
      note: m.context_length ? `${Math.round(m.context_length / 1000)}k ctx · tools supported` : 'tools supported'
    }));
  return list;
}
