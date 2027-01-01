/**
 * Zero-dependency Client-Side Audio-to-Text Legal Evidence Transcriber.
 * Supports:
 * 1. OpenAI Whisper / Self-Hosted Whisper-compatible `/v1/audio/transcriptions` (Faster-Whisper, Speaches, whisper.cpp)
 * 2. Google Gemini native multimodal audio transcription (`inlineData`)
 * 3. OpenRouter multimodal `input_audio` transcription
 * 4. Free zero-key Browser Web Speech API live dictation / playback capture
 * 5. Instant offline `.srt` / `.vtt` transcript & subtitle parsing
 */

import type { ProviderId } from '../types/ai';

export interface TranscriptSegment {
  startSec: number;
  endSec?: number;
  speaker?: string;
  text: string;
}

export interface AudioTranscriptionResult {
  text: string;
  segments: TranscriptSegment[];
  engineLabel: string;
  durationSec?: number;
}

export const SUPPORTED_AUDIO_EXTENSIONS = /\.(mp3|wav|m4a|ogg|webm|flac|aac|mp4|mpeg|opus)$/i;

export function isAudioFile(file: { name?: string; type?: string }): boolean {
  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  return mime.startsWith('audio/') || SUPPORTED_AUDIO_EXTENSIONS.test(name);
}

export function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Parses `.srt` or WebVTT (`.vtt`) caption/transcript files into clean timestamped legal text.
 */
export function parseSubtitleTranscript(raw: string): AudioTranscriptionResult {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const segments: TranscriptSegment[] = [];
  const timeRx = /(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})/;

  const toSec = (h: string | undefined, m: string, s: string) =>
    (h ? parseInt(h.replace(':', ''), 10) * 3600 : 0) + parseInt(m, 10) * 60 + parseInt(s, 10);

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    const tm = line.match(timeRx);
    if (tm) {
      const startSec = toSec(tm[1], tm[2], tm[3]);
      const endSec = toSec(tm[5], tm[6], tm[7]);
      const textLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '') {
        textLines.push(lines[i].replace(/<[^>]+>/g, '').trim());
        i++;
      }
      const joined = textLines.join(' ').trim();
      if (joined) {
        segments.push({ startSec, endSec, text: joined });
      }
    }
    i++;
  }

  const formatted =
    segments.length > 0
      ? segments.map((s) => `[${formatTimestamp(s.startSec)}] ${s.text}`).join('\n')
      : raw.trim();

  return {
    text: formatted,
    segments,
    engineLabel: 'Offline SRT/VTT Transcript Parser',
    durationSec: segments.length > 0 ? segments[segments.length - 1].endSec : undefined
  };
}

/**
 * Formats a transcribed audio recording into a clean, searchable legal exhibit transcript.
 */
export function formatAudioTranscriptDocument(params: {
  fileName: string;
  engineLabel: string;
  transcriptText: string;
  durationSec?: number;
  stateConsentNote?: string;
}): string {
  const headerLines = [
    `=== AUDIO EVIDENCE TRANSCRIPT ===`,
    `Source File: ${params.fileName}`,
    `Transcription Engine: ${params.engineLabel}`,
    `Transcribed At: ${new Date().toISOString()}`,
    ...(params.durationSec ? [`Duration: ${formatTimestamp(params.durationSec)}`] : []),
    ...(params.stateConsentNote ? [`Recording Consent Notice: ${params.stateConsentNote}`] : []),
    `Verification Warning: Automated audio-to-text transcript — verify verbatim accuracy against original audio recording before citing or filing in court.`,
    `=================================`
  ];
  return `${headerLines.join('\n')}\n\n${params.transcriptText.trim()}`;
}

function dataUrlToBlob(dataUrl: string, fallbackMime = 'audio/mpeg'): { blob: Blob; mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  const mimeType = match ? match[1] : fallbackMime;
  const base64 = match ? match[2] : dataUrl;
  const binStr = atob(base64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType, base64 };
}

