<script lang="ts">
  import type { TurnIntrospectionTrace } from '../../lib/types/ai';

  interface Props {
    trace: TurnIntrospectionTrace;
    onClose: () => void;
  }

  let { trace, onClose }: Props = $props();
</script>

<div
  class="modal-backdrop"
  role="presentation"
  onclick={(e) => {
    if (e.target === e.currentTarget) onClose();
  }}
>
  <div class="modal-panel inspector-panel" role="dialog" aria-modal="true" aria-label="Turn Inspector">
    <div class="insp-head">
      <div>
        <h3>Turn Introspection &amp; Citation Audit</h3>
        <p class="insp-sub">
          {trace.providerId} · <code>{trace.model}</code> · {trace.rounds.length} round(s) ·
          {trace.mcpToolsExposedCount} MCP tool(s) exposed · {trace.totalDurationMs}ms
        </p>
      </div>
      <button type="button" class="btn btn-ghost btn-close" onclick={onClose} aria-label="Close inspector">
        ✕
      </button>
    </div>

    {#if trace.citationAudit && trace.citationAudit.length > 0}
      <div class="insp-section">
        <h4>Bluebook / Rule Citation Audit ({trace.citationAudit.length})</h4>
        <div class="audit-list">
          {#each trace.citationAudit as c}
            <div class="audit-row">
              <span class={['badge', c.status === 'unverified' ? 'tier-2' : 'tier-5']}>
                {c.status === 'unverified' ? '⚠ Unverified' : `✓ ${c.status.replace('grounded_', '').toUpperCase()}`}
              </span>
              <strong>{c.citation}</strong>
              <span class="audit-detail">{c.detail}</span>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if trace.loadedSkills.length > 0}
      <div class="insp-section">
        <h4>Loaded Legal Skills ({trace.loadedSkills.length})</h4>
        {#each trace.loadedSkills as sk}
          <div class="skill-chip">
            <strong>{sk.title}</strong> ({sk.phase}) — {sk.purpose}
          </div>
        {/each}
      </div>
    {/if}

    {#if trace.thinkingSummary}
      <details class="insp-section" open>
        <summary>Model Reasoning Summary</summary>
        <pre class="insp-pre">{trace.thinkingSummary}</pre>
      </details>
    {/if}

    <details class="insp-section">
      <summary>System Prompt ({trace.systemPrompt.length.toLocaleString()} chars)</summary>
      <pre class="insp-pre">{trace.systemPrompt}</pre>
    </details>

    <details class="insp-section">
      <summary>Sanitized Provider Exchanges ({trace.rounds.length} round(s) · Keys Redacted)</summary>
      {#each trace.rounds as r}
        <div class="round-box">
          <strong>Round {r.round + 1}</strong> · {r.exchange.endpoint} · {r.durationMs}ms · stop={r.exchange.stopReason || 'done'}
          <pre class="insp-pre">{JSON.stringify({ headers: r.exchange.headers, toolCallIds: r.toolCallIds }, null, 2)}</pre>
        </div>
      {/each}
    </details>
  </div>
</div>

<style>
  .inspector-panel {
    max-width: 820px;
  }

  .insp-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
  }

  h3 {
    margin: 0;
    font-size: 1.1rem;
  }

  .insp-sub {
    margin: 3px 0 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .insp-section {
    margin-bottom: 12px;
    padding: 10px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    font-size: 0.82rem;
  }

  h4 {
    margin: 0 0 8px;
    font-size: 0.88rem;
  }

  summary {
    font-weight: 700;
    cursor: pointer;
  }

  .audit-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .audit-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .audit-detail {
    color: var(--text-muted);
    font-size: 0.76rem;
  }

  .insp-pre {
    margin: 8px 0 0;
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-height: 280px;
    overflow-y: auto;
  }

  .skill-chip,
  .round-box {
    margin-top: 6px;
  }
</style>
