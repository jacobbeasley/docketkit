<script lang="ts">
  import { onMount } from 'svelte';
  import { loadStateLawDataset } from '../../lib/kb/stateLaw';
  import {
    searchAllLocalLegalSources,
    searchCourtListenerOpinions,
    searchCourtListenerRecapDockets,
    type LiveCaseOpinionHit,
    type RecapDocketHit,
    type UnifiedLegalSearchResult,
    type UnifiedSearchHit,
    type UnifiedSourceKind
  } from '../../lib/kb/unifiedSearch';
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import type { ProjectDocument, StateLawProfile } from '../../lib/types/legal';

  type SearchScope = 'all' | 'library' | 'chats' | 'vault';

  const LIBRARY_KINDS: UnifiedSourceKind[] = [
    'playbook',
    'state_law',
    'federal_rule',
    'template',
    'clause',
    'glossary',
    'skill'
  ];

  let query = $state('');
  let searchScope = $state<SearchScope>('all');
  let selectedState = $state('');
  let activeFilter = $state<'all' | UnifiedSourceKind>('all');
  let states = $state<StateLawProfile[]>([]);
  let vaultDocs = $state<ProjectDocument[]>([]);

  let activeProject = $derived(projectsStore.activeProject);
  let projectSessions = $derived(
    sessionsStore.sessions.filter(
      (s) => !activeProject || s.projectId === activeProject.id || !s.projectId
    )
  );

  let localResult = $state<UnifiedLegalSearchResult | null>(null);
  let searchingLocal = $state(false);

  // Optional live CourtListener Case Law & RECAP Dockets
  let liveOpinions = $state<LiveCaseOpinionHit[]>([]);
  let liveDockets = $state<RecapDocketHit[]>([]);
  let loadingLive = $state(false);
  let liveError = $state('');
  let liveRanForQuery = $state('');

  let pinnedIds = $state<string[]>([]);
  let searchInputEl = $state<HTMLInputElement | null>(null);

  const SUGGESTED_QUERIES = [
    'summary judgment FRCP 56(d)',
    'non-compete state:CA',
    'double hearsay FRE 805',
    'diversity jurisdiction 1332',
    'residential lease security deposit',
    'prenuptial community property'
  ];

  onMount(async () => {
    const [stDs, docs] = await Promise.all([
      loadStateLawDataset().catch(() => null),
      projectsStore.activeProject
        ? projectsStore.getProjectDocuments(projectsStore.activeProject.id).catch(() => [])
        : Promise.resolve([])
    ]);
    if (stDs) states = stDs.states;
    vaultDocs = docs;
    searchInputEl?.focus();
  });

  async function runLocalOmnisearch(qOverride?: string) {
    const q = (qOverride ?? query).trim();
    if (qOverride !== undefined) query = qOverride;
    if (!q) {
      localResult = null;
      return;
    }
    searchingLocal = true;
    try {
      const kinds: UnifiedSourceKind[] | undefined =
        searchScope === 'library'
          ? LIBRARY_KINDS
          : searchScope === 'chats'
            ? ['chat_message']
            : searchScope === 'vault'
              ? ['vault_doc']
              : undefined;
      localResult = await searchAllLocalLegalSources({
        query: q,
        stateCode: selectedState || undefined,
        kinds,
        vaultDocuments: vaultDocs,
        chatSessions: projectSessions,
        limitPerKind: 6
      });
      activeFilter = 'all';
    } finally {
      searchingLocal = false;
    }
  }

  async function runLiveCourtListenerSearch() {
    const q = query.trim();
    if (!q || !settingsStore.hasCourtListenerToken) return;
    loadingLive = true;
    liveError = '';
    try {
      const token = settingsStore.courtListenerToken;
      const [opinions, recap] = await Promise.all([
        searchCourtListenerOpinions({ query: q, limit: 6, apiToken: token }),
        searchCourtListenerRecapDockets({ query: q, limit: 5, apiToken: token })
      ]);
      liveOpinions = opinions;
      liveDockets = recap.hits;
      liveRanForQuery = q;
    } catch (err) {
      liveError = err instanceof Error ? err.message : 'Live CourtListener lookup failed.';
    } finally {
      loadingLive = false;
    }
  }

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  function handleQueryInput() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      void runLocalOmnisearch();
    }, 140);
  }

  let visibleHits = $derived.by<UnifiedSearchHit[]>(() => {
    if (!localResult) return [];
    if (activeFilter === 'all') return localResult.hits;
    return localResult.hits.filter((h) => h.kind === activeFilter);
  });

  function openHit(hit: UnifiedSearchHit) {
    const nav = hit.navTarget;
    if (hit.kind === 'playbook' && nav?.playbookId) {
      appState.openPlaybook(nav.playbookId);
    } else if (hit.kind === 'state_law' && nav?.stateCode) {
      appState.openStateLaw(nav.stateCode);
    } else if (hit.kind === 'federal_rule') {
      appState.openFederalRule(nav?.ruleId);
    } else if (hit.kind === 'template' || hit.kind === 'clause') {
      appState.openTemplateOrClause(nav?.templateId);
    } else if (hit.kind === 'glossary') {
      appState.openGlossary(nav?.glossaryId);
    } else if (hit.kind === 'skill') {
      appState.openLibrarySkills();
    } else if (hit.kind === 'vault_doc' && nav?.docId) {
      appState.openProjectVaultDoc(nav.docId, nav.pageNumber || 1);
    } else if (hit.kind === 'chat_message' && nav?.sessionId) {
      sessionsStore.selectSession(nav.sessionId);
      appState.setTab('workspace');
    }
  }

  function pinAuthorityToMatter(title: string, detail: string, key: string) {
    const proj = projectsStore.activeProject;
    if (!proj) return;
    projectsStore.addNote(proj.id, {
      category: 'research',
      note: `${title} — ${detail}`,
      pinned: true,
      source: 'user'
    });
    if (!pinnedIds.includes(key)) pinnedIds = [...pinnedIds, key];
    appState.announce(`Pinned "${title}" to ${proj.name} research notes.`);
  }

  function synthesizeWithAi() {
    const q = query.trim();
    if (!q) return;
    const topLocal = (localResult?.hits ?? [])
      .slice(0, 6)
      .map((h) => `- [${h.badgeLabel}] ${h.title} ${h.citationToken || ''}: ${h.snippet.slice(0, 140)}`)
      .join('\n');
    const topCases = liveOpinions
      .slice(0, 4)
      .map((c) => `- [Case Law] ${c.caseName}, ${c.citation} (${c.court}, ${c.dateFiled || 'n.d.'})`)
      .join('\n');

    appState.launchWorkspacePrompt(
      `Synthesize a concise, IRAC-structured legal research memo answering: "${q}"${selectedState ? ` (focus on ${selectedState} law)` : ''}.\n\nGround your analysis in these retrieved authorities:\n${topLocal}${topCases ? `\n${topCases}` : ''}`
    );
  }
