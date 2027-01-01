<script lang="ts">
  import type { ArtifactEditReceipt } from '../../lib/types/legal';
  import { buildTrackChangesDocxBytes, renderVisualRedlineHtml } from '../../lib/utils/redlineDiff';

  interface Props {
    receipt: ArtifactEditReceipt;
    onOpenStudio?: (artifactId: string) => void;
    onRevert?: (receipt: ArtifactEditReceipt) => Promise<void> | void;
  }

  let { receipt, onOpenStudio, onRevert }: Props = $props();

  let showDiff = $state(false);
  let reverting = $state(false);
  let reverted = $state(false);

  let diffHtml = $derived.by(() => {
    if (!showDiff) return '';
    const before = receipt.beforeMarkdown ?? '';
    return renderVisualRedlineHtml(before, receipt.afterMarkdown).html;
  });

  async function handleRevert() {
    if (!onRevert || reverting || reverted) return;
    reverting = true;
    try {
      await onRevert(receipt);
      reverted = true;
    } finally {
      reverting = false;
    }
  }

  function handleExportDocx() {
    const before = receipt.beforeMarkdown ?? '';
    const bytes = buildTrackChangesDocxBytes({
      title: `${receipt.title} (v${receipt.fromVersion ?? 1} to v${receipt.toVersion})`,
      originalText: before,
      revisedText: receipt.afterMarkdown,
      author: 'DocketKit AI'
    });
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.title.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 48)}_v${receipt.toVersion}_redline.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="diff-card">
  <div class="diff-head">
    <div class="diff-meta">
      <span class="diff-icon" aria-hidden="true">📝</span>
      <div>
        <div class="diff-title">
          {receipt.title}
          <span class="ver-badge">
            {receipt.isNew ? `New v${receipt.toVersion}` : `v${receipt.fromVersion} → v${receipt.toVersion}`}
          </span>
        </div>
        <div class="diff-sub">
          <span class="delta-add">+{receipt.addedWords}w</span>
          {#if receipt.removedWords > 0}
            <span class="delta-del">-{receipt.removedWords}w</span>
          {/if}
          {#if receipt.revisionNote}
            <span class="diff-note">· {receipt.revisionNote}</span>
          {/if}
        </div>
      </div>
    </div>

    <div class="diff-actions">
      {#if !receipt.isNew && receipt.beforeMarkdown !== undefined}
        <button
          type="button"
          class="btn btn-secondary btn-xs"
          onclick={() => (showDiff = !showDiff)}
        >
          {showDiff ? 'Hide Diff' : 'Compare Before / After'}
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-xs"
          onclick={handleExportDocx}
          title="Download Word .docx with Track Changes"
        >
          .docx Redline
        </button>
        {#if onRevert}
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            disabled={reverting || reverted}
            onclick={handleRevert}
          >
            {reverted ? 'Reverted ✓' : reverting ? 'Reverting…' : `↩ Revert to v${receipt.fromVersion}`}
          </button>
        {/if}
      {/if}
      {#if onOpenStudio}
        <button
          type="button"
          class="btn btn-ghost btn-xs"
          onclick={() => onOpenStudio?.(receipt.artifactId)}
        >
          Open in Studio
        </button>
      {/if}
    </div>
  </div>

  {#if showDiff && diffHtml}
    <div class="diff-preview">
      {@html diffHtml}
    </div>
  {/if}
</div>

<style>
  .diff-card {
    margin: 0.5rem 0;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: var(--bg-subtle);
  }
  .diff-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem;
  }
  .diff-meta {
    display: flex;
    align-items: flex-start;
    gap: 0.45rem;
    min-width: 0;
  }
  .diff-icon {
    font-size: 0.95rem;
    line-height: 1.3;
  }
  .diff-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }
  .ver-badge {
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.1rem 0.42rem;
    border-radius: 999px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--brand);
  }
  .diff-sub {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.75rem;
    margin-top: 0.12rem;
  }
  .delta-add {
    color: #15803d;
    font-weight: 700;
  }
  .delta-del {
    color: #b91c1c;
    font-weight: 700;
  }
  .diff-note {
    color: var(--text-muted);
  }
  .diff-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .btn-xs {
    font-size: 0.74rem;
    padding: 0.28rem 0.55rem;
    min-height: 30px;
  }
  .diff-preview {
    margin-top: 0.65rem;
    padding: 0.75rem;
    max-height: 300px;
    overflow: auto;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface);
    font-size: 0.8rem;
    line-height: 1.5;
    white-space: pre-wrap;
  }
  .diff-preview :global(.redline-ins) {
    background: #16a34a26;
    color: #15803d;
    text-decoration: underline;
    padding: 0 2px;
    border-radius: 2px;
  }
  .diff-preview :global(.redline-del) {
    background: #dc262624;
    color: #b91c1c;
    text-decoration: line-through;
    padding: 0 2px;
    border-radius: 2px;
  }
</style>
