import { DEFAULT_SELFHOSTED_BASE_URL, isLoopbackUrl } from '../ai/providers/selfhosted';
import type {
  BrowserAiStatus,
  KeyStorageMode,
  ProviderId,
  ProviderSettings,
  ReasoningDepth,
  WebGPUCapability
} from '../types/ai';
import {
  getLocalStorage,
  getSessionStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';

export const SETTINGS_SCHEMA_VERSION = 1;

export const DEFAULT_MODELS: Record<ProviderId, string> = {
  browser: 'gemini-nano',
  webllm: 'Qwen3.5-4B-q4f16_1-MLC',
  selfhosted: 'qwen3.5:9b',
  gemini: 'gemini-4-hydrogen',
  openrouter: 'anthropic/claude-sonnet-4.6',
  anthropic: 'claude-sonnet-4-6',
  openai: 'gpt-4.1'
};

export function createDefaultSettings(): ProviderSettings {
  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    activeProvider: 'selfhosted',
    keyStorageMode: 'local',
    reasoningDepth: 'auto',
    models: { ...DEFAULT_MODELS },
    openaiBaseUrl: 'https://api.openai.com/v1',
    selfhostedBaseUrl: DEFAULT_SELFHOSTED_BASE_URL,
    keys: {
      gemini: '',
      openrouter: '',
      anthropic: '',
      openai: '',
      selfhosted: '',
      courtListener: ''
    }
  };
}

function loadInitialSettings(): ProviderSettings {
  const def = createDefaultSettings();
  const saved = safeReadJSON<Partial<ProviderSettings> | null>(
    getLocalStorage(),
    STORAGE_KEYS.settings,
    null
  );
  const sessionKeys = safeReadJSON<Partial<ProviderSettings['keys']> | null>(
    getSessionStorage(),
    STORAGE_KEYS.sessionKeys,
    null
  );

  const keyStorageMode: KeyStorageMode =
    saved?.keyStorageMode === 'session' ? 'session' : 'local';

  const mergedKeys = {
    gemini: (keyStorageMode === 'session' ? sessionKeys?.gemini : saved?.keys?.gemini) || '',
    openrouter:
      (keyStorageMode === 'session' ? sessionKeys?.openrouter : saved?.keys?.openrouter) || '',
    anthropic:
      (keyStorageMode === 'session' ? sessionKeys?.anthropic : saved?.keys?.anthropic) || '',
    openai: (keyStorageMode === 'session' ? sessionKeys?.openai : saved?.keys?.openai) || '',
    selfhosted:
      (keyStorageMode === 'session' ? sessionKeys?.selfhosted : saved?.keys?.selfhosted) || '',
    courtListener:
      (keyStorageMode === 'session' ? sessionKeys?.courtListener : saved?.keys?.courtListener) || ''
  };

  const validDepth =
    saved?.reasoningDepth === 'auto' ||
    saved?.reasoningDepth === 'low' ||
    saved?.reasoningDepth === 'medium' ||
    saved?.reasoningDepth === 'high'
      ? saved.reasoningDepth
      : 'auto';

  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    activeProvider: saved?.activeProvider ?? def.activeProvider,
    keyStorageMode,
    reasoningDepth: validDepth,
    models: {
      ...def.models,
      ...(saved?.models ?? {})
    },
    openaiBaseUrl: saved?.openaiBaseUrl || def.openaiBaseUrl,
    selfhostedBaseUrl: saved?.selfhostedBaseUrl || def.selfhostedBaseUrl,
    keys: mergedKeys
  };
}

class SettingsStore {
  data = $state<ProviderSettings>(loadInitialSettings());

  browserAiStatus = $state<BrowserAiStatus>({
    checked: false,
    availability: 'unavailable',
    detail: 'Checking Chrome Built-in AI availability...'
  });

  webgpu = $state<WebGPUCapability>({
    checked: false,
    supported: false,
    canRun3B: false,
    canRun7B: false,
    hasF16: false,
    maxBufferSizeMB: 0,
    maxStorageBindingMB: 0,
    deviceMemoryGB: null,
    storageAvailableGB: null,
    isMobile: false,
    adapterDescription: ''
  });

  get showWebLLM(): boolean {
    return this.webgpu.checked && this.webgpu.supported && this.webgpu.canRun3B;
  }

  get activeModel(): string {
    return this.data.models[this.data.activeProvider] || DEFAULT_MODELS[this.data.activeProvider];
  }

