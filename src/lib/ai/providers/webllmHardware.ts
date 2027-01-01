import type { ProviderPreset, WebGPUCapability } from '../../types/ai';

export interface WebGPUProbeEnv {
  userAgent?: string;
  maxTouchPoints?: number;
  screenWidth?: number;
  deviceMemory?: number;
  gpu?: {
    requestAdapter: (options?: { powerPreference?: string }) => Promise<{
      isFallbackAdapter?: boolean;
      features?: { has: (feat: string) => boolean };
      limits?: {
        maxBufferSize?: number;
        maxStorageBufferBindingSize?: number;
      };
      info?: { vendor?: string; architecture?: string; description?: string; device?: string };
      requestAdapterInfo?: () => Promise<{
        vendor?: string;
        architecture?: string;
        description?: string;
        device?: string;
      }>;
    } | null>;
  };
  estimateStorage?: () => Promise<{ quota?: number; usage?: number }>;
}

const SOFTWARE_RENDERER_REGEX =
  /(swiftshader|llvmpipe|basic\s*render\s*driver|software|warp|lavapipe)/i;

const MIN_RAM_GB = 8;
const MIN_STORAGE_GB = 3.5;
const MIN_BUFFER_3B_MB = 256;
const MIN_STORAGE_BINDING_MB = 128;
const MIN_BUFFER_7B_MB = 1024;

export const WEBLLM_MODEL_PRESETS: ProviderPreset[] = [
  {
    id: 'Qwen3.5-4B-q4f16_1-MLC',
    label: 'Qwen 3.5 4B (Recommended Default · F16)',
    note: 'Benchmarked 100% pass / 96% Exact Tier / 0 crit misses on WebLLM harness (~3.9 GB VRAM)',
    requiresF16: true,
    minBufferMB: 256,
    sizeLabel: '~3.9 GB'
  },
  {
    id: 'Qwen2.5-3B-Instruct-q4f16_1-MLC',
    label: 'Qwen 2.5 3B Instruct (Lighter 3B · F16)',
    note: 'Fast low-VRAM 3B model for pre-grounded local legal analysis (~2.5 GB VRAM)',
    requiresF16: true,
    minBufferMB: 256,
    sizeLabel: '~2.5 GB'
  },
  {
    id: 'Qwen3.5-9B-q4f16_1-MLC',
    label: 'Qwen 3.5 9B (High-VRAM Desktop GPU · F16)',
    note: 'Benchmarked 100% pass / 98% Exact Tier / 100% citations on WebLLM harness (~6.4 GB VRAM)',
    requiresF16: true,
    minBufferMB: 1024,
    sizeLabel: '~6.4 GB'
  },
  {
    id: 'Qwen2.5-7B-Instruct-q4f16_1-MLC',
    label: 'Qwen 2.5 7B Instruct (High-VRAM GPU · F16)',
    note: 'Higher clinical reasoning depth (~5.1 GB VRAM)',
    requiresF16: true,
    minBufferMB: 1024,
    sizeLabel: '~5.1 GB'
  },
  {
    id: 'Qwen3.5-4B-q4f32_1-MLC',
    label: 'Qwen 3.5 4B (Recommended F32 · Broad GPU Compatibility)',
    note: 'Benchmarked 100% pass / 96% Exact Tier — runs without shader-f16 (~4.7 GB VRAM)',
    requiresF16: false,
    minBufferMB: 256,
    sizeLabel: '~4.7 GB'
  },
  {
    id: 'Qwen2.5-3B-Instruct-q4f32_1-MLC',
    label: 'Qwen 2.5 3B Instruct (Broad GPU Compatibility · F32)',
    note: 'Lighter 3B fallback for GPUs without shader-f16 extension (~2.9 GB VRAM)',
    requiresF16: false,
    minBufferMB: 256,
    sizeLabel: '~2.9 GB'
  }
];

export function getCompatibleWebLLMModels(cap: WebGPUCapability): ProviderPreset[] {
  if (!cap.supported || !cap.canRun3B) return [];
  return WEBLLM_MODEL_PRESETS.filter((preset) => {
    if (preset.requiresF16 && !cap.hasF16) return false;
    if (preset.minBufferMB && preset.minBufferMB >= 1024 && !cap.canRun7B) return false;
    return true;
  });
}

/**
 * Hardware capability detector for WebLLM (Local WebGPU).
 * Only returns `supported: true, canRun3B: true` on desktop-class machines with a real
 * hardware WebGPU adapter, sufficient GPU buffer limits, >= 8 GB RAM (when reported),
 * and >= 3.5 GB available browser storage quota.
 */
