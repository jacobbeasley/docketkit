<script lang="ts">
  import { onMount } from 'svelte';
  import { appState, CONSENT_VERSION } from '../lib/stores/appState.svelte';

  interface Props {
    blocking?: boolean;
    onClose?: () => void;
  }

  let { blocking = false, onClose }: Props = $props();

  let chkNotLegalAdvice = $state(false);
  let chkVerifyCitations = $state(false);
  let chkByok = $state(false);
  let chkPrivilege = $state(false);

  $effect(() => {
    if (appState.hasValidConsent && !blocking) {
      chkNotLegalAdvice = true;
      chkVerifyCitations = true;
      chkByok = true;
      chkPrivilege = true;
    }
  });

  let allChecked = $derived(
    chkNotLegalAdvice && chkVerifyCitations && chkByok && chkPrivilege
  );

  let dialogEl: HTMLDivElement | undefined = $state();

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && !blocking && onClose) onClose();
  }

  onMount(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogEl?.focus();
    return () => prev?.focus?.();
  });

  function browseLibraryOnly() {
    appState.consentModalOpen = false;
    appState.setTab('library');
    onClose?.();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="modal-backdrop" role="presentation">
  <div
    bind:this={dialogEl}
    class="modal-panel consent-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="consent-title"
    tabindex="-1"
  >
    <div class="modal-head">
      <div class="head-badges">
        <span class="badge tier-3">LEGAL NOTICE v{CONSENT_VERSION} · REQUIRED FOR AI WORKSPACE</span>
        {#if !blocking && onClose}
          <button
            type="button"
            class="btn btn-ghost btn-close"
            onclick={onClose}
            aria-label="Close legal notice"
            title="Close"
          >
            ✕
          </button>
        {/if}
      </div>
      <h2 id="consent-title">Legal Ethics, Anti-Hallucination &amp; BYOK Notice</h2>
      <p class="subtitle">Confirm all four acknowledgments below to unlock the AI Legal Workspace.</p>
    </div>

    <div class="checks-list">
      <label class="check-row">
        <input type="checkbox" bind:checked={chkNotLegalAdvice} />
        <span>
          <strong>1. Educational &amp; Productivity Tool Only (Not Legal Advice):</strong>
          DocketKit is <strong>not</strong> a law firm or licensed attorney. It does not provide legal
          advice, cannot represent me in court, and creates <strong>no attorney–client relationship</strong>.
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkVerifyCitations} />
        <span>
          <strong>2. Independent Verification of Citations &amp; Deadlines:</strong>
          AI models can hallucinate case names, statutory subsections, or court deadlines. I will
          independently Shepardize/KeyCite every legal authority and verify statutes of limitations and
          local court rules before relying on or filing any work product.
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkByok} />
        <span>
          <strong>3. Bring-Your-Own-AI &amp; Optional MCP Non-Liability:</strong>
          I connect my own local (Ollama/WebLLM/Chrome AI) or third-party AI providers and optional MCP
          search servers directly from my browser. DocketKit’s contributors do not control, audit, or
          assume liability for AI/MCP outputs or legal outcomes.
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkPrivilege} />
        <span>
          <strong>4. Confidentiality, Privilege Waiver &amp; Local Storage:</strong>
          Sending privileged client documents to third-party cloud AI APIs or external search MCPs may
          waive attorney–client privilege unless covered by appropriate vendor agreements. For strictly
          privileged files, I should use local Ollama/WebLLM and keep external search queries anonymized.
        </span>
      </label>
    </div>

    <div class="modal-actions">
      <button type="button" class="btn" onclick={browseLibraryOnly}>
        Browse 50-State Legal Library Only
      </button>
      {#if !blocking && appState.hasValidConsent}
        <button type="button" class="btn btn-danger" onclick={() => appState.revokeConsent()}>
          Revoke Consent
        </button>
      {/if}
      <button
        type="button"
        class="btn btn-primary"
        disabled={!allChecked}
        onclick={() => appState.acceptConsent()}
      >
        I Understand — Unlock Legal Workspace
      </button>
    </div>
  </div>
</div>

<style>
  .consent-modal {
    max-width: 680px;
  }

  .head-badges {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 1.24rem;
  }

  .subtitle {
    margin: 0 0 14px;
    font-size: 0.88rem;
    color: var(--text-muted);
  }

  .checks-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 18px;
  }

  .check-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.86rem;
    cursor: pointer;
  }

  .check-row input {
    margin-top: 3px;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    accent-color: var(--brand);
  }

  .modal-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
