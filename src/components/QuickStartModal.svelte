<script lang="ts">
  import { appState } from '../lib/stores/appState.svelte';
  import { loadSampleLegalMatter } from '../lib/utils/sampleMatter';

  let loadingSample = $state(false);
  let dontShowAgain = $state(true);

  function closeModal(permanent = dontShowAgain) {
    appState.dismissQuickStart(permanent);
  }

  async function handleLoadSample() {
    loadingSample = true;
    try {
      const { project, alreadyExisted } = await loadSampleLegalMatter();
      appState.dismissQuickStart(true);
      appState.projectSubView = 'matrix';
      appState.setTab('projects');
      appState.announce(
        alreadyExisted
          ? `Switched to sample matter: ${project.name}`
          : `Loaded sample matter "${project.name}" with 4 Bates-stamped exhibits, deadlines, proof matrix & draft!`
      );
    } finally {
      loadingSample = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(false);
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="modal-backdrop" role="presentation" onclick={(e) => e.target === e.currentTarget && closeModal(false)}>
  <div class="modal-panel qs-modal" role="dialog" aria-modal="true" aria-labelledby="qs-title">
    <div class="qs-head">
      <div>
        <h2 id="qs-title">⚖️ Welcome to DocketKit — Quick-Start Tour</h2>
        <p class="muted">
          100% client-side, zero-backend legal research, discovery &amp; drafting toolkit. Everything stays in your browser.
        </p>
      </div>
      <button
        type="button"
        class="btn-close"
        aria-label="Close Quick-Start Tour"
        onclick={() => closeModal(false)}
      >
        ×
      </button>
    </div>

    <div class="qs-grid">
      <div class="qs-card highlight">
        <div class="qs-icon">📂</div>
        <h3>1. Try a Real-World Sample Matter</h3>
        <p>
          Load the fictional <strong>Apex Cloud SaaS Breach (CA)</strong> case with 4 Bates-stamped exhibits, a <code>$37,500</code> billing contradiction, privileged email w/ test SSN, deadlines &amp; Proof Matrix.
        </p>
        <button type="button" class="btn btn-sm btn-primary" disabled={loadingSample} onclick={() => void handleLoadSample()}>
          {loadingSample ? 'Loading Sample…' : '📂 Load Sample Case →'}
        </button>
      </div>

      <div class="qs-card">
        <div class="qs-icon">📜</div>
        <h3>2. 51-State Contract Library</h3>
        <p>
          Generate 46 personal &amp; business agreements tailored to all 50 U.S. states + D.C. with state-specific clauses, notary blocks, and export to <code>.doc</code> / <code>.md</code>.
        </p>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            closeModal(dontShowAgain);
            appState.openTemplateOrClause();
          }}
        >
          Open Contract Library →
        </button>
      </div>

      <div class="qs-card">
        <div class="qs-icon">🔎</div>
        <h3>3. Unified Legal Research (<code>Ctrl+K</code>)</h3>
        <p>
          Search 44 Playbooks, 51 State Profiles, 64 Federal Rules, 54 Glossary Terms, Templates &amp; your Discovery Vault in &lt;10 ms — plus optional live CourtListener search.
        </p>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            closeModal(dontShowAgain);
            appState.openUnifiedResearch(false);
          }}
        >
          Open Research Hub →
        </button>
      </div>

      <div class="qs-card">
        <div class="qs-icon">⚙️</div>
        <h3>4. Bring Your Own AI (or Local WebGPU)</h3>
        <p>
          Connect Gemini, OpenAI, Anthropic, OpenRouter, Ollama, or 100% offline <strong>Qwen 3.5 WebGPU</strong>. Optionally add a free CourtListener token for live case law &amp; RECAP dockets.
        </p>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            closeModal(dontShowAgain);
            appState.openSettings('providers');
          }}
        >
          Configure AI &amp; Search →
        </button>
      </div>
    </div>

    <div class="qs-shortcuts">
      <strong>Keyboard Shortcuts:</strong>
      <span><kbd>Ctrl</kbd>+<kbd>K</kbd> Unified Legal Search</span>
      <span><kbd>?</kbd> Reopen Quick-Start &amp; Shortcuts</span>
      <span><kbd>Esc</kbd> Close Modal</span>
    </div>

    <div class="qs-legal">
      <span>
        <strong>DocketKit</strong> · 100% client-side BYOK legal research, discovery &amp; drafting toolkit —
        <strong>NOT legal advice</strong> or an attorney–client relationship. Independently verify all citations &amp; deadlines.
      </span>
      <span class="qs-legal-links">
        <button
          type="button"
          class="qs-link-btn"
          onclick={() => {
            closeModal(false);
            appState.consentModalOpen = true;
          }}
        >
          Legal Notice &amp; Terms
        </button>
        <span aria-hidden="true">·</span>
        <span>50-State + Federal Public-Domain Reference</span>
        <span aria-hidden="true">·</span>
        <span>Apache-2.0 License</span>
      </span>
    </div>

    <div class="qs-foot">
      <label class="chk-line">
        <input type="checkbox" bind:checked={dontShowAgain} />
        <span>Don't show automatically again (reopen anytime via <strong>?</strong> in header)</span>
      </label>
      <div class="qs-foot-actions">
        <button type="button" class="btn btn-sm" onclick={() => closeModal(dontShowAgain)}>
          Dismiss &amp; Start Working
        </button>
      </div>
    </div>
  </div>
</div>

<style>
  .qs-modal {
    max-width: 780px;
    width: calc(100% - 24px);
    padding: 20px 22px;
  }

  .qs-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .qs-head h2 {
    margin: 0 0 4px;
    font-size: 1.18rem;
  }

  .qs-head .muted {
    margin: 0;
    font-size: 0.86rem;
    color: var(--text-muted);
  }

  .qs-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 14px;
  }

  .qs-card {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    padding: 13px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .qs-card.highlight {
    border-color: var(--brand);
    background: color-mix(in srgb, var(--brand) 6%, var(--bg-surface));
  }

  .qs-icon {
    font-size: 1.2rem;
    line-height: 1;
  }

  .qs-card h3 {
    margin: 0;
    font-size: 0.94rem;
  }

  .qs-card p {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--text-muted);
    flex: 1;
  }

  .qs-card button {
    align-self: flex-start;
    margin-top: 2px;
  }

  .qs-shortcuts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    padding: 9px 12px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.8rem;
    margin-bottom: 14px;
  }

  kbd {
    display: inline-block;
    padding: 1px 6px;
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    background: var(--bg-surface);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 700;
  }

  .qs-legal {
    font-size: 0.76rem;
    line-height: 1.45;
    color: var(--text-muted);
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 12px;
  }

  .qs-legal-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .qs-link-btn {
    border: none;
    background: transparent;
    padding: 0;
    color: var(--brand);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    font-size: inherit;
  }

  .qs-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  .chk-line {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 0.82rem;
    color: var(--text-muted);
    cursor: pointer;
  }

  @media (max-width: 680px) {
    .qs-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