export async function probeWebGPUCapability(
  customEnv?: WebGPUProbeEnv
): Promise<WebGPUCapability> {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const ua = customEnv?.userAgent ?? nav?.userAgent ?? '';
  const touchPoints = customEnv?.maxTouchPoints ?? nav?.maxTouchPoints ?? 0;
  const screenWidth =
    customEnv?.screenWidth ?? (typeof window !== 'undefined' ? window.innerWidth : 1280);

  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry/i.test(ua) ||
    (touchPoints > 1 && screenWidth < 900);

  const deviceMemoryGB =
    customEnv?.deviceMemory ??
    (nav && 'deviceMemory' in nav && typeof (nav as { deviceMemory?: number }).deviceMemory === 'number'
      ? (nav as { deviceMemory: number }).deviceMemory
      : null);

  const baseFail = (reason: string): WebGPUCapability => ({
    checked: true,
    supported: false,
    canRun3B: false,
    canRun7B: false,
    hasF16: false,
    maxBufferSizeMB: 0,
    maxStorageBindingMB: 0,
    deviceMemoryGB,
    storageAvailableGB: null,
    isMobile,
    adapterDescription: '',
    reasonIfUnsupported: reason
  });

  if (isMobile) {
    return baseFail('Hidden on mobile/tablet devices to prevent memory crashes.');
  }

  if (deviceMemoryGB !== null && deviceMemoryGB < MIN_RAM_GB) {
    return baseFail(`Device reports ${deviceMemoryGB} GB RAM (< ${MIN_RAM_GB} GB minimum for local WebGPU LLMs).`);
  }

  const gpu =
    customEnv?.gpu ??
    (nav && 'gpu' in nav
      ? (nav as unknown as { gpu: WebGPUProbeEnv['gpu'] }).gpu
      : undefined);

  if (!gpu || typeof gpu.requestAdapter !== 'function') {
    return baseFail('WebGPU is not available in this browser.');
  }

  let adapter;
  try {
    adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
  } catch {
    return baseFail('WebGPU adapter request failed.');
  }

  if (!adapter) {
    return baseFail('No hardware WebGPU adapter detected.');
  }

  if (adapter.isFallbackAdapter) {
    return baseFail('Only a software fallback WebGPU adapter is available.');
  }

  let adapterInfo = adapter.info;
  if (!adapterInfo && typeof adapter.requestAdapterInfo === 'function') {
    try {
      adapterInfo = await adapter.requestAdapterInfo();
    } catch {
      adapterInfo = undefined;
    }
  }

  const adapterDescription = [
    adapterInfo?.vendor,
    adapterInfo?.architecture,
    adapterInfo?.device,
    adapterInfo?.description
  ]
    .filter(Boolean)
    .join(' · ')
    .trim();

  if (adapterDescription && SOFTWARE_RENDERER_REGEX.test(adapterDescription)) {
    return baseFail(`Software WebGPU renderer detected (${adapterDescription}).`);
  }

  const maxBufferBytes = adapter.limits?.maxBufferSize ?? 0;
  const maxStorageBytes = adapter.limits?.maxStorageBufferBindingSize ?? 0;
  const maxBufferSizeMB = Math.round(maxBufferBytes / (1024 * 1024));
  const maxStorageBindingMB = Math.round(maxStorageBytes / (1024 * 1024));
  const hasF16 = Boolean(adapter.features?.has('shader-f16'));

  if (maxBufferSizeMB < MIN_BUFFER_3B_MB || maxStorageBindingMB < MIN_STORAGE_BINDING_MB) {
    return {
      ...baseFail(
        `GPU buffer limits too small (${maxBufferSizeMB} MB buffer / ${maxStorageBindingMB} MB storage binding).`
      ),
      hasF16,
      maxBufferSizeMB,
      maxStorageBindingMB,
      adapterDescription
    };
  }

  let storageAvailableGB: number | null = null;
  try {
    const estFn =
      customEnv?.estimateStorage ??
      (nav?.storage?.estimate ? () => nav.storage.estimate() : undefined);
    if (estFn) {
      const est = await estFn();
      if (typeof est.quota === 'number') {
        const avail = est.quota - (est.usage ?? 0);
        storageAvailableGB = Number((avail / (1024 * 1024 * 1024)).toFixed(2));
      }
    }
  } catch {
    storageAvailableGB = null;
  }

  if (storageAvailableGB !== null && storageAvailableGB < MIN_STORAGE_GB) {
    return {
      ...baseFail(
        `Insufficient browser storage quota (${storageAvailableGB} GB free; >= ${MIN_STORAGE_GB} GB needed for cached model weights).`
      ),
      hasF16,
      maxBufferSizeMB,
      maxStorageBindingMB,
      storageAvailableGB,
      adapterDescription
    };
  }

  const canRun3B = true;
  const canRun7B =
    maxBufferSizeMB >= MIN_BUFFER_7B_MB &&
    hasF16 &&
    (deviceMemoryGB === null || deviceMemoryGB >= 16) &&
    (storageAvailableGB === null || storageAvailableGB >= 6);

  return {
    checked: true,
    supported: true,
    canRun3B,
    canRun7B,
    hasF16,
    maxBufferSizeMB,
    maxStorageBindingMB,
    deviceMemoryGB,
    storageAvailableGB,
    isMobile: false,
    adapterDescription: adapterDescription || 'Hardware WebGPU GPU'
  };
}
