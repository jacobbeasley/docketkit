<script lang="ts">
  import { onMount } from 'svelte';
  import { PROVIDER_META, testProviderConnection } from '../lib/ai/providers';
  import { checkBrowserAiAvailability } from '../lib/ai/providers/browserAi';
  import { fetchOpenRouterToolModels } from '../lib/ai/providers/openrouter';
  import { fetchSelfHostedModels } from '../lib/ai/providers/selfhosted';
  import { clearWebLLMCache } from '../lib/ai/providers/webllm';
  import { getCompatibleWebLLMModels } from '../lib/ai/providers/webllmHardware';
  import { MCP_SERVER_PRESETS } from '../lib/mcp/presets';
  import type { SettingsModalTab } from '../lib/stores/appState.svelte';
  import { mcpStore } from '../lib/stores/mcp.svelte';
  import { settingsStore } from '../lib/stores/settings.svelte';
  import type { ProviderId, ProviderPreset } from '../lib/types/ai';
  import type { McpAuthType, McpTransport } from '../lib/types/mcp';

  interface Props {
    initialTab?: SettingsModalTab;
    onClose: () => void;
  }

  let { initialTab = 'providers', onClose }: Props = $props();

  let topTab = $state<SettingsModalTab>('providers');

  // Sync topTab if opened directly into MCP tab
  $effect(() => {
    topTab = initialTab;
  });

  let visibleProviders = $derived<ProviderId[]>(
    settingsStore.showWebLLM
      ? ['selfhosted', 'browser', 'webllm', 'gemini', 'openrouter', 'anthropic', 'openai']
      : ['selfhosted', 'browser', 'gemini', 'openrouter', 'anthropic', 'openai']
  );

  let selectedProvider = $state<ProviderId>(settingsStore.data.activeProvider);
  let testResult = $state<{ ok: boolean; message: string } | null>(null);
  let testing = $state(false);

  let orCatalog = $state<ProviderPreset[]>([]);
  let orCatalogLoading = $state(false);
  let orCatalogError = $state('');
  let orSearch = $state('');

  let selfModels = $state<ProviderPreset[]>([]);
  let selfModelsLoading = $state(false);
  let selfModelsError = $state('');
  let selfModelsAutoTriggered = $state(false);
  let cacheMsg = $state('');
  let bridgeCopied = $state(false);

  let dialogEl: HTMLDivElement | undefined = $state();

  $effect(() => {
    if (selectedProvider === 'selfhosted' && topTab === 'providers') {
      if (!selfModelsAutoTriggered) {
        selfModelsAutoTriggered = true;
        void loadSelfHostedModels();
      }
    } else {
      selfModelsAutoTriggered = false;
    }
  });

  let activeMeta = $derived(PROVIDER_META[selectedProvider]);
  let compatibleWebLLMModels = $derived(getCompatibleWebLLMModels(settingsStore.webgpu));
  let filteredOrCatalog = $derived(
    orSearch.trim()
      ? orCatalog
          .filter(
            (m) =>
              m.id.toLowerCase().includes(orSearch.toLowerCase()) ||
              m.label.toLowerCase().includes(orSearch.toLowerCase())
          )
          .slice(0, 25)
      : orCatalog.slice(0, 25)
  );

  function selectProviderTab(id: ProviderId) {
    selectedProvider = id;
    settingsStore.setProvider(id);
    testResult = null;
  }

  async function handleTestProvider() {
    testing = true;
    testResult = null;
    try {
      const p = selectedProvider;
      const key = p === 'browser' || p === 'webllm' ? undefined : settingsStore.data.keys[p];
      const baseUrl =
        p === 'selfhosted'
          ? settingsStore.data.selfhostedBaseUrl
          : p === 'openai'
            ? settingsStore.data.openaiBaseUrl
            : undefined;
      testResult = await testProviderConnection({
        provider: p,
        model: settingsStore.data.models[p],
        apiKey: key,
        baseUrl
      });
    } finally {
      testing = false;
    }
  }

  async function loadSelfHostedModels() {
    selfModelsLoading = true;
    selfModelsError = '';
    try {
      const res = await fetchSelfHostedModels(
        settingsStore.data.selfhostedBaseUrl,
        settingsStore.data.keys.selfhosted
      );
      selfModels = res.models;
    } catch (err) {
      selfModels = [];
      selfModelsError = err instanceof Error ? err.message : 'Unable to discover models.';
    } finally {
      selfModelsLoading = false;
    }
  }

  async function loadOpenRouterModels() {
    orCatalogLoading = true;
    orCatalogError = '';
    try {
      orCatalog = await fetchOpenRouterToolModels();
    } catch (err) {
      orCatalogError = err instanceof Error ? err.message : 'Failed to load catalog';
    } finally {
      orCatalogLoading = false;
    }
  }

  async function copyBridgeCommand() {
    try {
      await navigator.clipboard.writeText('npm run mcp:bridge');
      bridgeCopied = true;
      setTimeout(() => (bridgeCopied = false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') onClose();
  }

  onMount(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogEl?.focus();
    return () => prev?.focus?.();
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="modal-backdrop"
  role="presentation"
  onclick={(e) => {
    if (e.target === e.currentTarget) onClose();
  }}
>
  <div
    bind:this={dialogEl}
    class="modal-panel settings-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="settings-title"
    tabindex="-1"
  >
    <div class="settings-head">
      <div>
        <h2 id="settings-title">DocketKit Settings</h2>
        <p class="subtitle">Direct browser connections · Zero proxy · Keys stay on your device.</p>
      </div>
      <button
        type="button"
        class="btn btn-ghost btn-close"
        onclick={onClose}
        aria-label="Close settings"
        title="Close"
      >
        ✕
      </button>
    </div>

    <!-- Top-Level Mode Switcher: AI Providers vs. Optional MCP & Search -->
    <div class="top-tabs" role="tablist" aria-label="Settings sections">
      <button
        type="button"
        role="tab"
        aria-selected={topTab === 'providers'}
        class={['top-tab', topTab === 'providers' && 'active']}
        onclick={() => (topTab = 'providers')}
      >
        🤖 AI Providers
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={topTab === 'mcp'}
        class={['top-tab', topTab === 'mcp' && 'active']}
        onclick={() => (topTab = 'mcp')}
      >
        🔌 MCP &amp; Search ({mcpStore.activeToolDefinitions.length} active tools)
      </button>
    </div>

    {#if topTab === 'providers'}
      <div class="provider-tabs" role="tablist" aria-label="AI Providers">
        {#each visibleProviders as pid}
          <button
            type="button"
            role="tab"
            aria-selected={selectedProvider === pid}
            class={['prov-tab', selectedProvider === pid && 'active']}
            onclick={() => selectProviderTab(pid)}
          >
            <span>{PROVIDER_META[pid].shortLabel}</span>
            {#if PROVIDER_META[pid].isOnDevice || pid === 'selfhosted'}
              <span class="local-tag">Local</span>
            {/if}
          </button>
        {/each}
      </div>

      <div class="provider-body">
        <div class="prov-header-row">
          <h3>{activeMeta.label}</h3>
          {#if activeMeta.keyUrl}
            <a href={activeMeta.keyUrl} target="_blank" rel="noopener noreferrer" class="btn btn-sm">
              {activeMeta.keyUrlLabel || 'Get Key'} ↗
            </a>
          {/if}
        </div>
        <p class="prov-desc">{activeMeta.description}</p>

        {#if selectedProvider === 'selfhosted'}
          <div class="field-group">
            <label class="field-label" for="self-url">Server Base URL (Ollama / LM Studio / vLLM)</label>
            <input
              id="self-url"
              type="url"
              class="field-input"
              value={settingsStore.data.selfhostedBaseUrl}
              oninput={(e) => settingsStore.setSelfhostedBaseUrl((e.target as HTMLInputElement).value)}
            />
            <div class="preset-chips">
              <button type="button" class="btn btn-sm" onclick={() => { settingsStore.setSelfhostedBaseUrl('http://localhost:11434/v1'); void loadSelfHostedModels(); }}>
                Ollama (:11434)
              </button>
              <button type="button" class="btn btn-sm" onclick={() => { settingsStore.setSelfhostedBaseUrl('http://localhost:1234/v1'); void loadSelfHostedModels(); }}>
                LM Studio (:1234)
              </button>
              <button type="button" class="btn btn-sm" onclick={() => void loadSelfHostedModels()} disabled={selfModelsLoading}>
                {selfModelsLoading ? 'Scanning…' : 'Refresh Local Models'}
              </button>
            </div>
            {#if selfModelsError}
              <p class="inline-warn">{selfModelsError}</p>
            {:else if selfModels.length > 0}
              <div class="discovered-pills">
                {#each selfModels.slice(0, 12) as m}
                  <button
                    type="button"
                    class={['btn btn-sm', settingsStore.data.models.selfhosted === m.id && 'btn-primary']}
                    onclick={() => settingsStore.setModel('selfhosted', m.id)}
                  >
                    {m.id}
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}

        {#if selectedProvider === 'openai'}
          <div class="field-group">
            <label class="field-label" for="openai-url">OpenAI-Compatible Base URL</label>
            <input
              id="openai-url"
              type="url"
              class="field-input"
              value={settingsStore.data.openaiBaseUrl}
              oninput={(e) => settingsStore.setOpenaiBaseUrl((e.target as HTMLInputElement).value)}
            />
          </div>
        {/if}

        {#if selectedProvider === 'browser'}
          <div class="info-box">
            <strong>Chrome Built-in AI Status:</strong> {settingsStore.browserAiStatus.availability} — {settingsStore.browserAiStatus.detail}
            <button type="button" class="btn btn-sm" onclick={async () => settingsStore.setBrowserAiStatus(await checkBrowserAiAvailability())}>
              Re-check
            </button>
          </div>
        {:else if selectedProvider === 'webllm'}
          <div class="info-box">
            <strong>WebGPU GPU:</strong> {settingsStore.webgpu.adapterDescription || 'Desktop WebGPU Ready'}
            <button type="button" class="btn btn-sm" onclick={async () => { const c = await clearWebLLMCache(); cacheMsg = `Cleared ${c} cached model store(s).`; }}>
              Clear Cached Weights
            </button>
            {#if cacheMsg}<div class="inline-ok">{cacheMsg}</div>{/if}
          </div>
        {:else}
          <div class="field-group">
            <label class="field-label" for="api-key-input">
              API Key {selectedProvider === 'selfhosted' ? '(Optional)' : '(Required)'}
            </label>
            <input
              id="api-key-input"
              type="password"
              autocomplete="off"
              class="field-input"
              placeholder={activeMeta.keyPlaceholder || 'Enter API key...'}
              value={settingsStore.data.keys[selectedProvider]}
              oninput={(e) => settingsStore.setApiKey(selectedProvider as 'gemini' | 'openrouter' | 'anthropic' | 'openai' | 'selfhosted', (e.target as HTMLInputElement).value)}
            />
          </div>
        {/if}

        {#if selectedProvider !== 'browser'}
          <div class="field-group">
            <label class="field-label" for="model-select">Model Preset</label>
            <select
              id="model-select"
              class="field-select"
              value={settingsStore.data.models[selectedProvider]}
              onchange={(e) => settingsStore.setModel(selectedProvider, (e.target as HTMLSelectElement).value)}
            >
              {#each selectedProvider === 'webllm' ? compatibleWebLLMModels : activeMeta.presets as p}
                <option value={p.id}>{p.label}</option>
              {/each}
              {#if !(selectedProvider === 'webllm' ? compatibleWebLLMModels : activeMeta.presets).some((p) => p.id === settingsStore.data.models[selectedProvider])}
                <option value={settingsStore.data.models[selectedProvider]}>
                  Custom: {settingsStore.data.models[selectedProvider]}
                </option>
              {/if}
            </select>
            <label class="field-label mt-6" for="model-custom-input">
              {selectedProvider === 'openrouter'
                ? 'Model ID (type any OpenRouter model name)'
                : 'Or Custom Model ID'}
            </label>
            <input
              id="model-custom-input"
              type="text"
              class="field-input"
              placeholder={selectedProvider === 'openrouter'
                ? 'e.g., openrouter/free, meta-llama/llama-3.3-70b-instruct:free, anthropic/claude-sonnet-4.6'
                : 'Type any exact model ID...'}
              value={settingsStore.data.models[selectedProvider]}
              oninput={(e) => settingsStore.setModel(selectedProvider, (e.target as HTMLInputElement).value)}
            />
          </div>
        {/if}

        {#if selectedProvider === 'openrouter'}
          <div class="field-group">
            <div class="row-between">
              <span class="field-label">Search OpenRouter Tool-Calling Models</span>
              <button type="button" class="btn btn-sm" onclick={loadOpenRouterModels} disabled={orCatalogLoading}>
                {orCatalogLoading ? 'Loading…' : 'Fetch Catalog'}
              </button>
            </div>
            {#if orCatalogError}<p class="inline-warn">{orCatalogError}</p>{/if}
            {#if orCatalog.length > 0}
              <input class="field-input" placeholder="Filter models..." bind:value={orSearch} />
              <div class="discovered-pills mt-6">
                {#each filteredOrCatalog as m}
                  <button type="button" class="btn btn-sm" onclick={() => settingsStore.setModel('openrouter', m.id)}>
                    {m.id}
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}

        <div class="grid-two">
          <div class="field-group">
            <label class="field-label" for="depth-sel">Reasoning Depth</label>
            <select
              id="depth-sel"
              class="field-select"
              value={settingsStore.data.reasoningDepth}
              onchange={(e) => settingsStore.setReasoningDepth((e.target as HTMLSelectElement).value as 'auto' | 'low' | 'medium' | 'high')}
            >
              <option value="auto">Auto (Fast tool dispatch + Deep synthesis)</option>
              <option value="low">Low (Fastest)</option>
              <option value="medium">Medium</option>
              <option value="high">High (Deep legal reasoning)</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="key-mode-sel">API &amp; MCP Key Persistence</label>
            <select
              id="key-mode-sel"
              class="field-select"
              value={settingsStore.data.keyStorageMode}
              onchange={(e) => {
                settingsStore.setKeyStorageMode((e.target as HTMLSelectElement).value as 'local' | 'session');
                mcpStore.persist();
              }}
            >
              <option value="local">Remember in browser (localStorage)</option>
              <option value="session">This tab only (sessionStorage)</option>
            </select>
          </div>
        </div>

        <div class="action-bar">
          <button type="button" class="btn btn-primary" onclick={handleTestProvider} disabled={testing}>
            {testing ? 'Testing connection…' : 'Test Provider Connection'}
          </button>
          <button type="button" class="btn btn-danger btn-sm" onclick={() => settingsStore.clearAllKeys()}>
            Clear Saved API Keys
          </button>
        </div>

        {#if testResult}
          <div class={['test-banner', testResult.ok ? 'ok' : 'err']}>
            {testResult.ok ? '✓' : '✕'} {testResult.message}
          </div>
        {/if}
      </div>
    {:else}
      <!-- ================= OPTIONAL MCP & SEARCH CONFIG TAB ================= -->
      <div class="mcp-body">
        <div class="privacy-notice">
          <strong>External Search &amp; Privilege Notice:</strong> Enabled MCP tools are exposed natively
          to your AI model as tool calls (<code>mcp__&lt;server&gt;__&lt;tool&gt;</code>). Keep
          <strong>Ask Before Call</strong> enabled to approve every query before it leaves your browser.
          Never include real client names or SSNs in external search queries.
        </div>

        <div class="bridge-card" style="flex-direction: column; align-items: stretch; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <strong>🏛️ CourtListener Free API Token (Optional)</strong>
            <span class={['badge', settingsStore.hasCourtListenerToken ? 'tier-5' : '']}>
              {settingsStore.hasCourtListenerToken ? '✓ Configured' : 'Disabled until configured'}
            </span>
            <a
              href="https://www.courtlistener.com/profile/tokens/"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-sm"
              style="margin-left: auto;"
            >
              Get Free Token ↗
            </a>
          </div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">
            Enables live Case Law search, Federal RECAP docket lookup, and live citation verification against CourtListener REST API v4. Stored locally in your browser only.
          </div>
          <input
            id="courtlistener-token"
            type="password"
            class="field-input"
            autocomplete="off"
            placeholder="Paste free CourtListener API token (leave blank to keep live CourtListener features disabled)"
            value={settingsStore.courtListenerToken}
            oninput={(e) => settingsStore.setCourtListenerToken((e.target as HTMLInputElement).value)}
          />
        </div>

        <div class="bridge-card">
          <div>
            <strong>Built-In Keyless DuckDuckGo State &amp; Web Search Bridge:</strong>
            Run <code>npm run mcp:bridge</code> locally to host <code>http://127.0.0.1:8787/mcp/duckduckgo</code>
            (zero API keys, exposes state-scoped <code>.gov</code> statutory search + optional stdio/CORS bridge).
          </div>
          <button type="button" class="btn btn-sm" onclick={copyBridgeCommand}>
            {bridgeCopied ? '✓ Copied' : 'Copy Command'}
          </button>
        </div>

        <div class="preset-section">
          <span class="field-label">Add Search / Legal MCP Server from Preset:</span>
          <div class="preset-chips">
            {#each MCP_SERVER_PRESETS as preset}
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => mcpStore.addFromPreset(preset)}
                title={preset.description}
              >
                + {preset.name}
              </button>
            {/each}
          </div>
        </div>

        <div class="mcp-servers-list">
          {#each mcpStore.servers as srv (srv.id)}
            <div class={['mcp-server-card', srv.enabled && 'enabled']}>
              <div class="srv-top">
                <label class="toggle-label">
                  <input
                    type="checkbox"
                    checked={srv.enabled}
                    onchange={(e) => {
                      const on = (e.target as HTMLInputElement).checked;
                      mcpStore.updateServer(srv.id, { enabled: on });
                      if (on) void mcpStore.discoverServer(srv.id);
                    }}
                  />
                  <strong>{srv.name}</strong>
                </label>
                <div class="srv-badges">
                  <span
                    class={[
                      'badge',
                      mcpStore.statuses[srv.id]?.state === 'connected' && 'tier-5',
                      mcpStore.statuses[srv.id]?.state === 'error' && 'tier-1',
                      mcpStore.statuses[srv.id]?.state === 'connecting' && 'tier-3'
                    ]}
                  >
                    {#if mcpStore.statuses[srv.id]?.state === 'connected'}
                      ✓ Connected · {mcpStore.statuses[srv.id]?.tools.length ?? 0} tool(s)
                    {:else if mcpStore.statuses[srv.id]?.state === 'connecting'}
                      Connecting…
                    {:else if mcpStore.statuses[srv.id]?.state === 'error'}
                      ✕ Error
                    {:else}
                      Idle
                    {/if}
                  </span>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => void mcpStore.discoverServer(srv.id)}
                  >
                    Test &amp; Discover Tools
                  </button>
                  <button
                    type="button"
                    class="btn btn-ghost btn-sm"
                    aria-label="Remove MCP server"
                    onclick={() => mcpStore.removeServer(srv.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {#if srv.description}
                <p class="srv-desc">{srv.description}</p>
              {/if}

              <div class="grid-two">
                <div>
                  <label class="field-label" for="mcp-url-{srv.id}">Endpoint URL</label>
                  <input
                    id="mcp-url-{srv.id}"
                    class="field-input"
                    type="url"
                    value={srv.url}
                    oninput={(e) => mcpStore.updateServer(srv.id, { url: (e.target as HTMLInputElement).value })}
                  />
                </div>
                <div>
                  <label class="field-label" for="mcp-slug-{srv.id}">Tool Prefix Slug</label>
                  <input
                    id="mcp-slug-{srv.id}"
                    class="field-input"
                    value={srv.slug}
                    oninput={(e) => mcpStore.updateServer(srv.id, { slug: (e.target as HTMLInputElement).value })}
                  />
                </div>
              </div>

              <div class="grid-three">
                <div>
                  <label class="field-label" for="mcp-trans-{srv.id}">Transport</label>
                  <select
                    id="mcp-trans-{srv.id}"
                    class="field-select"
                    value={srv.transport}
                    onchange={(e) => mcpStore.updateServer(srv.id, { transport: (e.target as HTMLSelectElement).value as McpTransport })}
                  >
                    <option value="streamable_http">Streamable HTTP</option>
                    <option value="sse_legacy">HTTP + SSE</option>
                  </select>
                </div>
                <div>
                  <label class="field-label" for="mcp-auth-{srv.id}">Auth Type</label>
                  <select
                    id="mcp-auth-{srv.id}"
                    class="field-select"
                    value={srv.authType}
                    onchange={(e) => mcpStore.updateServer(srv.id, { authType: (e.target as HTMLSelectElement).value as McpAuthType })}
                  >
                    <option value="none">None (Keyless)</option>
                    <option value="bearer">Bearer Token</option>
                    <option value="header">Custom Header</option>
                    <option value="query_param">Query Parameter</option>
                  </select>
                </div>
                <div>
                  <label class="field-label" for="mcp-appr-{srv.id}">Query Approval</label>
                  <select
                    id="mcp-appr-{srv.id}"
                    class="field-select"
                    value={srv.approvalMode}
                    onchange={(e) => mcpStore.updateServer(srv.id, { approvalMode: (e.target as HTMLSelectElement).value as 'ask_before_call' | 'auto' })}
                  >
                    <option value="ask_before_call">Ask Before Call (Safer)</option>
                    <option value="auto">Auto-Run Search Calls</option>
                  </select>
                </div>
              </div>

              {#if srv.authType !== 'none'}
                <div class="grid-two mt-6">
                  <div>
                    <label class="field-label" for="mcp-sec-{srv.id}">API Key / Token</label>
                    <input
                      id="mcp-sec-{srv.id}"
                      type="password"
                      autocomplete="off"
                      class="field-input"
                      placeholder="Stored according to Key Persistence setting"
                      value={mcpStore.secrets[srv.id] || ''}
                      oninput={(e) => mcpStore.setSecret(srv.id, (e.target as HTMLInputElement).value)}
                    />
                  </div>
                  {#if srv.authType === 'header'}
                    <div>
                      <label class="field-label" for="mcp-hn-{srv.id}">Header Name</label>
                      <input
                        id="mcp-hn-{srv.id}"
                        class="field-input"
                        value={srv.authHeaderName || 'X-Api-Key'}
                        oninput={(e) => mcpStore.updateServer(srv.id, { authHeaderName: (e.target as HTMLInputElement).value })}
                      />
                    </div>
                  {:else if srv.authType === 'query_param'}
                    <div>
                      <label class="field-label" for="mcp-qp-{srv.id}">Query Param Name</label>
                      <input
                        id="mcp-qp-{srv.id}"
                        class="field-input"
                        value={srv.authParamName || 'apiKey'}
                        oninput={(e) => mcpStore.updateServer(srv.id, { authParamName: (e.target as HTMLInputElement).value })}
                      />
                    </div>
                  {/if}
                </div>
              {/if}

              {#if mcpStore.statuses[srv.id]?.error}
                <div class="test-banner err mt-6">
                  <strong>Connection Failed:</strong> {mcpStore.statuses[srv.id]?.error}
                </div>
              {/if}

              {#if mcpStore.statuses[srv.id]?.tools?.length}
                <div class="discovered-tools">
                  <div class="field-label">Exposed Tool Calls ({mcpStore.statuses[srv.id]?.tools.length ?? 0}):</div>
                  {#each mcpStore.statuses[srv.id]?.tools ?? [] as tool}
                    <label class="tool-toggle-row">
                      <input
                        type="checkbox"
                        checked={!srv.disabledTools.includes(tool.originalName)}
                        onchange={() => mcpStore.toggleToolEnabled(srv.id, tool.originalName)}
                      />
                      <div>
                        <code>{tool.namespacedName}</code>
                        <div class="tool-desc">{tool.description}</div>
                      </div>
                    </label>
                  {/each}
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .settings-modal {
    max-width: 780px;
  }

  .settings-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
  }

  h2 {
    margin: 0;
    font-size: 1.22rem;
  }

  .subtitle {
    margin: 2px 0 0;
    font-size: 0.84rem;
    color: var(--text-muted);
  }

  .top-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--border-subtle);
    padding-bottom: 10px;
  }

  .top-tab {
    flex: 1;
    min-height: 40px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-weight: 700;
    font-size: 0.88rem;
    cursor: pointer;
    color: var(--text-secondary);
  }

  .top-tab.active {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--brand-text);
  }

  .provider-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 14px;
  }

  .prov-tab {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
  }

  .prov-tab.active {
    background: var(--brand-soft);
    border-color: var(--brand);
    color: var(--brand);
  }

  .local-tag {
    font-size: 0.66rem;
    padding: 1px 5px;
    border-radius: var(--radius-pill);
    background: var(--tier5-bg);
    color: var(--tier5-text);
  }

  .prov-header-row,
  .row-between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  h3 {
    margin: 0;
    font-size: 1.02rem;
  }

  .prov-desc,
  .srv-desc {
    margin: 4px 0 12px;
    font-size: 0.84rem;
    color: var(--text-secondary);
  }

  .field-group {
    margin-bottom: 12px;
  }

  .mt-6 {
    margin-top: 6px;
  }

  .preset-chips,
  .discovered-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }

  .grid-two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .grid-three {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-top: 8px;
  }

  .info-box,
  .privacy-notice {
    display: block;
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--tier3-border);
    background: var(--tier3-bg);
    color: var(--tier3-text);
    font-size: 0.83rem;
    line-height: 1.5;
    margin-bottom: 12px;
  }

  .bridge-card {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.83rem;
    line-height: 1.48;
    margin-bottom: 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .bridge-card > div {
    flex: 1 1 300px;
  }

  .action-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
  }

  .test-banner {
    margin-top: 10px;
    padding: 9px 12px;
    border-radius: var(--radius-md);
    font-size: 0.83rem;
    border: 1px solid var(--border-subtle);
  }

  .test-banner.ok {
    background: var(--tier5-bg);
    border-color: var(--tier5-border);
    color: var(--tier5-text);
  }

  .test-banner.err {
    background: var(--tier1-bg);
    border-color: var(--tier1-border);
    color: var(--tier1-text);
  }

  .inline-warn {
    color: var(--tier2-text);
    font-size: 0.8rem;
    margin: 5px 0 0;
  }

  .inline-ok {
    color: var(--tier5-text);
    font-size: 0.8rem;
  }

  .mcp-servers-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 12px;
  }

  .mcp-server-card {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 12px;
    background: var(--bg-surface);
  }

  .mcp-server-card.enabled {
    border-color: var(--brand-border);
  }

  .srv-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .toggle-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 0.92rem;
  }

  .toggle-label input {
    width: 18px;
    height: 18px;
    accent-color: var(--brand);
  }

  .srv-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .discovered-tools {
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px dashed var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .tool-toggle-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    font-size: 0.8rem;
    cursor: pointer;
  }

  .tool-desc {
    color: var(--text-muted);
    font-size: 0.76rem;
    margin-top: 2px;
  }

  @media (max-width: 640px) {
    .grid-two,
    .grid-three {
      grid-template-columns: 1fr;
    }
  }
</style>
