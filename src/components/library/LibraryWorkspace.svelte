<script lang="ts">
  import { onMount } from 'svelte';
  import { getPlaybookById, LEGAL_CATEGORY_LABELS, LEGAL_PLAYBOOKS } from '../../lib/kb';
  import { loadFederalRulesDataset } from '../../lib/kb/federalRules';
  import { loadLegalGlossaryDataset } from '../../lib/kb/legalGlossary';
  import { searchLegalKB } from '../../lib/kb/search';
  import { LEGAL_SKILLS } from '../../lib/kb/skills';
  import { loadTemplatesClausesDataset } from '../../lib/kb/templatesAndClauses';
  import { appState, type LibrarySubView } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type {
    CommercialClauseEntry,
    FederalRuleEntry,
    LegalCategory,
    LegalGlossaryEntry,
    LegalTemplateEntry
  } from '../../lib/types/legal';
  import CalculatorsView from './CalculatorsView.svelte';
  import StateContractGeneratorView from './StateContractGeneratorView.svelte';
  import StateLawView from './StateLawView.svelte';
  import UnifiedResearchHub from './UnifiedResearchHub.svelte';

  let pbSearch = $state('');
  let pbCat = $state<LegalCategory | 'all'>('all');

  let rules = $state<FederalRuleEntry[]>([]);
  let ruleSearch = $state('');
  let ruleSetFilter = $state<string>('ALL');

  let templates = $state<LegalTemplateEntry[]>([]);
  let clauses = $state<CommercialClauseEntry[]>([]);
  let tplSearch = $state('');

  let glossary = $state<LegalGlossaryEntry[]>([]);
  let glossSearch = $state('');

  onMount(async () => {
    const [rDs, tDs, gDs] = await Promise.all([
      loadFederalRulesDataset().catch(() => null),
      loadTemplatesClausesDataset().catch(() => null),
      loadLegalGlossaryDataset().catch(() => null)
    ]);
    if (rDs) rules = rDs.rules;
    if (tDs) {
      templates = tDs.templates;
      clauses = tDs.clauses;
    }
    if (gDs) glossary = gDs.entries;
  });

  let filteredPlaybooks = $derived.by(() => {
    const q = pbSearch.trim();
    if (q) {
      return searchLegalKB(q, {
        category: pbCat === 'all' ? undefined : pbCat,
        limit: 40
      }).map((m) => m.playbook);
    }
    return pbCat === 'all'
      ? LEGAL_PLAYBOOKS
      : LEGAL_PLAYBOOKS.filter((p) => p.category === pbCat);
  });

  let activePlaybook = $derived(
    getPlaybookById(appState.selectedPlaybookId) ?? filteredPlaybooks[0] ?? LEGAL_PLAYBOOKS[0]
  );

  let relatedPlaybooks = $derived(
    activePlaybook.relatedIds
      .map((rid) => getPlaybookById(rid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
  );

  let filteredRules = $derived(
    rules.filter((r) => {
      if (ruleSetFilter !== 'ALL' && r.ruleSet !== ruleSetFilter) return false;
      const q = ruleSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        r.ruleNumber.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.aliases.some((a) => a.toLowerCase().includes(q))
      );
    })
  );

  let filteredTemplates = $derived(
    templates.filter((t) => {
      const q = tplSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.aliases.some((a) => a.toLowerCase().includes(q))
      );
    })
  );

  let filteredClauses = $derived(
    clauses.filter((c) => {
      const q = tplSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q))
      );
    })
  );

  let filteredGlossary = $derived(
    glossary.filter((g) => {
      const q = glossSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.aliases.some((a) => a.toLowerCase().includes(q))
      );
    })
  );

  const subViews: Array<{ id: LibrarySubView; label: string }> = [
    { id: 'research', label: '🔎 Unified Search' },
    { id: 'playbooks', label: `⚖️ Playbooks (${LEGAL_PLAYBOOKS.length})` },
    { id: 'states', label: '🏛️ 50 States + D.C.' },
    { id: 'rules', label: '📜 Federal Rules' },
    { id: 'templates', label: '📄 Templates & Clauses' },
    { id: 'glossary', label: '📖 Glossary & Citations' },
    { id: 'skills', label: `📋 Legal Skills (${LEGAL_SKILLS.length})` },
    { id: 'calculators', label: '🧮 Calculators (11)' }
  ];

  async function sendTemplateToDraftStudio(tpl: LegalTemplateEntry) {
    const saved = await projectsStore.saveArtifactDraft({
      projectId: projectsStore.activeProject.id,
      kind: tpl.category === 'litigation_brief' ? 'brief_motion' : 'contract_draft',
      title: `${tpl.title} (Draft)`,
      contentMarkdown: tpl.templateMarkdown,
      templateId: tpl.id
    });
    appState.openProjectArtifact(saved.id);
  }