function inferAudioFormat(mimeType: string, fileName: string): string {
  const low = `${mimeType} ${fileName}`.toLowerCase();
  if (low.includes('wav')) return 'wav';
  if (low.includes('ogg') || low.includes('opus')) return 'ogg';
  if (low.includes('flac')) return 'flac';
  if (low.includes('m4a') || low.includes('mp4')) return 'mp4';
  if (low.includes('webm')) return 'webm';
  return 'mp3';
}

/**
 * Transcribes an audio file/dataURL directly from the browser using:
 * - Google Gemini native multimodal audio (`inlineData`)
 * - OpenAI `/v1/audio/transcriptions` (`whisper-1` / `gpt-4o-mini-transcribe`)
 * - Self-Hosted Whisper-compatible endpoint (`/audio/transcriptions` on Faster-Whisper / Speaches / whisper.cpp)
 * - OpenRouter multimodal `input_audio`
 */
export async function transcribeAudioWithProvider(params: {
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  whisperEndpointOverride?: string;
  whisperModelOverride?: string;
  fileName: string;
  audioDataUrl: string;
  mimeType: string;
  language?: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<AudioTranscriptionResult> {
  const fetchFn = params.fetchImpl ?? fetch;
  const { blob, mimeType, base64 } = dataUrlToBlob(params.audioDataUrl, params.mimeType || 'audio/mpeg');

  // 1. Custom Whisper-compatible endpoint OR OpenAI / Self-Hosted `/audio/transcriptions`
  const useWhisper =
    Boolean(params.whisperEndpointOverride?.trim()) ||
    params.providerId === 'openai' ||
    params.providerId === 'selfhosted';

  if (useWhisper) {
    const rawBase = (
      params.whisperEndpointOverride?.trim() ||
      (params.providerId === 'openai'
        ? params.baseUrl || 'https://api.openai.com/v1'
        : params.baseUrl || 'http://127.0.0.1:8000/v1')
    ).replace(/\/+$/, '');

    const endpoint = rawBase.endsWith('/audio/transcriptions')
      ? rawBase
      : `${rawBase}/audio/transcriptions`;

    const modelName =
      params.whisperModelOverride?.trim() ||
      (params.providerId === 'openai' ? 'whisper-1' : 'Systran/faster-whisper-small');

    const form = new FormData();
    form.append('file', blob, params.fileName || 'recording.mp3');
    form.append('model', modelName);
    form.append('response_format', 'verbose_json');
    if (params.language) form.append('language', params.language);

    const headers: Record<string, string> = {};
    if (params.apiKey?.trim()) {
      headers.Authorization = `Bearer ${params.apiKey.trim()}`;
    }

    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers,
      body: form,
      signal: params.signal
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      const hint =
        params.providerId === 'selfhosted' && res.status === 404
          ? ' Note: Standard Ollama does not expose `/v1/audio/transcriptions`. Point the Whisper Endpoint field to a local Faster-Whisper / Speaches / whisper.cpp server (e.g. http://127.0.0.1:8000/v1), use Google Gemini / OpenAI, or use the free Browser Live Dictation button below.'
          : '';
      throw new Error(
        `Audio transcription HTTP ${res.status} at ${endpoint}: ${errBody.slice(0, 220)}${hint}`
      );
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('application/json')) {
      const data = (await res.json()) as {
        text?: string;
        duration?: number;
        segments?: Array<{ start?: number; end?: number; text?: string }>;
      };
      const segments: TranscriptSegment[] = (data.segments ?? [])
        .filter((s) => typeof s.text === 'string' && s.text.trim())
        .map((s) => ({
          startSec: Number(s.start ?? 0),
          endSec: s.end !== undefined ? Number(s.end) : undefined,
          text: String(s.text).trim()
        }));
      const formatted =
        segments.length > 0
          ? segments.map((s) => `[${formatTimestamp(s.startSec)}] ${s.text}`).join('\n')
          : (data.text || '').trim();
      return {
        text: formatted,
        segments,
        engineLabel: `Whisper API (${modelName})`,
        durationSec: data.duration
      };
    }

    const plain = (await res.text()).trim();
    return {
      text: plain,
      segments: [],
      engineLabel: `Whisper API (${modelName})`
    };
  }

  // 2. Google Gemini native multimodal audio transcription
  if (params.providerId === 'gemini') {
    if (!params.apiKey?.trim()) {
      throw new Error('Google Gemini API key is required for Gemini audio transcription.');
    }
    const modelId = params.model || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`;
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': params.apiKey.trim()
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Transcribe this legal audio recording verbatim. Include [MM:SS] timestamps at speaker turns or major paragraphs, and label speakers (e.g., Speaker 1, Speaker 2) if distinguishable. Do not summarize or omit admissions, dates, or dollar amounts.'
              },
              {
                inlineData: {
                  mimeType: mimeType || 'audio/mpeg',
                  data: base64
                }
              }
            ]
          }
        ]
      }),
      signal: params.signal
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini audio transcription HTTP ${res.status}: ${errBody.slice(0, 220)}`);
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = (json.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text || '')
      .join('\n')
      .trim();
    return {
      text,
      segments: [],
      engineLabel: `Google Gemini Multimodal (${modelId})`
    };
  }

  // 3. OpenRouter multimodal `input_audio`
  if (params.providerId === 'openrouter') {
    if (!params.apiKey?.trim()) {
      throw new Error('OpenRouter API key is required for OpenRouter audio transcription.');
    }
    const fmt = inferAudioFormat(mimeType, params.fileName);
    const res = await fetchFn('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey.trim()}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://jacobbeasley.github.io/docketkit/',
        'X-Title': 'DocketKit'
      },
      body: JSON.stringify({
        model: params.model,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Transcribe this legal audio recording verbatim with [MM:SS] timestamps and speaker labels. Do not summarize.'
              },
              {
                type: 'input_audio',
                input_audio: { data: base64, format: fmt }
              }
            ]
          }
        ]
      }),
      signal: params.signal
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`OpenRouter audio transcription HTTP ${res.status}: ${errBody.slice(0, 220)}`);
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return {
      text: (json.choices?.[0]?.message?.content || '').trim(),
      segments: [],
      engineLabel: `OpenRouter Multimodal (${params.model})`
    };
  }

  throw new Error(
    `Provider "${params.providerId}" does not natively support direct audio-file uploads. Switch to Google Gemini, OpenAI, OpenRouter, enter a local Whisper URL (e.g. Faster-Whisper / Speaches), or use the built-in Browser Live Voice Dictation.`
  );
}

