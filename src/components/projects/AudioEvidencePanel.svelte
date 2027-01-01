<script lang="ts">
  import { getCachedStateLawByCode } from '../../lib/kb/stateLaw';
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import { createId } from '../../lib/stores/storage';
  import type { LegalProject } from '../../lib/types/legal';
  import {
    formatAudioTranscriptDocument,
    formatTimestamp,
    isBrowserSpeechRecognitionSupported,
    parseSubtitleTranscript,
    startBrowserSpeechRecognition,
    transcribeAudioOfflineInBrowser,
    transcribeAudioWithProvider,
    type LiveSpeechController
  } from '../../lib/utils/audioTranscriber';
  import { formatBytes, splitTextIntoSyntheticPages } from '../../lib/utils/attachments';
  import { parseLegalDocumentText } from '../../lib/utils/legalDocumentParser';

  interface Props {
    project: LegalProject;
    onSavedToVault: () => Promise<void> | void;
  }

  let { project, onSavedToVault }: Props = $props();

  let audioFileName = $state('');
  let audioMimeType = $state('audio/mpeg');
  let audioSizeBytes = $state(0);
  let audioDataUrl = $state('');
  let audioDurationSec = $state<number | undefined>(undefined);

  let transcriptTitle = $state('');
  let transcriptText = $state('');
  let interimDictation = $state('');
  let engineUsed = $state('Manual / Dictated Transcript');

  let transcribing = $state(false);
  let offlineTranscribing = $state(false);
  let offlineProgress = $state('');
  let dictating = $state(false);
  let speechCtrl = $state<LiveSpeechController | null>(null);
  let statusMsg = $state('');
  let errorMsg = $state('');

  let showWhisperOptions = $state(false);
  let whisperEndpoint = $state('');
  let whisperModel = $state('');

  let speechSupported = $derived(isBrowserSpeechRecognitionSupported());

  let stateConsentWarning = $derived.by(() => {
    if (!project.jurisdictionStateCode) return '';
    const st = getCachedStateLawByCode(project.jurisdictionStateCode);
    if (!st) return '';
    const isAllParty = st.privacyEvidenceAndConsumer.recordingConsent === 'all_party';
    return `${st.stateName} (${st.stateCode}) Recording Consent: ${st.privacyEvidenceAndConsumer.recordingConsentSummary}${isAllParty ? ' — verify all-party consent before recording or introducing covert audio.' : ''}`;
  });

  async function handleAudioUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    errorMsg = '';
    statusMsg = '';

    const low = file.name.toLowerCase();
    if (/\.(srt|vtt)$/i.test(low)) {
      const raw = await file.text();
      const parsed = parseSubtitleTranscript(raw);
      audioFileName = file.name;
      transcriptTitle = file.name.replace(/\.(srt|vtt)$/i, '') + ' (Transcript)';
      transcriptText = parsed.text;
      engineUsed = parsed.engineLabel;
      audioDurationSec = parsed.durationSec;
      statusMsg = `Extracted ${parsed.segments.length} timestamped segments from ${file.name}.`;
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      errorMsg = `"${file.name}" exceeds the 25 MB client-side limit.`;
      return;
    }

    audioFileName = file.name;
    audioMimeType = file.type || 'audio/mpeg';
    audioSizeBytes = file.size;
    transcriptTitle = file.name.replace(/\.[^.]+$/, '') + ' (Audio Transcript)';

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read audio file.'));
      reader.readAsDataURL(file);
    });
    audioDataUrl = dataUrl;
    statusMsg = `Loaded ${file.name} (${formatBytes(file.size)}). Click "Transcribe Audio with AI" or use Live Dictation below.`;
  }

  async function runAiTranscription() {
    if (!audioDataUrl) {
      errorMsg = 'Upload an audio file (.mp3, .wav, .m4a, .ogg, .webm, .flac) first.';
      return;
    }
    transcribing = true;
    errorMsg = '';
    statusMsg = '';
    try {
      const providerId = settingsStore.data.activeProvider;
      const model = settingsStore.data.models[providerId];
      const apiKey =
        providerId === 'browser' || providerId === 'webllm'
          ? undefined
          : settingsStore.data.keys[providerId];
      const baseUrl =
        providerId === 'selfhosted'
          ? settingsStore.data.selfhostedBaseUrl
          : providerId === 'openai'
            ? settingsStore.data.openaiBaseUrl
            : undefined;

      const res = await transcribeAudioWithProvider({
        providerId,
        model,
        apiKey,
        baseUrl,
        whisperEndpointOverride: whisperEndpoint.trim() || undefined,
        whisperModelOverride: whisperModel.trim() || undefined,
        fileName: audioFileName || 'recording.mp3',
        audioDataUrl,
        mimeType: audioMimeType
      });

      transcriptText = res.text;
      engineUsed = res.engineLabel;
      if (res.durationSec) audioDurationSec = res.durationSec;
      statusMsg = `Transcribed cleanly via ${res.engineLabel} (${res.text.length.toLocaleString()} chars). Review and save to Discovery Vault.`;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : String(err);
    } finally {
      transcribing = false;
    }
  }

  async function runOfflineBrowserWhisper() {
    if (!audioDataUrl) {
      errorMsg = 'Upload an audio file (.mp3, .wav, .m4a, .ogg, .webm, .flac) first.';
      return;
    }
    offlineTranscribing = true;
    offlineProgress = 'Initializing offline Whisper…';
    errorMsg = '';
    statusMsg = '';
    try {
      const res = await transcribeAudioOfflineInBrowser({
        audioDataUrl,
        onProgress: (msg) => (offlineProgress = msg)
      });
      transcriptText = res.text;
      engineUsed = res.engineLabel;
      statusMsg = `Transcribed 100% locally in-browser via ${res.engineLabel} (${res.text.length.toLocaleString()} chars).`;
    } catch (err) {
      errorMsg = `Offline Whisper failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      offlineTranscribing = false;
      offlineProgress = '';
    }
  }

  function toggleLiveDictation() {
    errorMsg = '';
    if (dictating) {
      speechCtrl?.stop();
      speechCtrl = null;
      dictating = false;
      interimDictation = '';
      return;
    }
    dictating = true;
    engineUsed = 'Browser Web Speech API (Live Dictation)';
    if (!transcriptTitle.trim()) {
      transcriptTitle = `Voice Memo — ${new Date().toISOString().slice(0, 10)}`;
    }
    speechCtrl = startBrowserSpeechRecognition({
      onTranscript: (finalChunk, interim) => {
        if (finalChunk) {
          const stamp = `[${formatTimestamp(Math.floor(performance.now() / 1000) % 3600)}]`;
          transcriptText = transcriptText
            ? `${transcriptText.trimEnd()}\n${stamp} ${finalChunk}`
            : `${stamp} ${finalChunk}`;
        }
        interimDictation = interim;
      },
      onError: (msg) => {
        errorMsg = msg;
        dictating = false;
        interimDictation = '';
      },
      onEnd: () => {
        dictating = false;
        interimDictation = '';
      }
    });
  }

  async function saveToDiscoveryVault() {
    if (!transcriptText.trim()) {
      errorMsg = 'Nothing to save yet — transcribe an audio file or dictate text first.';
      return;
    }
    const formatted = formatAudioTranscriptDocument({
      fileName: audioFileName || transcriptTitle || 'Audio Recording',
      engineLabel: engineUsed,
      transcriptText,
      durationSec: audioDurationSec,
      stateConsentNote: stateConsentWarning || undefined
    });
    const pages = splitTextIntoSyntheticPages(formatted);
    const legalExtract = parseLegalDocumentText(formatted);
    const saved = await projectsStore.addAttachmentToVault(
      project.id,
      {
        id: createId('att'),
        kind: audioDataUrl ? 'audio' : 'text_file',
        name: transcriptTitle.trim() || audioFileName || 'Audio Evidence Transcript.txt',
        mimeType: audioDataUrl ? audioMimeType : 'text/plain',
        sizeBytes: audioSizeBytes || new TextEncoder().encode(formatted).length,
        audioDataUrl: audioDataUrl || undefined,
        audioDurationSec,
        extractedText: formatted,
        pages,
        pageCount: pages.length,
        charCount: formatted.length,
        lineCount: formatted.split('\n').length,
        legalExtract
      },
      'audio_transcript'
    );
    await onSavedToVault();
    if (saved) {
      statusMsg = `Saved to Discovery Vault as ${saved.batesStart} (${saved.name}). It is now full-text searchable by the AI Workspace.`;
      appState.announce(`Saved audio transcript ${saved.batesStart} to Discovery Vault.`);
    }
  }
</script>

<div class="audio-panel">
  <div class="ap-head">
    <div>
      <h3>🎙️ Audio-to-Text Legal Evidence Transcriber</h3>
      <p class="muted">
        Upload depositions, client intake calls, voicemails, or hearings (<code>.mp3</code>, <code>.wav</code>, <code>.m4a</code>, <code>.ogg</code>, <code>.webm</code>, <code>.flac</code>, <code>.srt</code>, <code>.vtt</code>) — or dictate live with zero API key.
      </p>
    </div>
  </div>

  {#if stateConsentWarning}
    <div class="consent-callout">
      <strong>⚖️ {stateConsentWarning}</strong>
    </div>
  {/if}

  <div class="ap-controls">
    <label class="btn btn-primary btn-sm">
      📂 Upload Audio / .srt / .vtt
      <input
        type="file"
        hidden
        accept=".mp3,.wav,.m4a,.ogg,.webm,.flac,.aac,.srt,.vtt,audio/*"
        onchange={(e) => void handleAudioUpload((e.target as HTMLInputElement).files)}
      />
    </label>

    <button
      type="button"
      class="btn btn-sm"
      disabled={!audioDataUrl || transcribing || offlineTranscribing}
      onclick={() => void runAiTranscription()}
    >
      {transcribing ? 'Transcribing Audio…' : `🤖 Transcribe with ${settingsStore.data.activeProvider}`}
    </button>

    <button
      type="button"
      class="btn btn-sm"
      disabled={!audioDataUrl || transcribing || offlineTranscribing}
      onclick={() => void runOfflineBrowserWhisper()}
      title="Downloads ~75 MB quantized Whisper once into browser cache and transcribes 100% locally with zero API key"
    >
      {offlineTranscribing ? 'Running Offline Whisper…' : '🧠 Offline In-Browser Whisper'}
    </button>

    <button
      type="button"
      class={['btn btn-sm', dictating && 'btn-danger']}
      disabled={!speechSupported}
      onclick={toggleLiveDictation}
      title={speechSupported ? 'Free browser speech-to-text dictation (no API key needed)' : 'Try Chrome or Edge for free Web Speech API'}
    >
      {dictating ? '⏹ Stop Live Dictation' : '🎤 Free Live Dictation'}
    </button>

    <button
      type="button"
      class="btn btn-ghost btn-sm"
      onclick={() => (showWhisperOptions = !showWhisperOptions)}
    >
      ⚙️ {showWhisperOptions ? 'Hide' : 'Local Whisper URL'}
    </button>
  </div>

  {#if showWhisperOptions}
    <div class="whisper-box">
      <div class="muted">
        Optional: point to any OpenAI-compatible local Whisper server (e.g. <code>http://127.0.0.1:8000/v1</code> for Faster-Whisper / Speaches / whisper.cpp) for 100% offline audio-file transcription.
      </div>
      <div class="whisper-grid">
        <input
          class="field-input"
          placeholder="Whisper Base URL (e.g. http://127.0.0.1:8000/v1)"
          bind:value={whisperEndpoint}
        />
        <input
          class="field-input"
          placeholder="Model (default: whisper-1 / faster-whisper-small)"
          bind:value={whisperModel}
        />
      </div>
    </div>
  {/if}

  {#if audioDataUrl}
    <div class="player-box">
      <div class="player-meta">
        <strong>🎵 {audioFileName}</strong>
        <span class="muted">{formatBytes(audioSizeBytes)}{audioDurationSec ? ` · ${formatTimestamp(audioDurationSec)}` : ''}</span>
      </div>
      <audio
        controls
        src={audioDataUrl}
        onloadedmetadata={(e) => {
          const dur = (e.currentTarget as HTMLAudioElement).duration;
          if (Number.isFinite(dur) && dur > 0) audioDurationSec = dur;
        }}
      ></audio>
    </div>
  {/if}

  {#if offlineProgress}
    <div class="interim-box">🧠 {offlineProgress}</div>
  {/if}
  {#if interimDictation}
    <div class="interim-box">🎤 Listening: <em>{interimDictation}</em></div>
  {/if}
  {#if errorMsg}<div class="err-box">{errorMsg}</div>{/if}
  {#if statusMsg}<div class="ok-box">{statusMsg}</div>{/if}

  <div class="transcript-editor">
    <label class="field-label" for="ap-title">Exhibit / Transcript Title</label>
    <input
      id="ap-title"
      class="field-input"
      placeholder="e.g., Witness Interview — Jane Smith (2026-03-10)"
      bind:value={transcriptTitle}
    />

    <label class="field-label mt-8" for="ap-text">Extracted Timestamped Transcript (Editable)</label>
    <textarea
      id="ap-text"
      rows="10"
      class="field-textarea mono-ta"
      placeholder="Transcribed audio text will appear here. You can edit speaker names, fix proper nouns, and save directly into the Bates-stamped Discovery Vault..."
      bind:value={transcriptText}
    ></textarea>
  </div>

  <div class="ap-footer">
    <button
      type="button"
      class="btn btn-sm btn-primary"
      disabled={!transcriptText.trim()}
      onclick={() => void saveToDiscoveryVault()}
    >
      💾 Save as Bates-Stamped Vault Exhibit
    </button>
    <button
      type="button"
      class="btn btn-sm"
      disabled={!transcriptText.trim()}
      onclick={() =>
        appState.launchWorkspacePrompt(
          `Analyze this audio evidence transcript ("${transcriptTitle || audioFileName || 'Audio Recording'}") for key admissions, timeline dates, monetary amounts, potential hearsay/FRE 801-805 admissibility issues, and privilege concerns:\n\n${transcriptText.slice(0, 6000)}`
        )}
    >
      💬 Analyze Transcript in AI Workspace →
    </button>
  </div>
</div>

<style>
  .audio-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    background: var(--bg-surface);
  }

  h3 {
    margin: 0 0 4px;
    font-size: 1rem;
  }

  .muted {
    margin: 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .consent-callout {
    padding: 8px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--accent-gold-border);
    background: var(--accent-gold-bg);
    font-size: 0.8rem;
  }

  .ap-controls,
  .ap-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .whisper-box {
    padding: 10px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .whisper-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 8px;
  }

  .player-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .player-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.84rem;
  }

  audio {
    width: 100%;
    height: 36px;
  }

  .interim-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--brand-soft);
    color: var(--brand);
    font-size: 0.82rem;
  }

  .err-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--tier1-bg);
    color: var(--tier1-text);
    border: 1px solid var(--tier1-border);
    font-size: 0.8rem;
  }

  .ok-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--tier5-bg);
    color: var(--tier5-text);
    border: 1px solid var(--tier5-border);
    font-size: 0.8rem;
  }

  .mono-ta {
    font-family: var(--font-mono);
    font-size: 0.8rem;
  }

  .mt-8 {
    margin-top: 8px;
  }

  @media (max-width: 720px) {
    .whisper-grid {
      grid-template-columns: 1fr;
    }

    .ap-controls .btn,
    .ap-footer .btn {
      width: 100%;
      justify-content: center;
    }
  }
</style>
