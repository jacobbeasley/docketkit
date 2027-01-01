<script lang="ts">
  import type { ToolCallRecord } from '../../lib/types/ai';

  interface Props {
    toolCalls: ToolCallRecord[];
  }

  let { toolCalls }: Props = $props();
  let expanded = $state(false);
</script>

{#if toolCalls.length > 0}
  <div class="trace-box">
    <button
      type="button"
      class="trace-toggle"
      aria-expanded={expanded}
      onclick={() => (expanded = !expanded)}
    >
      <span>
        ⚙️ {toolCalls.length} tool call{toolCalls.length === 1 ? '' : 's'}
        {#if toolCalls.some((t) => t.isMcp)}
          · includes 🔌 MCP
        {/if}
      </span>
      <span class="trace-caret">{expanded ? '▾' : '▸'}</span>
    </button>

    {#if expanded}
      <div class="trace-list">
        {#each toolCalls as tc}
          <div class="tc-row">
            <div class="tc-head">
              <span class="tc-name">
                {#if tc.isMcp}<span class="badge badge-gold">🔌 MCP</span>{/if}
                <code>{tc.name}</code>
              </span>
              <span class="tc-meta">
                {#if tc.status === 'running'}
                  ⏳ Running…
                {:else if tc.status === 'done'}
                  ✓ {tc.durationMs ?? 0}ms
                {:else if tc.status === 'denied'}
                  ⊘ Declined
                {:else}
                  ✕ Error
                {/if}
              </span>
            </div>
            <pre class="tc-args">{JSON.stringify(tc.arguments, null, 2)}</pre>
            {#if tc.error}
              <div class="tc-err">{tc.error}</div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .trace-box {
    margin-bottom: 8px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    overflow: hidden;
  }

  .trace-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    border: none;
    background: transparent;
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--text-secondary);
    cursor: pointer;
  }

  .trace-list {
    border-top: 1px solid var(--border-subtle);
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .tc-row {
    font-size: 0.76rem;
  }

  .tc-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin-bottom: 3px;
  }

  .tc-name {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    overflow-wrap: anywhere;
  }

  .tc-meta {
    color: var(--text-muted);
    white-space: nowrap;
  }

  .tc-args {
    margin: 0;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.72rem;
    overflow-x: auto;
    max-height: 140px;
  }

  .tc-err {
    color: var(--tier1-text);
    margin-top: 3px;
  }
</style>
