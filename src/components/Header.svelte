<script lang="ts">
  import { PROVIDER_META } from '../lib/ai/providers';
  import { appState, type AppTab } from '../lib/stores/appState.svelte';
  import { mcpStore } from '../lib/stores/mcp.svelte';
  import { projectsStore } from '../lib/stores/projects.svelte';
  import { settingsStore } from '../lib/stores/settings.svelte';

  const tabs: Array<{ id: AppTab; label: string; shortLabel: string }> = [
    { id: 'workspace', label: 'Workspace', shortLabel: 'Workspace' },
    { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
    { id: 'library', label: 'Library', shortLabel: 'Library' }
  ];

  function handleTabKeydown(e: KeyboardEvent, idx: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(idx + 1) % tabs.length];
      appState.setTab(next.id);
      document.getElementById(`nav-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      appState.setTab(prev.id);
      document.getElementById(`nav-tab-${prev.id}`)?.focus();
    }
  }

  let providerMeta = $derived(PROVIDER_META[settingsStore.data.activeProvider]);
  let providerReady = $derived(settingsStore.isActiveProviderReady);
  let mcpToolCount = $derived(mcpStore.activeToolDefinitions.length);
  let mcpServerCount = $derived(mcpStore.connectedServerCount);

  function handleGlobalKeydown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      appState.openUnifiedResearch(appState.activeTab === 'workspace');
      return;
    }
    if (
      e.key === '?' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)
    ) {
      e.preventDefault();
      appState.openQuickStart();
    }
  }
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<header class="app-header no-print">
  <div class="header-inner">
    <div class="brand-group">
      <a
        href="#/workspace"
        class="brand-link"
        onclick={(e) => {
          e.preventDefault();
          appState.setTab('workspace');
        }}
      >
        <span class="brand-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
            <path d="M32 12v38M18 50h28" stroke="#e0b956" stroke-width="5" stroke-linecap="round" />
            <path d="M14 21h36" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" />
            <path d="M14 21l-5 14h10l-5-14zM50 21l-5 14h10l-5-14z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="brand-text">
          <span class="brand-title">DocketKit</span>
          <span class="brand-sub">Legal Research, Discovery &amp; Drafting · Not Legal Advice</span>
        </span>
      </a>
    </div>

    <nav class="primary-tabs" aria-label="Main sections">
      <div class="tabs-inner" role="tablist" aria-label="Workspace views">
        {#each tabs as tab, idx}
          <button
            id="nav-tab-{tab.id}"
            type="button"
            role="tab"
            aria-selected={appState.activeTab === tab.id}
            tabindex={appState.activeTab === tab.id ? 0 : -1}
            class={['tab-btn', appState.activeTab === tab.id && 'active']}
            onclick={() => appState.setTab(tab.id)}
            onkeydown={(e) => handleTabKeydown(e, idx)}
          >
            <span class="tab-label-desktop">{tab.label}</span>
            <span class="tab-label-mobile">{tab.shortLabel}</span>
            {#if tab.id === 'library'}
              <span class="tab-pill hide-xs">51 States</span>
            {:else if tab.id === 'projects' && projectsStore.activeTotalBadgeCount > 0}
              <span class="tab-pill">{projectsStore.activeTotalBadgeCount}</span>
            {/if}
          </button>
        {/each}
      </div>
    </nav>

    <div class="header-actions">
      <button
        type="button"
        class="status-pill"
        onclick={() => appState.openUnifiedResearch(appState.activeTab === 'workspace')}
        aria-label="Unified Legal Research Search (Ctrl+K)"
        title="Search all 5 KB Tiers, Discovery Vault & Live Case Law (Ctrl+K)"
      >
        🔎 <span class="hide-xs">Search</span>
      </button>
      <button
        type="button"
        class={['status-pill mcp-pill', mcpToolCount > 0 && 'mcp-active']}
        onclick={() => appState.openSettings('mcp')}
        aria-label="Configure Optional MCP Search Servers"
        title="Configure Optional MCP & DuckDuckGo Search"
      >
        <span class={['status-dot', mcpToolCount > 0 && 'ready']} aria-hidden="true"></span>
        <span class="pill-label">MCP</span>
        <span class="pill-sub">
          {mcpToolCount > 0 ? `${mcpServerCount} srv · ${mcpToolCount} tools` : 'Off'}
        </span>
      </button>

      <button
        type="button"
        class="status-pill provider-pill"
        onclick={() => appState.openSettings('providers')}
        aria-label="Configure AI Provider"
      >
        <span class={['status-dot', providerReady && 'ready']} aria-hidden="true"></span>
        <span class="pill-label">{providerMeta.shortLabel}</span>
        <span class="pill-sub">{settingsStore.activeModel}</span>
      </button>

      <button
        type="button"
        class="btn btn-sm icon-btn"
        onclick={() => appState.openQuickStart()}
        aria-label="Open Quick-Start Tour & Keyboard Shortcuts"
        title="Quick-Start Tour & Shortcuts (?)"
      >
        ?
      </button>

      <button
        type="button"
        class="btn btn-sm icon-btn"
        onclick={() => appState.toggleTheme()}
        aria-label={appState.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        title={appState.theme === 'light' ? 'Dark mode' : 'Light mode'}
      >
        {appState.theme === 'light' ? '🌙' : '☀️'}
      </button>
    </div>
  </div>
</header>

<style>
  .app-header {
    position: sticky;
    top: 0;
    z-index: 40;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-subtle);
  }

  .header-inner {
    width: 100%;
    padding: 0 18px;
    min-height: 54px;
    display: flex;
    flex-wrap: wrap;
    align-items: stretch;
    justify-content: space-between;
    gap: 0 18px;
  }

  .brand-group {
    display: flex;
    align-items: center;
    padding: 7px 0;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: var(--text-primary);
  }

  .brand-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: var(--brand);
    color: var(--brand-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .brand-title {
    font-size: 1.02rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .brand-sub {
    font-size: 0.7rem;
    color: var(--text-muted);
    line-height: 1.2;
  }

  .primary-tabs {
    display: flex;
    align-items: flex-end;
    overflow-x: auto;
    max-width: 100%;
    margin-bottom: -1px;
  }

  .tabs-inner {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    height: 100%;
  }

  .tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 44px;
    padding: 10px 16px 9px;
    border-radius: 8px 8px 0 0;
    border: 1px solid transparent;
    border-bottom: 2.5px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-subtle);
  }

  .tab-btn.active {
    background: var(--bg-page);
    color: var(--brand);
    font-weight: 700;
    border-color: var(--border-subtle);
    border-bottom: 2.5px solid var(--brand);
  }

  .tab-pill {
    font-size: 0.69rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--brand-soft);
    color: var(--brand);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    padding: 7px 0;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 32px;
    max-width: 190px;
    padding: 4px 9px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-page);
    color: var(--text-primary);
    font-size: 0.76rem;
    cursor: pointer;
  }

  .provider-pill {
    max-width: 142px;
    padding: 4px 8px;
  }

  .status-pill:hover {
    border-color: var(--brand);
  }

  .mcp-pill.mcp-active {
    border-color: var(--tier5-border);
    background: var(--tier5-bg);
    color: var(--tier5-text);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tier3-solid);
    flex-shrink: 0;
  }

  .status-dot.ready {
    background: var(--tier5-solid);
  }

  .pill-label {
    font-weight: 700;
    white-space: nowrap;
  }

  .pill-sub {
    font-family: var(--font-mono);
    font-size: 0.71rem;
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mcp-pill.mcp-active .pill-sub {
    color: inherit;
  }

  .icon-btn {
    min-width: 36px;
    padding: 5px 8px;
  }

  .tab-label-mobile {
    display: none;
  }

  @media (max-width: 820px) {
    .brand-sub,
    .pill-sub {
      display: none;
    }

    .primary-tabs {
      order: 3;
      width: 100%;
    }

    .tab-btn {
      flex: 1;
      justify-content: center;
      min-height: 44px;
      padding: 6px 8px;
      font-size: 0.8rem;
    }
  }

  @media (max-width: 560px) {
    .tab-label-desktop,
    .hide-xs {
      display: none;
    }

    .tab-label-mobile {
      display: inline;
    }

    .tab-btn {
      padding: 6px 6px;
      font-size: 0.82rem;
    }
  }
</style>