  get activeApiKey(): string {
    const p = this.data.activeProvider;
    if (p === 'browser' || p === 'webllm') return '';
    return this.data.keys[p] || '';
  }

  get activeBaseUrl(): string | undefined {
    const p = this.data.activeProvider;
    if (p === 'selfhosted') return this.data.selfhostedBaseUrl;
    if (p === 'openai') return this.data.openaiBaseUrl;
    return undefined;
  }

  get isActiveProviderReady(): boolean {
    const p = this.data.activeProvider;
    if (p === 'browser') {
      return (
        this.browserAiStatus.availability === 'available' ||
        this.browserAiStatus.availability === 'downloadable'
      );
    }
    if (p === 'webllm') {
      return this.showWebLLM;
    }
    if (p === 'selfhosted') {
      return (
        this.data.selfhostedBaseUrl.trim().length > 0 && this.activeModel.trim().length > 0
      );
    }
    if (
      p === 'openai' &&
      this.data.openaiBaseUrl &&
      !this.data.openaiBaseUrl.includes('api.openai.com')
    ) {
      return true;
    }
    return this.activeApiKey.trim().length > 0;
  }

  get isLocalProvider(): boolean {
    const p = this.data.activeProvider;
    if (p === 'browser' || p === 'webllm') return true;
    if (p === 'selfhosted' && isLoopbackUrl(this.data.selfhostedBaseUrl)) return true;
    if (p === 'openai' && isLoopbackUrl(this.data.openaiBaseUrl)) return true;
    return false;
  }

  get courtListenerToken(): string {
    return (this.data.keys.courtListener || '').trim();
  }

  get hasCourtListenerToken(): boolean {
    return this.courtListenerToken.length >= 8;
  }

  setCourtListenerToken(token: string): void {
    this.data.keys.courtListener = token.trim();
    this.persist();
  }

  persist(): void {
    const toLocal: ProviderSettings = {
      ...this.data,
      keys:
        this.data.keyStorageMode === 'local'
          ? { ...this.data.keys }
          : { gemini: '', openrouter: '', anthropic: '', openai: '', selfhosted: '', courtListener: '' }
    };
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.settings, toLocal);

    if (this.data.keyStorageMode === 'session') {
      safeWriteJSON(getSessionStorage(), STORAGE_KEYS.sessionKeys, { ...this.data.keys });
    } else {
      getSessionStorage()?.removeItem(STORAGE_KEYS.sessionKeys);
    }
  }

  setProvider(provider: ProviderId): void {
    if (provider === 'webllm' && !this.showWebLLM) return;
    this.data.activeProvider = provider;
    this.persist();
  }

  setModel(provider: ProviderId, model: string): void {
    this.data.models[provider] = model.trim() || DEFAULT_MODELS[provider];
    this.persist();
  }

  setApiKey(
    provider: 'gemini' | 'openrouter' | 'anthropic' | 'openai' | 'selfhosted',
    key: string
  ): void {
    this.data.keys[provider] = key.trim();
    this.persist();
  }

  setOpenaiBaseUrl(url: string): void {
    this.data.openaiBaseUrl = url.trim() || 'https://api.openai.com/v1';
    this.persist();
  }

  setSelfhostedBaseUrl(url: string): void {
    this.data.selfhostedBaseUrl = url.trim() || DEFAULT_SELFHOSTED_BASE_URL;
    this.persist();
  }

  setKeyStorageMode(mode: KeyStorageMode): void {
    this.data.keyStorageMode = mode;
    this.persist();
  }

  setReasoningDepth(depth: ReasoningDepth): void {
    this.data.reasoningDepth = depth;
    this.persist();
  }

  clearAllKeys(): void {
    this.data.keys = { gemini: '', openrouter: '', anthropic: '', openai: '', selfhosted: '' };
    this.persist();
  }

  setBrowserAiStatus(status: BrowserAiStatus): void {
    this.browserAiStatus = status;
  }

  setWebGPUCapability(cap: WebGPUCapability): void {
    this.webgpu = cap;
    if (cap.supported && !cap.hasF16 && this.data.models.webllm.includes('q4f16_1')) {
      this.data.models.webllm = 'Qwen3.5-4B-q4f32_1-MLC';
    }
    if (this.data.activeProvider === 'webllm' && !(cap.supported && cap.canRun3B)) {
      this.data.activeProvider =
        this.browserAiStatus.availability === 'available' ? 'browser' : 'selfhosted';
    }
    this.persist();
  }

  reset(): void {
    this.data = createDefaultSettings();
    this.persist();
  }
}

export const settingsStore = new SettingsStore();
