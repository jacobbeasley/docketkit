<script lang="ts">
  import { exportTrackChangesDocx } from '../../lib/utils/exportLegal';
  import { renderVisualRedlineHtml, type RedlineComment } from '../../lib/utils/redlineDiff';

  interface Props {
    title: string;
    projectName?: string;
    revisedText: string;
    onUpdateRevised: (next: string) => void;
  }

  let { title, projectName, revisedText, onUpdateRevised }: Props = $props();

  let originalText = $state('');
  let comments = $state<RedlineComment[]>([]);
  let newAnchor = $state('');
  let newComment = $state('');

  let diffView = $derived(renderVisualRedlineHtml(originalText, revisedText));

  function addMarginComment() {
    if (!newComment.trim()) return;
    comments = [
      ...comments,
      {
        id: comments.length + 1,
        anchorText: newAnchor.trim() || `Redline Note #${comments.length + 1}`,
        comment: newComment.trim()
      }
    ];
    newAnchor = '';
    newComment = '';
  }

  function downloadNativeDocx() {
    exportTrackChangesDocx({
      title: title || 'Contract Redline',
      originalText: originalText || revisedText,
      revisedText,
      comments,
      projectName
    });
  }
</script>

<div class="redline-panel">
  <div class="rl-head">
    <div>
      <strong>✏️ Contract Redline Diff &amp; Native Word Track Changes (`.docx`)</strong>
      <div class="rl-stats">
        <span class="badge tier-5">+{diffView.insertions} insertions</span>
        <span class="badge tier-1">-{diffView.deletions} deletions</span>
        <span class="badge">{diffView.unchanged} unchanged words</span>
      </div>
    </div>
    <button type="button" class="btn btn-sm btn-primary" onclick={downloadNativeDocx}>
      ⬇ Export Native .docx (Track Changes)
    </button>
  </div>

  <div class="rl-editors">
    <div>
      <label class="field-label" for="rl-orig">Original Counterparty Text (Paste Baseline)</label>
      <textarea
        id="rl-orig"
        rows="8"
        class="field-textarea"
        placeholder="Paste the counterparty's original contract or clause here to compare word-for-word against your revised draft..."
        bind:value={originalText}
      ></textarea>
    </div>
    <div>
      <label class="field-label" for="rl-rev">Proposed Revised Draft (Synced with Studio)</label>
      <textarea
        id="rl-rev"
        rows="8"
        class="field-textarea"
        value={revisedText}
        oninput={(e) => onUpdateRevised((e.target as HTMLTextAreaElement).value)}
      ></textarea>
    </div>
  </div>

  <div class="rl-preview-box">
    <div class="field-label">Live Visual Redline Preview (Green = Added · Red Strikethrough = Deleted)</div>
    <div class="rl-rendered">{@html diffView.html}</div>
  </div>

  <div class="rl-comments">
    <div class="field-label">Margin Rationale Comments (Embedded in Exported `.docx`)</div>
    <div class="comment-form">
      <input class="field-input" placeholder="Clause / Anchor (e.g. Section 8 Liability Cap)" bind:value={newAnchor} />
      <input class="field-input" placeholder="Negotiation rationale for counterparty counsel..." bind:value={newComment} />
      <button type="button" class="btn btn-sm" onclick={addMarginComment}>+ Add Comment</button>
    </div>
    {#if comments.length > 0}
      <div class="comment-list">
        {#each comments as c (c.id)}
          <div class="comment-row">
            <div><strong>[{c.anchorText}]</strong> {c.comment}</div>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              onclick={() => (comments = comments.filter((x) => x.id !== c.id))}
            >
              ✕
            </button>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .redline-panel {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border: 1.5px solid var(--brand-border);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
  }

  .rl-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .rl-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }

  .rl-editors {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .rl-preview-box {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 10px 12px;
  }

  .rl-rendered {
    font-family: Georgia, serif;
    font-size: 0.88rem;
    line-height: 1.55;
    max-height: 280px;
    overflow-y: auto;
    margin-top: 6px;
  }

  .rl-rendered :global(ins.redline-ins) {
    background: rgba(22, 163, 74, 0.16);
    color: var(--tier5-text);
    text-decoration: underline;
    padding: 0 2px;
    border-radius: 2px;
  }

  .rl-rendered :global(del.redline-del) {
    background: rgba(220, 38, 38, 0.14);
    color: var(--tier1-text);
    text-decoration: line-through;
    padding: 0 2px;
    border-radius: 2px;
  }

  .comment-form {
    display: grid;
    grid-template-columns: 1fr 1.6fr auto;
    gap: 6px;
    margin-top: 4px;
  }

  .comment-list {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 6px;
  }

  .comment-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 6px 8px;
  }

  @media (max-width: 780px) {
    .rl-editors,
    .comment-form {
      grid-template-columns: 1fr;
    }
  }
</style>
