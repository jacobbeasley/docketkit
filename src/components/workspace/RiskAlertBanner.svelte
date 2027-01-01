<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import type { LegalRiskAlert } from '../../lib/types/legal';

  interface Props {
    alerts: LegalRiskAlert[];
  }

  let { alerts }: Props = $props();
  let urgent = $derived(alerts.filter((a) => a.category !== 'privilege_pii'));
  let advisories = $derived(alerts.filter((a) => a.category === 'privilege_pii'));
</script>

{#if urgent.length > 0}
  <div class="alert-stack" role="alert">
    {#each urgent as a}
      <div class={['risk-banner', a.tier === 1 ? 'tier-1' : 'tier-2']}>
        <div class="banner-top">
          <strong>{a.tier === 1 ? '🚨 CRITICAL LEGAL ALERT' : '⚠️ HIGH-RISK LEGAL FLAG'}: {a.title}</strong>
          <span class="badge {a.tier === 1 ? 'tier-1' : 'tier-2'}">TIER {a.tier}</span>
        </div>
        <p class="banner-reason">{a.reason}</p>
        <p class="banner-action"><strong>Immediate Action:</strong> {a.immediateAction}</p>
        {#if a.kbArticleId}
          <button
            type="button"
            class="btn btn-sm mt-4"
            onclick={() => appState.openPlaybook(a.kbArticleId!, true)}
          >
            ⚖️ Open Legal Playbook
          </button>
        {/if}
      </div>
    {/each}
  </div>
{/if}

{#if advisories.length > 0}
  <div class="advisory-bar">
    {#each advisories as adv}
      <div>
        <strong>🔒 {adv.title}:</strong> {adv.immediateAction}
      </div>
    {/each}
  </div>
{/if}

<style>
  .alert-stack {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 10px;
  }

  .risk-banner {
    border: 1.5px solid;
    border-radius: var(--radius-md);
    padding: 10px 12px;
    font-size: 0.84rem;
  }

  .banner-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 4px;
  }

  .banner-reason,
  .banner-action {
    margin: 2px 0;
  }

  .mt-4 {
    margin-top: 6px;
  }

  .advisory-bar {
    padding: 8px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--tier3-border);
    background: var(--tier3-bg);
    color: var(--tier3-text);
    font-size: 0.8rem;
    margin-bottom: 10px;
  }
</style>
