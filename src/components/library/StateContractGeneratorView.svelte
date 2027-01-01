<script lang="ts">
  import { onMount } from 'svelte';
  import { assembleStateSpecificContract } from '../../lib/kb/stateContractEngine';
  import {
    formatStatePracticeAppendixMarkdown,
    loadStateContractNotesDataset
  } from '../../lib/kb/stateContractNotes';
  import { loadStateLawDataset } from '../../lib/kb/stateLaw';
  import { loadTemplatesClausesDataset } from '../../lib/kb/templatesAndClauses';
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type {
    LegalTemplateEntry,
    StateContractNotesDataset,
    StateLawProfile,
    TemplateAudience
  } from '../../lib/types/legal';
  import { downloadTextFile, exportArtifactAsWordDoc } from '../../lib/utils/exportLegal';
  import { renderLegalMarkdown } from '../../lib/utils/markdown';

  interface Props {
    initialStateCode?: string;
    compactHeader?: boolean;
    onSavedDraft?: () => Promise<void> | void;
  }

  let { initialStateCode, compactHeader = false, onSavedDraft }: Props = $props();

  let templates = $state<LegalTemplateEntry[]>([]);
  let states = $state<StateLawProfile[]>([]);
  let notesDataset = $state<StateContractNotesDataset | null>(null);
  let loading = $state(true);
  let notesExpanded = $state(typeof window !== 'undefined' ? window.innerWidth >= 860 : true);
  let notesCopied = $state(false);

  let audienceFilter = $state<'all' | TemplateAudience>('all');
  let categoryFilter = $state<string>('all');
  let searchQuery = $state('');
  let selectedStateCode = $state('CA');
  let selectedTemplateId = $state('tpl-residential-lease');
  let fieldValues = $state<Record<string, string>>({});
  let savedBanner = $state('');

  $effect(() => {
    if (initialStateCode && initialStateCode.length === 2) {
      selectedStateCode = initialStateCode.toUpperCase();
    }
  });

  onMount(async () => {
    const [tDs, sDs, nDs] = await Promise.all([
      loadTemplatesClausesDataset().catch(() => null),
      loadStateLawDataset().catch(() => null),
      loadStateContractNotesDataset().catch(() => null)
    ]);
    if (nDs) notesDataset = nDs;
    if (tDs) {
      templates = tDs.templates;
      if (appState.selectedTemplateId && tDs.templates.some((t) => t.id === appState.selectedTemplateId)) {
        selectedTemplateId = appState.selectedTemplateId;
      } else if (tDs.templates.length > 0 && !tDs.templates.some((t) => t.id === selectedTemplateId)) {
        selectedTemplateId = tDs.templates[0].id;
      }
    }
    if (sDs) {
      states = sDs.states;
      const projState = projectsStore.activeProject?.jurisdictionStateCode;
      if (!initialStateCode && projState && sDs.states.some((s) => s.stateCode === projState)) {
        selectedStateCode = projState;
      }
    }
    loading = false;
  });

  let filteredTemplates = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((t) => {
      const aud = t.audience ?? 'business';
      if (audienceFilter !== 'all' && aud !== audienceFilter && aud !== 'both') return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (!q) return true;
      const hay = `${t.title} ${t.summary} ${t.category} ${t.aliases.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  });

  let activeTemplate = $derived(
    templates.find((t) => t.id === selectedTemplateId) ?? filteredTemplates[0] ?? null
  );

  let activeState = $derived(
    states.find((s) => s.stateCode === selectedStateCode) ?? states[0] ?? null
  );

  let assembled = $derived(
    activeTemplate && activeState
      ? assembleStateSpecificContract(activeTemplate, activeState, fieldValues, notesDataset)
      : null
  );

  let appendix = $derived(assembled?.statePracticeAppendix ?? null);

  async function copyPracticeNotes() {
    if (!assembled?.statePracticeAppendix) return;
    const md = formatStatePracticeAppendixMarkdown(assembled.statePracticeAppendix);
    try {
      await navigator.clipboard.writeText(md);
      notesCopied = true;
      setTimeout(() => (notesCopied = false), 2000);
    } catch {
      downloadTextFile(
        `${activeTemplate?.id ?? 'contract'}-${assembled.stateCode.toLowerCase()}-practice-notes.md`,
        md,
        'text/markdown'
      );
    }
  }

  let personalCount = $derived(
    templates.filter((t) => t.audience === 'personal' || t.audience === 'both').length
  );
  let businessCount = $derived(
    templates.filter((t) => (t.audience ?? 'business') === 'business' || t.audience === 'both').length
  );

  async function saveToProjectStudio() {
    if (!assembled || !activeTemplate) return;
    const proj = projectsStore.activeProject;
    if (!proj) return;
    await projectsStore.saveArtifactDraft({
      projectId: proj.id,
      kind: 'contract_draft',
      title: `${assembled.templateTitle} (${assembled.stateCode})`,
      contentMarkdown: assembled.renderedMarkdown,
      templateId: activeTemplate.id,
      revisionNote: `Generated via 51-State Contract Library for ${assembled.stateName}`
    });
    savedBanner = `Saved "${assembled.templateTitle} (${assembled.stateCode})" to ${proj.name} Work Product Studio.`;
    appState.announce(savedBanner);
    await onSavedDraft?.();
  }

  function exportDoc() {
    if (!assembled || !activeTemplate) return;
    exportArtifactAsWordDoc(
      {
        id: activeTemplate.id,
        projectId: projectsStore.activeProject?.id || 'library',
        kind: 'contract_draft',
        title: `${assembled.templateTitle} (${assembled.stateCode})`,
        contentMarkdown: assembled.renderedMarkdown,
        status: 'ai_draft',
        revisions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      projectsStore.activeProject?.name || `${assembled.stateName} Template`
    );
  }
</script>

<div class="scg-root">
  {#if !compactHeader}
    <div class="scg-hero">
      <div>
        <h3>📜 51-Jurisdiction Personal &amp; Business Contract Library</h3>
        <p class="muted">
          <strong>{templates.length}</strong> clean-room templates × <strong>{states.length || 51}</strong> U.S. jurisdictions = <strong>{(templates.length * (states.length || 51)).toLocaleString()}</strong> state-tailored contracts with required-field checklists and statutory compliance alerts.
        </p>
      </div>
      <div class="state-picker">
        <label class="field-label" for="scg-state">Governing U.S. State</label>
        <select id="scg-state" class="field-select" bind:value={selectedStateCode}>
          {#each states as st}
            <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
          {/each}
        </select>
      </div>
    </div>
  {:else}
    <div class="scg-compact-bar">
      <div class="audience-pills">
        <button type="button" class={['btn btn-sm', audienceFilter === 'all' && 'btn-primary']} onclick={() => (audienceFilter = 'all')}>
          All ({templates.length})
        </button>
        <button type="button" class={['btn btn-sm', audienceFilter === 'personal' && 'btn-primary']} onclick={() => (audienceFilter = 'personal')}>
          🏠 Personal ({personalCount})
        </button>
        <button type="button" class={['btn btn-sm', audienceFilter === 'business' && 'btn-primary']} onclick={() => (audienceFilter = 'business')}>
          🏢 Business ({businessCount})
        </button>
      </div>
      <select class="field-select state-sel-sm" aria-label="Governing U.S. State" bind:value={selectedStateCode}>
        {#each states as st}
          <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
        {/each}
      </select>
    </div>
  {/if}

  <div class="scg-filters">
    {#if !compactHeader}
      <div class="audience-pills">
        <button type="button" class={['btn btn-sm', audienceFilter === 'all' && 'btn-primary']} onclick={() => (audienceFilter = 'all')}>
          All ({templates.length})
        </button>
        <button type="button" class={['btn btn-sm', audienceFilter === 'personal' && 'btn-primary']} onclick={() => (audienceFilter = 'personal')}>
          🏠 Personal ({personalCount})
        </button>
        <button type="button" class={['btn btn-sm', audienceFilter === 'business' && 'btn-primary']} onclick={() => (audienceFilter = 'business')}>
          🏢 Business ({businessCount})
        </button>
      </div>
    {/if}

    <input
      class="field-input scg-search"
      placeholder="Search templates (e.g., Residential Lease, Prenup, Will, LLC, NDA, Bill of Sale)..."
      bind:value={searchQuery}
    />

    <select class="field-select cat-sel" aria-label="Category filter" bind:value={categoryFilter}>
      <option value="all">All Categories</option>
      <option value="real_estate">Real Estate &amp; Leases</option>
      <option value="personal_finance">Personal Finance &amp; Sales</option>
      <option value="family_estate">Family, Estate &amp; POA</option>
      <option value="contract">Business &amp; Commercial</option>
      <option value="ip_media">IP, Creator &amp; Media</option>
      <option value="employment">Employment &amp; HR</option>
      <option value="compliance">Privacy &amp; Compliance</option>
      <option value="litigation_brief">Litigation &amp; Briefs</option>
      <option value="discovery">Discovery &amp; Subpoenas</option>
      <option value="correspondence">Demand &amp; Notices</option>
    </select>
  </div>

  {#if loading}
    <p class="muted">Loading 51-state contract library…</p>
  {:else}
    <div class="scg-split">
      <div class="tpl-list">
        {#each filteredTemplates as t (t.id)}
          <button
            type="button"
            class={['tpl-card', activeTemplate?.id === t.id && 'active']}
            onclick={() => {
              selectedTemplateId = t.id;
              fieldValues = {};
              savedBanner = '';
            }}
          >
            <div class="tpl-card-top">
              <strong>{t.title}</strong>
            </div>
            <div class="tpl-card-meta">
              <span class={['badge', t.audience === 'personal' ? 'badge-gold' : 'badge-brand']}>
                {t.audience === 'personal' ? 'Personal' : t.audience === 'both' ? 'Personal/Biz' : 'Business'}
              </span>
              <span class="muted">{t.variables.length} fields</span>
            </div>
          </button>
        {/each}
        {#if filteredTemplates.length === 0}
          <p class="muted">No templates match your current filter.</p>
        {/if}
      </div>

      <div class="tpl-workbench">
        {#if assembled && activeTemplate}
          <div class="wb-head">
            <div>
              <h4>{assembled.templateTitle} — <span class="st-pill">{assembled.stateName} ({assembled.stateCode})</span></h4>
              <p class="muted">{activeTemplate.summary}</p>
            </div>
            <div class="wb-actions">
              <button type="button" class="btn btn-sm btn-primary" onclick={() => void saveToProjectStudio()}>
                💾 Save to Project Studio
              </button>
              <button type="button" class="btn btn-sm" onclick={exportDoc}>
                📝 Word (.doc)
              </button>
              <button
                type="button"
                class="btn btn-sm"
                onclick={() =>
                  downloadTextFile(
                    `${activeTemplate.id}-${assembled.stateCode.toLowerCase()}.md`,
                    assembled.renderedMarkdown,
                    'text/markdown'
                  )}
              >
                ⬇ .md
              </button>
              <button
                type="button"
                class="btn btn-sm"
                onclick={() =>
                  appState.launchWorkspacePrompt(
                    `Load the contract-template-assembly-by-state skill and call assemble_state_contract_template for template_id="${activeTemplate.id}" and state_code="${assembled.stateCode}". Walk me through the required fields and ${assembled.stateName}-specific legal traps before finalizing.`
                  )}
              >
                💬 Customize with AI →
              </button>
            </div>
          </div>

          {#if savedBanner}
            <div class="ok-box">{savedBanner}</div>
          {/if}

          {#if assembled.stateComplianceAlerts.length > 0}
            <div class="alerts-box">
              <strong>⚖️ {assembled.stateName} ({assembled.stateCode}) Statutory Compliance Alerts</strong>
              <ul>
                {#each assembled.stateComplianceAlerts as alert}
                  <li>{alert}</li>
                {/each}
              </ul>
            </div>
          {/if}

          {#if appendix}
            <section class="appendix-card" aria-label="State Practice Notes and Case Law Appendix">
              <div class="appendix-head">
                <button
                  type="button"
                  class="appendix-toggle"
                  aria-expanded={notesExpanded}
                  onclick={() => (notesExpanded = !notesExpanded)}
                >
                  <span class="appendix-caret" aria-hidden="true">{notesExpanded ? '▾' : '▸'}</span>
                  <span class="appendix-title">
                    📚 {appendix.stateName} ({appendix.stateCode}) Practice Notes &amp; Case Law
                  </span>
                  <span class="badge appendix-excl-badge">Reference Only · Not Part of Contract</span>
                </button>
                <div class="appendix-meta-right">
                  <span class="appendix-counts">
                    {appendix.keyStatutes.length} Statutes · {appendix.landmarkCases.length} Cases · {appendix.draftingTraps.length} Traps
                  </span>
                  <button
                    type="button"
                    class="btn btn-sm"
                    title="Copy standalone practice notes (not included in contract export)"
                    onclick={() => void copyPracticeNotes()}
                  >
                    {notesCopied ? '✓ Copied' : '📋 Copy Notes'}
                  </button>
                </div>
              </div>

              {#if notesExpanded}
                <div class="appendix-body">
                  <p class="appendix-disclaimer">{appendix.excludedFromContractNotice}</p>

                  {#if appendix.templateSpotlight?.summary}
                    <div class="appendix-spotlight">
                      <strong>★ {assembled.templateTitle} — {appendix.stateName} Spotlight</strong>
                      <p>{appendix.templateSpotlight.summary}</p>
                    </div>
                  {/if}

                  <div class="appendix-section">
                    <strong>State Law Overview ({appendix.domainLabel})</strong>
                    <p>{appendix.summary}</p>
                  </div>

                  {#if appendix.keyStatutes.length > 0}
                    <div class="appendix-section">
                      <strong>Controlling Statutes</strong>
                      <ul>
                        {#each appendix.keyStatutes as st}
                          <li><code>{st.citation}</code> — {st.rule}</li>
                        {/each}
                      </ul>
                    </div>
                  {/if}

                  {#if appendix.landmarkCases.length > 0}
                    <div class="appendix-section">
                      <strong>Key State Case Law</strong>
                      <ul>
                        {#each appendix.landmarkCases as c}
                          <li><em>{c.caseName}</em> ({c.citation}) — {c.holding}</li>
                        {/each}
                      </ul>
                    </div>
                  {/if}

                  {#if appendix.draftingTraps.length > 0}
                    <div class="appendix-section">
                      <strong>State Quirks &amp; Drafting Traps Factored In</strong>
                      <ul>
                        {#each appendix.draftingTraps as trap}
                          <li>{trap}</li>
                        {/each}
                      </ul>
                    </div>
                  {/if}
                </div>
              {/if}
            </section>
          {/if}

          <div class="fields-box">
            <div class="fields-head">
              <strong>📝 Required Template Fields ({assembled.fieldsChecklist.filter((f) => f.filled).length}/{assembled.fieldsChecklist.length} populated)</strong>
              <span class="badge">Lint Readiness: {assembled.lintReport.score}/100</span>
            </div>
            <div class="fields-grid">
              {#each assembled.fieldsChecklist as f (f.key)}
                <div>
                  <label class="field-label" for="fv-{f.key}">
                    {f.label} {#if f.required}<span class="req">*</span>{/if}
                  </label>
                  <input
                    id="fv-{f.key}"
                    class="field-input"
                    placeholder={f.placeholder}
                    value={f.key === 'governing_state' ? (fieldValues[f.key] ?? assembled.stateName) : (fieldValues[f.key] ?? '')}
                    oninput={(e) =>
                      (fieldValues = {
                        ...fieldValues,
                        [f.key]: (e.target as HTMLInputElement).value
                      })}
                  />
                  {#if f.helpText}
                    <div class="help-txt">{f.helpText}</div>
                  {/if}
                </div>
              {/each}
            </div>
          </div>

          <div class="preview-box md-body">
            {@html renderLegalMarkdown(assembled.renderedMarkdown)}
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .scg-root {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .scg-hero,
  .scg-compact-bar,
  .wb-head,
  .fields-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }

  h3,
  h4 {
    margin: 0 0 4px;
  }

  .st-pill {
    color: var(--brand);
  }

  .state-picker {
    min-width: 220px;
  }

  .state-sel-sm {
    max-width: 220px;
  }

  .scg-filters,
  .audience-pills,
  .wb-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .scg-search {
    flex: 1;
    min-width: 200px;
  }

  .cat-sel {
    max-width: 210px;
  }

  .scg-split {
    display: grid;
    grid-template-columns: 270px minmax(0, 1fr);
    gap: 12px;
    align-items: start;
  }

  .tpl-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 760px;
    overflow-y: auto;
    padding-right: 4px;
  }

  .tpl-card {
    text-align: left;
    padding: 9px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 0.82rem;
  }

  .tpl-card.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .tpl-card-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }

  .tpl-workbench {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
  }

  .alerts-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--tier2-border);
    background: var(--tier2-bg);
    color: var(--tier2-text);
    font-size: 0.8rem;
    max-width: 100%;
    overflow-wrap: anywhere;
    box-sizing: border-box;
  }

  .alerts-box ul {
    margin: 6px 0 0;
    padding-left: 18px;
  }

  .appendix-card {
    border-radius: var(--radius-md);
    border: 1px solid var(--border-strong, var(--border-subtle));
    background: var(--bg-surface);
    max-width: 100%;
    overflow-wrap: anywhere;
    box-sizing: border-box;
  }

  .appendix-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    background: var(--bg-subtle);
    border-radius: var(--radius-md);
  }

  .appendix-toggle {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    background: transparent;
    border: none;
    padding: 0;
    text-align: left;
    color: var(--text-primary);
    cursor: pointer;
    font: inherit;
    font-size: 0.82rem;
    font-weight: 600;
  }

  .appendix-caret {
    font-size: 0.9rem;
    color: var(--brand);
    width: 14px;
    display: inline-block;
  }

  .appendix-excl-badge {
    font-size: 0.7rem;
    font-weight: 500;
    background: var(--brand-soft);
    color: var(--brand);
  }

  .appendix-meta-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .appendix-counts {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .appendix-body {
    padding: 10px 12px 12px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 0.8rem;
  }

  .appendix-disclaimer {
    margin: 0;
    font-size: 0.74rem;
    color: var(--text-muted);
    font-style: italic;
  }

  .appendix-spotlight {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    border-left: 3px solid var(--brand);
    background: var(--brand-soft);
  }

  .appendix-spotlight p,
  .appendix-section p {
    margin: 4px 0 0;
    line-height: 1.45;
  }

  .appendix-section ul {
    margin: 4px 0 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .appendix-section code {
    font-size: 0.76rem;
    background: var(--bg-subtle);
    padding: 1px 4px;
    border-radius: 3px;
  }

  .fields-box {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .fields-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .req {
    color: var(--tier1-text);
  }

  .help-txt,
  .muted {
    font-size: 0.76rem;
    color: var(--text-muted);
    margin: 2px 0 0;
  }

  .ok-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--tier5-bg);
    color: var(--tier5-text);
    border: 1px solid var(--tier5-border);
    font-size: 0.8rem;
  }

  .preview-box {
    padding: 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    max-height: 540px;
    overflow: auto;
    max-width: 100%;
    overflow-wrap: anywhere;
    box-sizing: border-box;
    font-size: 0.86rem;
  }

  @media (max-width: 860px) {
    .scg-split,
    .fields-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .tpl-list {
      max-height: 220px;
    }
  }
</style>