</script>

<div class="lib-shell card">
  <div class="lib-top">
    <div>
      <h1>DocketKit 5-Tier Public-Domain Legal Library</h1>
      <p class="lib-sub">
        Educational legal playbooks, 51-jurisdiction state law reference, federal court rules, open templates, Indigo Book citation rules &amp; deterministic calculators.
      </p>
    </div>
    {#if appState.cameFromWorkspace}
      <button type="button" class="btn btn-sm btn-primary" onclick={() => appState.setTab('workspace')}>
        ← Back to Legal Workspace
      </button>
    {/if}
  </div>

  <div class="lib-tabs" role="tablist">
    {#each subViews as sv}
      <button
        type="button"
        role="tab"
        aria-selected={appState.librarySubView === sv.id}
        class={['lib-tab', appState.librarySubView === sv.id && 'active']}
        onclick={() => {
          appState.librarySubView = sv.id;
          appState.setTab('library');
        }}
      >
        {sv.label}
      </button>
    {/each}
  </div>

  <div class="lib-body">
    {#if appState.librarySubView === 'research'}
      <UnifiedResearchHub />
    {:else if appState.librarySubView === 'playbooks'}
      <div class="pb-grid">
        <div class="pb-sidebar">
          <input class="field-input" placeholder={`Search ${LEGAL_PLAYBOOKS.length} legal playbooks...`} bind:value={pbSearch} />
          <select class="field-select mt-6" bind:value={pbCat}>
            <option value="all">All 8 Practice Domains</option>
            {#each Object.entries(LEGAL_CATEGORY_LABELS) as [k, label]}
              <option value={k}>{label}</option>
            {/each}
          </select>
          <div class="pb-list">
            {#each filteredPlaybooks as pb (pb.id)}
              <button
                type="button"
                class={['pb-row', activePlaybook.id === pb.id && 'active']}
                onclick={() => (appState.selectedPlaybookId = pb.id)}
              >
                <strong>{pb.title}</strong>
                <span>{pb.riskRange}</span>
              </button>
            {/each}
          </div>
        </div>

        <article class="pb-detail">
          <div class="badges-row">
            <span class="badge badge-brand">{LEGAL_CATEGORY_LABELS[activePlaybook.category]}</span>
            <span class="badge badge-gold">{activePlaybook.riskRange}</span>
            <span class="badge">{activePlaybook.jurisdictionScope}</span>
          </div>
          <h2>{activePlaybook.title}</h2>
          <p class="lead">{activePlaybook.summary}</p>

          <section class="sec-box">
            <h3>Governing Elements &amp; Legal Test</h3>
            <ul>{#each activePlaybook.elementsOrTest as el}<li>{el}</li>{/each}</ul>
          </section>

          <section class="sec-box warn-box">
            <h3>⚠️ Critical Deadlines &amp; Traps</h3>
            <ul>{#each activePlaybook.criticalDeadlinesAndTraps as tr}<li>{tr}</li>{/each}</ul>
          </section>

          <div class="two-col">
            <section class="sec-box">
              <h3>Key Authorities</h3>
              <ul>{#each activePlaybook.keyAuthorities as au}<li>{au}</li>{/each}</ul>
            </section>
            <section class="sec-box">
              <h3>Affirmative Defenses &amp; Exceptions</h3>
              <ul>{#each activePlaybook.affirmativeDefenses as df}<li>{df}</li>{/each}</ul>
            </section>
          </div>

          <div class="two-col">
            <section class="sec-box">
              <h3>Discovery Checklist</h3>
              <ul>{#each activePlaybook.discoveryChecklist as dc}<li>{dc}</li>{/each}</ul>
            </section>
            <section class="sec-box">
              <h3>Drafting &amp; Argument Guidance</h3>
              <ul>{#each activePlaybook.draftingAndArgumentGuidance as dg}<li>{dg}</li>{/each}</ul>
            </section>
          </div>

          {#if relatedPlaybooks.length > 0}
            <div class="rel-row">
              <strong>Related Playbooks:</strong>
              {#each relatedPlaybooks as rel (rel.id)}
                <button type="button" class="wiki-cite-chip" onclick={() => (appState.selectedPlaybookId = rel.id)}>
                  ⚖️ {rel.title}
                </button>
              {/each}
            </div>
          {/if}
        </article>
      </div>
    {:else if appState.librarySubView === 'states'}
      <StateLawView />
    {:else if appState.librarySubView === 'rules'}
      <div class="search-row">
        <input class="field-input" placeholder="Search FRCP, FRE, FRAP, 28 U.S.C., Constitution, UCC..." bind:value={ruleSearch} />
        <select class="field-select set-sel" bind:value={ruleSetFilter}>
          <option value="ALL">All Rule Sets ({rules.length})</option>
          <option value="FRCP">FRCP (Civil Procedure)</option>
          <option value="FRE">FRE (Evidence)</option>
          <option value="FRAP">FRAP (Appellate)</option>
          <option value="USC">U.S.C. Statutes</option>
          <option value="CONSTITUTION">U.S. Constitution</option>
          <option value="UCC">UCC Article 2</option>
        </select>
      </div>
      <div class="cards-grid">
        {#each filteredRules as r (r.id)}
          <div class="ref-card">
            <div class="ref-top">
              <span class="badge badge-brand">{r.ruleNumber}</span>
              <a href={r.officialUrl} target="_blank" rel="noopener noreferrer" class="small-link">Official Text ↗</a>
            </div>
            <h3>{r.title}</h3>
            <p>{r.summary}</p>
            <ul>{#each r.keyProvisions as kp}<li>{kp}</li>{/each}</ul>
            {#if r.deadlineTriggers?.length}
              <div class="dl-tag">⏱️ {r.deadlineTriggers.join(' · ')}</div>
            {/if}
          </div>
        {/each}
      </div>
    {:else if appState.librarySubView === 'templates'}
      <StateContractGeneratorView />

      <hr class="lib-divider" />
      <input class="field-input mb-12" placeholder="Search Commercial Clause Risk & Fallback Playbooks..." bind:value={tplSearch} />
      <h3>Commercial Clause Risk &amp; Fallback Playbook ({filteredClauses.length})</h3>
      <div class="cards-grid">
        {#each filteredClauses as c (c.id)}
          <div class="ref-card">
            <span class="badge badge-brand">{c.pillar.replace(/_/g, ' ')}</span>
            <h3>{c.title}</h3>
            <p>{c.summary}</p>
            <div class="clause-block"><strong>⚠️ Red-Flag Signals:</strong> {c.riskSignals.join(' · ')}</div>
            <div class="clause-block"><strong>Balanced Fallback:</strong> <em>{c.standardBalanced}</em></div>
          </div>
        {/each}
      </div>
    {:else if appState.librarySubView === 'glossary'}
      <input class="field-input mb-12" placeholder="Search Legal Glossary & Indigo Book citation rules..." bind:value={glossSearch} />
      <div class="cards-grid">
        {#each filteredGlossary as g (g.id)}
          <div class="ref-card">
            <span class="badge">{g.category.replace('_', ' ')}</span>
            <h3>{g.term}</h3>
            <p>{g.definition}</p>
            {#if g.exampleOrFormat}
              <div class="cite-ex"><code>{g.exampleOrFormat}</code></div>
            {/if}
          </div>
        {/each}
      </div>
    {:else if appState.librarySubView === 'skills'}
      <div class="cards-grid">
        {#each LEGAL_SKILLS as sk (sk.id)}
          <div class="ref-card">
            <div class="ref-top">
              <span class="badge badge-brand">{sk.phase.toUpperCase()}</span>
              <code class="small-code">{sk.id}</code>
            </div>
            <h3>{sk.title}</h3>
            <p>{sk.summary}</p>
            <ul>{#each sk.checklist as ch}<li>{ch}</li>{/each}</ul>
          </div>
        {/each}
      </div>
    {:else}
      <CalculatorsView />
    {/if}
  </div>
</div>

<style>
  .lib-shell {
    padding: 16px;
  }

  .lib-divider {
    border: none;
    border-top: 1px solid var(--border-subtle);
    margin: 20px 0 14px;
  }

  .lib-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
  }

  h1 {
    margin: 0;
    font-size: 1.28rem;
  }

  .lib-sub {
    margin: 4px 0 0;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .lib-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    border-bottom: 1px solid var(--border-subtle);
    padding: 0;
    margin-bottom: 16px;
  }

  .lib-tab {
    min-height: 38px;
    padding: 8px 14px;
    border-radius: 8px 8px 0 0;
    border: 1px solid transparent;
    border-bottom: 2.5px solid transparent;
    margin-bottom: -1px;
    background: transparent;
    font-size: 0.83rem;
    font-weight: 600;
    color: var(--text-secondary);
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .lib-tab:hover {
    color: var(--text-primary);
    background: var(--bg-subtle);
  }

  .lib-tab.active {
    background: var(--bg-surface);
    color: var(--brand);
    font-weight: 700;
    border-color: var(--border-subtle);
    border-bottom: 2.5px solid var(--brand);
  }

  .pb-grid {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 16px;
    align-items: start;
  }

  .pb-list {
    margin-top: 8px;
    max-height: 66vh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .pb-row {
    text-align: left;
    padding: 8px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 0.82rem;
  }

  .pb-row span {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .pb-row.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .badges-row,
  .rel-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  h2 {
    margin: 4px 0 8px;
    font-size: 1.24rem;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 0.94rem;
  }

  .lead {
    margin: 0 0 12px;
    font-size: 0.92rem;
    color: var(--text-secondary);
  }

  .sec-box {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    margin-bottom: 10px;
    font-size: 0.85rem;
  }

  .warn-box {
    border-color: var(--tier2-border);
    background: var(--tier2-bg);
    color: var(--tier2-text);
  }

  .sec-box ul,
  .ref-card ul {
    margin: 0;
    padding-left: 1.15rem;
  }

  .sec-box li,
  .ref-card li {
    margin-bottom: 4px;
  }

  .two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .search-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }

  .search-row .field-input {
    flex: 1;
    min-width: 220px;
  }

  .set-sel {
    width: auto;
    min-width: 210px;
  }

  .cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(310px, 100%), 1fr));
    gap: 10px;
  }

  .ref-card {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.84rem;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .ref-card p {
    margin: 0;
    color: var(--text-secondary);
  }

  .ref-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }

  .small-link {
    font-size: 0.76rem;
    font-weight: 700;
  }

  .small-code {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .dl-tag,
  .clause-block,
  .cite-ex {
    padding: 6px 8px;
    border-radius: 6px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-size: 0.78rem;
  }

  .mt-6 { margin-top: 6px; }
  .mb-12 { margin-bottom: 12px; }

  @media (max-width: 900px) {
    .lib-tabs {
      flex-wrap: nowrap;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }

    .lib-tab {
      white-space: nowrap;
      flex-shrink: 0;
      padding: 8px 11px;
    }

    .pb-grid,
    .two-col {
      grid-template-columns: minmax(0, 1fr);
    }

    .pb-list {
      max-height: 220px;
    }

    .search-row .field-input,
    .set-sel {
      min-width: 0;
      width: 100%;
    }
  }
</style>