</script>

<div class="hub-root">
  <div class="hub-hero">
    <div>
      <h3>🔎 Unified Legal Research &amp; Project Chat Search</h3>
      <p class="muted">
        Search the <strong>5-Tier Legal Library</strong>, your <strong>Project Chats ({projectSessions.length} threads)</strong> for <strong>{activeProject?.name || 'Active Project'}</strong>, or <strong>Discovery Vault ({vaultDocs.length} docs)</strong> in &lt;10 ms — plus optional live CourtListener Case Law &amp; RECAP Dockets.
      </p>
    </div>
  </div>

  <div class="scope-bar" role="tablist" aria-label="Search scope">
    <button
      type="button"
      role="tab"
      aria-selected={searchScope === 'all'}
      class={['scope-btn', searchScope === 'all' && 'active']}
      onclick={() => {
        searchScope = 'all';
        void runLocalOmnisearch();
      }}
    >
      🔎 All Sources
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={searchScope === 'library'}
      class={['scope-btn', searchScope === 'library' && 'active']}
      onclick={() => {
        searchScope = 'library';
        void runLocalOmnisearch();
      }}
    >
      📚 Legal Library
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={searchScope === 'chats'}
      class={['scope-btn', searchScope === 'chats' && 'active']}
      onclick={() => {
        searchScope = 'chats';
        void runLocalOmnisearch();
      }}
    >
      💬 Project Chats ({projectSessions.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={searchScope === 'vault'}
      class={['scope-btn', searchScope === 'vault' && 'active']}
      onclick={() => {
        searchScope = 'vault';
        void runLocalOmnisearch();
      }}
    >
      📂 Project Vault ({vaultDocs.length})
    </button>
  </div>

  <div class="omnibox-row">
    <input
      bind:this={searchInputEl}
      class="field-input omni-input"
      placeholder={searchScope === 'chats'
        ? `Search your chat threads in "${activeProject?.name || 'current project'}"...`
        : 'Search Legal Library, Project Chats, or Vault exhibits (e.g., "summary judgment", state:TX non-compete, FRE 805)...'}
      bind:value={query}
      oninput={handleQueryInput}
      onkeydown={(e) => e.key === 'Enter' && void runLocalOmnisearch()}
    />
    <select
      class="field-select st-sel"
      aria-label="Jurisdiction filter"
      bind:value={selectedState}
      onchange={() => void runLocalOmnisearch()}
    >
      <option value="">All U.S. / Federal</option>
      {#each states as st}
        <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
      {/each}
    </select>
    <button
      type="button"
      class="btn btn-sm btn-primary"
      disabled={!query.trim() || loadingLive || !settingsStore.hasCourtListenerToken}
      title={settingsStore.hasCourtListenerToken
        ? 'Search live CourtListener Case Law & Federal RECAP Dockets'
        : 'Configure a free CourtListener API token in Settings → MCP & Search to enable live search'}
      onclick={() => {
        void runLocalOmnisearch();
        void runLiveCourtListenerSearch();
      }}
    >
      {loadingLive ? 'Searching Live…' : '🌐 Search Live Case Law & RECAP'}
    </button>
    {#if !settingsStore.hasCourtListenerToken}
      <button
        type="button"
        class="btn btn-sm"
        onclick={() => appState.openSettings('mcp')}
        title="Add a free CourtListener token to unlock live Case Law & RECAP search"
      >
        🔑 Setup CourtListener Token
      </button>
    {/if}
  </div>

  {#if !query.trim()}
    <div class="suggest-box">
      <div class="muted">Quick research queries:</div>
      <div class="chip-row">
        {#each SUGGESTED_QUERIES as sq}
          <button type="button" class="btn btn-sm" onclick={() => void runLocalOmnisearch(sq)}>
            {sq}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if localResult}
    <div class="meta-bar">
      <div class="chip-row">
        <button type="button" class={['chip', activeFilter === 'all' && 'active']} onclick={() => (activeFilter = 'all')}>
          All Local ({localResult.totalLocalHits})
        </button>
        {#if localResult.countsByKind.chat_message}
          <button type="button" class={['chip', activeFilter === 'chat_message' && 'active']} onclick={() => (activeFilter = 'chat_message')}>
            💬 Chats ({localResult.countsByKind.chat_message})
          </button>
        {/if}
        {#if localResult.countsByKind.vault_doc}
          <button type="button" class={['chip', activeFilter === 'vault_doc' && 'active']} onclick={() => (activeFilter = 'vault_doc')}>
            📂 Vault ({localResult.countsByKind.vault_doc})
          </button>
        {/if}
        {#if localResult.countsByKind.playbook}
          <button type="button" class={['chip', activeFilter === 'playbook' && 'active']} onclick={() => (activeFilter = 'playbook')}>
            ⚖️ Playbooks ({localResult.countsByKind.playbook})
          </button>
        {/if}
        {#if localResult.countsByKind.state_law}
          <button type="button" class={['chip', activeFilter === 'state_law' && 'active']} onclick={() => (activeFilter = 'state_law')}>
            🏛️ States ({localResult.countsByKind.state_law})
          </button>
        {/if}
        {#if localResult.countsByKind.federal_rule}
          <button type="button" class={['chip', activeFilter === 'federal_rule' && 'active']} onclick={() => (activeFilter = 'federal_rule')}>
            📜 Rules ({localResult.countsByKind.federal_rule})
          </button>
        {/if}
        {#if localResult.countsByKind.template || localResult.countsByKind.clause}
          <button type="button" class={['chip', activeFilter === 'template' && 'active']} onclick={() => (activeFilter = 'template')}>
            📄 Templates ({localResult.countsByKind.template || 0})
          </button>
        {/if}
        {#if localResult.countsByKind.glossary}
          <button type="button" class={['chip', activeFilter === 'glossary' && 'active']} onclick={() => (activeFilter = 'glossary')}>
            📖 Glossary ({localResult.countsByKind.glossary})
          </button>
        {/if}
      </div>

      <div class="meta-right">
        <span class="muted">{searchingLocal ? 'Searching…' : `${localResult.durationMs} ms`}</span>
        <button type="button" class="btn btn-sm btn-primary" onclick={synthesizeWithAi}>
          💬 Synthesize Memo in AI Workspace →
        </button>
      </div>
    </div>

    <!-- Official Primary Authority Deep-Links -->
    {#if localResult.officialLinks.length > 0}
      <div class="official-strip">
        <span class="muted">Official Portals:</span>
        {#each localResult.officialLinks as lnk}
          <a class="portal-pill" href={lnk.url} target="_blank" rel="noopener noreferrer">
            {lnk.source} ↗
          </a>
        {/each}
      </div>
    {/if}

    <!-- Local KB + Vault Ranked Results -->
    <div class="results-grid">
      {#each visibleHits as hit (hit.id)}
        <div class="res-card">
          <div class="res-top">
            <span class={['badge', hit.kind === 'vault_doc' ? 'badge-gold' : hit.kind === 'chat_message' ? 'tier-5' : 'badge-brand']}>
              {hit.badgeLabel}
            </span>
            <div class="res-btns">
              <button type="button" class="btn btn-ghost btn-sm" onclick={() => openHit(hit)}>
                Open →
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onclick={() => pinAuthorityToMatter(hit.title, hit.snippet.slice(0, 140), hit.id)}
              >
                {pinnedIds.includes(hit.id) ? '✓ Pinned' : '📌 Pin'}
              </button>
            </div>
          </div>
          <h4>{hit.title}</h4>
          {#if hit.subtitle}<div class="res-sub">{hit.subtitle}</div>{/if}
          <p class="res-snip">{hit.snippet.slice(0, 260)}{hit.snippet.length > 260 ? '…' : ''}</p>
        </div>
      {/each}
      {#if visibleHits.length === 0}
        <p class="muted">No local KB or Vault matches for this filter. Click <strong>🌐 Search Live Case Law &amp; RECAP</strong> above to query CourtListener's live judicial opinion &amp; federal docket archive.</p>
      {/if}
    </div>
  {/if}

  {#if liveError}
    <div class="err-box">{liveError}</div>
  {/if}

  {#if liveRanForQuery && (liveOpinions.length > 0 || liveDockets.length > 0)}
    <div class="live-section">
      <h4>🌐 Live Primary Authority — CourtListener Case Law ({liveOpinions.length}) &amp; Federal RECAP Dockets ({liveDockets.length}) for "{liveRanForQuery}"</h4>

      {#if liveOpinions.length > 0}
        <div class="results-grid mt-8">
          {#each liveOpinions as op (op.id)}
            <div class="res-card live-card">
              <div class="res-top">
                <span class="badge tier-5">Case Law · {op.citation}</span>
                <div class="res-btns">
                  <a class="btn btn-ghost btn-sm" href={op.url} target="_blank" rel="noopener noreferrer">Opinion ↗</a>
                  <button
                    type="button"
                    class="btn btn-ghost btn-sm"
                    onclick={() => pinAuthorityToMatter(`${op.caseName}, ${op.citation}`, `${op.court} (${op.dateFiled || 'n.d.'}) — ${op.url}`, `op:${op.id}`)}
                  >
                    {pinnedIds.includes(`op:${op.id}`) ? '✓ Pinned' : '📌 Pin'}
                  </button>
                </div>
              </div>
              <h4>{op.caseName}</h4>
              <div class="res-sub">{op.court}{#if op.dateFiled} · {op.dateFiled}{/if}</div>
              <p class="res-snip">{op.snippet.slice(0, 240)}</p>
            </div>
          {/each}
        </div>
      {/if}

      {#if liveDockets.length > 0}
        <div class="results-grid mt-8">
          {#each liveDockets as dk (dk.docketId)}
            <div class="res-card live-card">
              <div class="res-top">
                <span class="badge badge-gold">RECAP Docket · {dk.docketNumber}</span>
                <a class="btn btn-ghost btn-sm" href={dk.url} target="_blank" rel="noopener noreferrer">Docket ↗</a>
              </div>
              <h4>{dk.caseName}</h4>
              <div class="res-sub">{dk.court}{#if dk.dateFiled} · Filed {dk.dateFiled}{/if}{#if dk.assignedTo} · {dk.assignedTo}{/if}</div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .hub-root { display: flex; flex-direction: column; gap: 12px; }
  h3, h4 { margin: 0 0 4px; }
  .muted { margin: 0; font-size: 0.8rem; color: var(--text-muted); }

  .omnibox-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .scope-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    border-bottom: 1px solid var(--border-subtle);
    margin-bottom: 4px;
  }

  .scope-btn {
    min-height: 34px;
    padding: 6px 12px;
    border: 1px solid transparent;
    border-bottom: 2.5px solid transparent;
    border-radius: 7px 7px 0 0;
    margin-bottom: -1px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
  }

  .scope-btn:hover {
    color: var(--text-primary);
    background: var(--bg-subtle);
  }

  .scope-btn.active {
    background: var(--bg-surface);
    color: var(--brand);
    font-weight: 700;
    border-color: var(--border-subtle);
    border-bottom: 2.5px solid var(--brand);
  }

  .omni-input { flex: 1; min-width: 240px; font-size: 0.92rem; }
  .st-sel { max-width: 200px; }

  .suggest-box {
    padding: 12px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .chip-row, .meta-right, .official-strip, .res-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .meta-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .chip {
    padding: 5px 10px;
    border-radius: 999px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }

  .chip.active {
    background: var(--brand);
    border-color: var(--brand);
    color: #fff;
  }

  .official-strip {
    padding: 8px 10px;
    border-radius: var(--radius-md);
    background: var(--brand-soft);
    border: 1px solid var(--brand-border);
    font-size: 0.78rem;
  }

  .portal-pill {
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--brand);
    font-weight: 600;
    text-decoration: none;
    font-size: 0.76rem;
  }

  .results-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .res-card {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .live-card {
    background: var(--bg-surface);
    border-color: var(--brand-border);
  }

  .res-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }

  .res-sub { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; }
  .res-snip { margin: 2px 0 0; font-size: 0.8rem; color: var(--text-secondary); line-height: 1.42; }

  .live-section {
    margin-top: 6px;
    padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
  }

  .err-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--tier1-bg);
    color: var(--tier1-text);
    border: 1px solid var(--tier1-border);
    font-size: 0.8rem;
  }

  .mt-8 { margin-top: 8px; }

  @media (max-width: 820px) {
    .results-grid { grid-template-columns: minmax(0, 1fr); }
    .st-sel { max-width: none; width: 100%; }
  }
</style>