/**
 * Checks whether the user's browser exposes the free Web Speech API (`SpeechRecognition`).
 */
export function isBrowserSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return typeof w.SpeechRecognition === 'function' || typeof w.webkitSpeechRecognition === 'function';
}

export interface LiveSpeechController {
  stop: () => void;
}

/**
 * Starts continuous free browser-native speech-to-text dictation (zero API key, zero backend).
 */
export function startBrowserSpeechRecognition(callbacks: {
  language?: string;
  onTranscript: (finalChunk: string, interimText: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): LiveSpeechController {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: ((ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onerror: ((ev: { error: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      })
    | undefined;

  if (!Ctor) {
    callbacks.onError('Browser Speech Recognition is not supported in this browser (try Chrome or Edge).');
    return { stop: () => {} };
  }

  const recognition = new Ctor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = callbacks.language || 'en-US';

  recognition.onresult = (ev) => {
    let finalChunk = '';
    let interim = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const r = ev.results[i];
      const txt = r[0]?.transcript || '';
      if (r.isFinal) finalChunk += `${txt.trim()} `;
      else interim += txt;
    }
    callbacks.onTranscript(finalChunk.trim(), interim.trim());
  };

  recognition.onerror = (ev) => {
    callbacks.onError(`Speech recognition error: ${ev.error}`);
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  recognition.start();
  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    }
  };
}

/**
 * Decodes an uploaded audio dataURL to 16 kHz mono PCM Float32Array using the native Web Audio API.
 */
async function decodeAudioDataUrlTo16kMono(audioDataUrl: string): Promise<Float32Array> {
  if (typeof AudioContext === 'undefined' && typeof (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext === 'undefined') {
    throw new Error('Web Audio API is not available in this browser.');
  }
  const { blob } = dataUrlToBlob(audioDataUrl);
  const arrayBuf = await blob.arrayBuffer();
  const AudioCtx = AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx({ sampleRate: 16000 });
  try {
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    const channelData = decoded.getChannelData(0);
    if (decoded.sampleRate === 16000) {
      return new Float32Array(channelData);
    }
    // Resample via OfflineAudioContext to exact 16 kHz for Whisper
    const targetLen = Math.ceil(decoded.duration * 16000);
    const offline = new OfflineAudioContext(1, targetLen, 16000);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const resampled = await offline.startRendering();
    return new Float32Array(resampled.getChannelData(0));
  } finally {
    await ctx.close().catch(() => {});
  }
}

let cachedWhisperPipeline: ((audio: Float32Array, opts?: Record<string, unknown>) => Promise<{ text?: string; chunks?: Array<{ timestamp?: [number, number | null]; text?: string }> }>) | null = null;

/**
 * Opt-in 100% Offline In-Browser Whisper Transcription (WASM/WebGPU).
 * Dynamically imports Transformers.js on demand (0 bytes in initial bundle, 0 npm bloat)
 * and caches the quantized `Xenova/whisper-tiny.en` model in browser Cache Storage.
 */
export async function transcribeAudioOfflineInBrowser(params: {
  audioDataUrl: string;
  onProgress?: (status: string) => void;
}): Promise<AudioTranscriptionResult> {
  params.onProgress?.('Decoding audio to 16 kHz mono PCM…');
  const pcm16k = await decodeAudioDataUrlTo16kMono(params.audioDataUrl);

  if (!cachedWhisperPipeline) {
    params.onProgress?.('Loading Transformers.js Whisper engine (~75 MB one-time browser cache)…');
    const cdnUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0';
    const mod = (await import(/* @vite-ignore */ cdnUrl)) as {
      pipeline: (
        task: string,
        model: string,
        opts?: Record<string, unknown>
      ) => Promise<(audio: Float32Array, opts?: Record<string, unknown>) => Promise<{ text?: string; chunks?: Array<{ timestamp?: [number, number | null]; text?: string }> }>>;
    };
    cachedWhisperPipeline = await mod.pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny.en', {
      dtype: 'q8',
      progress_callback: (info: { status?: string; progress?: number; file?: string }) => {
        if (typeof info.progress === 'number') {
          params.onProgress?.(`Downloading offline Whisper (${info.file || 'model'}): ${Math.round(info.progress)}%`);
        } else if (info.status) {
          params.onProgress?.(`Offline Whisper: ${info.status}…`);
        }
      }
    });
  }

  params.onProgress?.('Running local in-browser Whisper transcription…');
  const out = await cachedWhisperPipeline(pcm16k, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true
  });

  const segments: TranscriptSegment[] = (out.chunks ?? [])
    .filter((c) => typeof c.text === 'string' && c.text.trim())
    .map((c) => ({
      startSec: Number(c.timestamp?.[0] ?? 0),
      endSec: c.timestamp?.[1] !== null && c.timestamp?.[1] !== undefined ? Number(c.timestamp[1]) : undefined,
      text: String(c.text).trim()
    }));

  const text =
    segments.length > 0
      ? segments.map((s) => `[${formatTimestamp(s.startSec)}] ${s.text}`).join('\n')
      : String(out.text || '').trim();

  return {
    text,
    segments,
    engineLabel: 'Offline In-Browser Whisper (Xenova/whisper-tiny.en WASM)'
  };
}
