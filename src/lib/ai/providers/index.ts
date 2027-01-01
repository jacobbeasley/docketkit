import type { ProviderAdapter, ProviderId, ProviderPreset } from '../../types/ai';
import { anthropicProvider } from './anthropic';
import { browserAiProvider } from './browserAi';
import { geminiProvider } from './gemini';
import { openaiProvider } from './openai';
import { openrouterProvider } from './openrouter';
import { selfhostedProvider } from './selfhosted';
import { webllmProvider } from './webllm';
import { WEBLLM_MODEL_PRESETS } from './webllmHardware';

export interface ProviderMetadata {
  id: ProviderId;
  label: string;
  shortLabel: string;
  isOnDevice: boolean;
  requiresKey: boolean;
  keyUrl?: string;
  keyUrlLabel?: string;
  keyPlaceholder?: string;
  description: string;
  presets: ProviderPreset[];
}

export const PROVIDER_META: Record<ProviderId, ProviderMetadata> = {
  selfhosted: {
    id: 'selfhosted',
    label: 'Ollama / Self-Hosted (Private Local)',
    shortLabel: 'Ollama / Local',
    isOnDevice: false,
    requiresKey: false,
    keyPlaceholder: 'Optional (leave blank for local Ollama)',
    description:
      'Connect local Ollama, LM Studio, or vLLM directly from your browser. Ideal for zero-cost testing and strictly privileged legal files.',
    presets: [
      { id: 'qwen3.5:9b', label: 'qwen3.5:9b (Recommended Local Tool-Calling)' },
      { id: 'qwen3.5:4b', label: 'qwen3.5:4b (Fast Local)' },
      { id: 'qwen3:8b', label: 'qwen3:8b' },
      { id: 'llama3.1:8b', label: 'llama3.1:8b' },
      { id: 'gemma3:12b', label: 'gemma3:12b' }
    ]
  },
  browser: {
    id: 'browser',
    label: 'Browser Built-in AI',
    shortLabel: 'Browser AI',
    isOnDevice: true,
    requiresKey: false,
    description: 'Chrome’s built-in on-device Gemini Nano. Private, keyless, zero network traffic.',
    presets: [{ id: 'gemini-nano', label: 'Gemini Nano (Chrome Built-in)' }]
  },
  webllm: {
    id: 'webllm',
    label: 'WebLLM (Local WebGPU)',
    shortLabel: 'WebLLM GPU',
    isOnDevice: true,
    requiresKey: false,
    description: 'Runs Qwen3.5 4B–9B models on your desktop GPU via WebGPU. 100% private after download.',
    presets: WEBLLM_MODEL_PRESETS
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    shortLabel: 'Gemini',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: 'Get Key',
    keyPlaceholder: 'AIzaSy...',
    description: 'Direct browser connection to Google Gemini with streaming & tool calling.',
    presets: [
      { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Recommended)' },
      { id: 'gemini-4-helium', label: 'Gemini 4 Helium (Fast & Affordable)' },
      { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Frontier)' },
      { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Deep Reasoning)' },
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Fastest)' }
    ]
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    shortLabel: 'OpenRouter',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://openrouter.ai/keys',
    keyUrlLabel: 'Get Key',
    keyPlaceholder: 'sk-or-v1-...',
    description: 'Access 100+ tool-calling models through one key with a searchable catalog.',
    presets: [
      { id: 'openrouter/free', label: 'OpenRouter Free Auto-Router (Default — $0)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B Instruct (Free)' },
      { id: 'google/gemma-3-27b-it:free', label: 'Gemma 3 27B IT (Free)' },
      { id: 'anthropic/claude-sonnet-4.6', label: 'Claude Sonnet 4.6' },
      { id: 'google/gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { id: 'openai/gpt-4.1', label: 'GPT-4.1' },
      { id: 'openai/gpt-4.1-mini', label: 'GPT-4.1 Mini (Fast)' }
    ]
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    shortLabel: 'Anthropic',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://console.anthropic.com/settings/keys',
    keyUrlLabel: 'Get Key',
    keyPlaceholder: 'sk-ant-...',
    description: 'Direct browser connection to Anthropic Claude with streaming & tool calling.',
    presets: [
      { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (Balanced)' },
      { id: 'claude-opus-4-6', label: 'Claude Opus 4.6 (Deep Reasoning)' },
      { id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5 (Fastest)' }
    ]
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    shortLabel: 'OpenAI',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://platform.openai.com/api-keys',
    keyUrlLabel: 'Get Key',
    keyPlaceholder: 'sk-proj-...',
    description: 'Direct browser connection to OpenAI Chat Completions (supports custom Base URLs).',
    presets: [
      { id: 'gpt-4.1', label: 'GPT-4.1 (Recommended)' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (Fast)' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'o4-mini', label: 'o4-mini (Reasoning)' }
    ]
  }
};

export const PROVIDER_ADAPTERS: Record<ProviderId, ProviderAdapter> = {
  selfhosted: selfhostedProvider,
  browser: browserAiProvider,
  webllm: webllmProvider,
  gemini: geminiProvider,
  openrouter: openrouterProvider,
  anthropic: anthropicProvider,
  openai: openaiProvider
};

export function getProviderAdapter(id: ProviderId): ProviderAdapter {
  return PROVIDER_ADAPTERS[id];
}

export async function testProviderConnection(params: {
  provider: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
}): Promise<{ ok: boolean; message: string }> {
  const adapter = getProviderAdapter(params.provider);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await adapter.runTurn(
      {
        model: params.model,
        apiKey: params.apiKey,
        baseUrl: params.baseUrl,
        systemPrompt: 'Reply with the single word OK.',
        messages: [{ role: 'user', content: 'Connection check: reply with OK.' }],
        tools: [],
        compactMode: true
      },
      {},
      controller.signal
    );
    return {
      ok: true,
      message: `Connected cleanly to ${PROVIDER_META[params.provider].label} (${params.model}). Sample reply: "${(res.text || 'OK').slice(0, 60)}"`
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : String(err)
    };
  } finally {
    clearTimeout(timer);
  }
}
