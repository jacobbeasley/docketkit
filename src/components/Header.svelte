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
          <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
            <path d="M32 12v38M18 50h28" stroke="#e0b956" stroke-width="5" stroke-linecap="round" />
            <path d="M14 21h36" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" />
            <path d="M14 21l-5 14h10l-5-14zM50 21l-5 14h10l-5-14z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="brand-title">DocketKit</span>
      </a>
    </div>

    <div class="header-actions">
      <button
        type="button"
        class="status-pill search-pill"
        onclick={() => appState.openUnifiedResearch(appState.activeTab === 'workspace')}
        aria-label="Search Legal Library & Project Chats (Ctrl+K)"
        title="Search Legal Library, Project Chats & Vault (Ctrl+K)"
      >
        🔎
      </button>

      <button
        type="button"
        class={['status-pill mcp-pill', mcpToolCount > 0 && 'mcp-active']}
        onclick={() => appState.openSettings('mcp')}
        aria-label="Configure Optional MCP & CourtListener Search"
        title="Configure MCP & CourtListener Search"
      >
        <span class={['status-dot', mcpToolCount > 0 && 'ready']} aria-hidden="true"></span>
        <span class="pill-label">MCP</span>
        {#if mcpToolCount > 0}
          <span class="pill-sub">{mcpServerCount}·{mcpToolCount}</span>
        {/if}
      </button>

      <button
        type="button"
        class="btn btn-sm icon-btn"
        onclick={() => appState.openQuickStart()}
        aria-label="Quick-Start, Shortcuts & Legal Notice"
        title="Quick-Start, Shortcuts & Legal Notice (?)"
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

      <button
        type="button"
        class="status-pill provider-pill"
        onclick={() => appState.openSettings('providers')}
        aria-label="Configure AI Provider & Model"
        title={`${providerMeta.shortLabel} · ${settingsStore.activeModel}`}
      >
        <span class={['status-dot', providerReady && 'ready']} aria-hidden="true"></span>
        <span class="pill-sub">{settingsStore.activeModel}</span>
      </button>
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
            <span>{tab.label}</span>
            {#if tab.id === 'projects' && projectsStore.activeTotalBadgeCount > 0}
              <span class="tab-pill">{projectsStore.activeTotalBadgeCount}</span>
            {/if}
          </button>
        {/each}
      </div>
    </nav>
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
    padding: 0 12px;
    min-height: 48px;
    display: flex;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: 8px;
  }

  .brand-group {
    display: flex;
    align-items: center;
    padding: 6px 0;
    flex-shrink: 0;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    text-decoration: none;
    color: var(--text-primary);
  }

  .brand-icon {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    background: var(--brand);
    color: var(--brand-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-title {
    font-size: 0.98rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1;
    white-space: nowrap;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: nowrap;
    padding: 6px 0;
    min-width: 0;
  }

  .primary-tabs {
    margin-left: auto;
    display: flex;
    align-items: flex-end;
    overflow-x: auto;
    flex-shrink: 0;
    margin-bottom: -1px;
  }

  .tabs-inner {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 100%;
  }

  .tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 40px;
    padding: 8px 13px 7px;
    border-radius: 7px 7px 0 0;
    border: 1px solid transparent;
    border-bottom: 2.5px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.83rem;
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
    font-size: 0.68rem;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: var(--radius-pill);
    background: var(--brand-soft);
    color: var(--brand);
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 30px;
    padding: 3px 8px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-page);
    color: var(--text-primary);
    font-size: 0.75rem;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .search-pill {
    min-width: 30px;
    justify-content: center;
    padding: 3px 7px;
  }

  .provider-pill {
    max-width: 132px;
    padding: 3px 8px;
    flex-shrink: 1;
    min-width: 0;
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
    min-width: 30px;
    min-height: 30px;
    padding: 3px 7px;
  }

  @media (max-width: 780px) {
    .header-inner {
      flex-wrap: wrap;
      gap: 0 6px;
    }

    .header-actions {
      margin-left: auto;
    }

    .provider-pill {
      max-width: 96px;
    }

    .primary-tabs {
      order: 3;
      margin-left: 0;
      width: 100%;
    }

    .tabs-inner {
      width: 100%;
    }

    .tab-btn {
      flex: 1;
      justify-content: center;
      min-height: 38px;
      padding: 6px 8px;
      font-size: 0.8rem;
    }
  }
</style>
