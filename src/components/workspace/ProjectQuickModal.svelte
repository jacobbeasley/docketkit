<script lang="ts">
  import { onMount } from 'svelte';
  import { loadStateLawDataset } from '../../lib/kb/stateLaw';
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type { LegalProject, MatterType, StateLawProfile } from '../../lib/types/legal';
  import { processUploadedFile } from '../../lib/utils/attachments';

  interface Props {
    project: LegalProject;
    mode: 'files' | 'settings';
    onSwitchMode: (mode: 'files' | 'settings') => void;
    onBackToThread: () => void;
  }

  let { project, mode, onSwitchMode, onBackToThread }: Props = $props();

  let states = $state<StateLawProfile[]>([]);
  let uploading = $state(false);
  let statusMsg = $state('');
  let fileInputEl: HTMLInputElement | undefined = $state();

  // Editable project settings state
  let name = $state('');
  let matterType = $state<MatterType>('contract_review');
  let jurisdictionStateCode = $state('CA');
  let jurisdiction = $state('');
  let governingLaw = $state('');
  let courtOrForum = $state('');
  let docketNumber = $state('');
  let clientRole = $state('');
  let batesPrefix = $state('');
  let summary = $state('');

  let docs = $derived(projectsStore.documentSummaries[project.id] ?? []);
  let artifacts = $derived(projectsStore.artifactSummaries[project.id] ?? []);

  $effect(() => {
    name = project.name;
    matterType = project.matterType;
    jurisdictionStateCode = project.jurisdictionStateCode || '';
    jurisdiction = project.jurisdiction || '';
    governingLaw = project.governingLaw || '';
    courtOrForum = project.courtOrForum || '';
    docketNumber = project.docketNumber || '';
    clientRole = project.clientRole || '';
    batesPrefix = project.batesPrefix || 'MAT';
    summary = project.summary || '';
  });

  onMount(async () => {
    const ds = await loadStateLawDataset().catch(() => null);
    if (ds) states = ds.states;
  });

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    uploading = true;
    statusMsg = '';
    try {
      for (const f of Array.from(files)) {
        const parsed = await processUploadedFile(f);
        await projectsStore.addAttachmentToVault(project.id, parsed);
      }
      statusMsg = `Uploaded ${files.length} file(s) into ${project.name} Discovery Vault.`;
      appState.announce(statusMsg);
    } catch (err) {
      statusMsg = `Upload failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      uploading = false;
    }
  }

  function saveSettings() {
    if (!name.trim()) return;
    projectsStore.updateProjectMeta(project.id, {
      name: name.trim(),
      matterType,
      jurisdictionStateCode: jurisdictionStateCode || undefined,
      jurisdiction: jurisdiction.trim() || (jurisdictionStateCode ? `${jurisdictionStateCode} State & Federal` : 'US Federal'),
      governingLaw: governingLaw.trim() || undefined,
      courtOrForum: courtOrForum.trim() || undefined,
      docketNumber: docketNumber.trim() || undefined,
      clientRole: clientRole.trim() || undefined,
      batesPrefix: batesPrefix.trim().toUpperCase().slice(0, 8) || project.batesPrefix,
      summary: summary.trim() || undefined
    });
    statusMsg = 'Saved project settings.';
    appState.announce(`Updated settings for ${name.trim()}.`);
  }
</script>

<section class="pq-page" aria-labelledby="pq-title">
  <div class="pq-inner">
    <div class="pq-head">
      <div>
        <h2 id="pq-title">📁 {project.name}</h2>
        <p class="muted">
          {project.jurisdictionStateCode || project.jurisdiction} · Bates Prefix: <code>{project.batesPrefix}</code>
        </p>
      </div>
      <button type="button" class="btn btn-sm" onclick={onBackToThread}>
        ← Back to Thread
      </button>
    </div>

    <div class="pq-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'files'}
        class={['pq-tab', mode === 'files' && 'active']}
        onclick={() => onSwitchMode('files')}
      >
        📁 Files &amp; Drafts ({docs.length + artifacts.length})
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'settings'}
        class={['pq-tab', mode === 'settings' && 'active']}
        onclick={() => onSwitchMode('settings')}
      >
        ⚙️ Project Settings
      </button>
      <div class="pq-quick-links">
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            onBackToThread();
            appState.openTemplateOrClause();
          }}
        >
          📜 51-State Contracts
        </button>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            onBackToThread();
            appState.projectSubView = 'tools';
            appState.setTab('projects');
          }}
        >
          🧰 Tool Suite
        </button>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => {
            onBackToThread();
            appState.projectSubView = 'overview';
            appState.setTab('projects');
          }}
        >
          Open Full Matter →
        </button>
      </div>
    </div>

    {#if statusMsg}
      <div class="pq-status">{statusMsg}</div>
    {/if}

    {#if mode === 'files'}
      <div class="pq-body">
        <div class="pq-sec-head">
          <strong>Discovery Vault Exhibits ({docs.length})</strong>
          <div class="pq-sec-actions">
            <input
              bind:this={fileInputEl}
              type="file"
              multiple
              hidden
              accept=".pdf,.docx,.txt,.md,.csv,.json,.eml,.rtf,image/*,audio/*"
              onchange={(e) => {
                const fl = (e.target as HTMLInputElement).files;
                if (fl) void handleUpload(fl);
                (e.target as HTMLInputElement).value = '';
              }}
            />
            <button type="button" class="btn btn-sm btn-primary" disabled={uploading} onclick={() => fileInputEl?.click()}>
              {uploading ? 'Uploading…' : '+ Upload File'}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              onclick={() => {
                onBackToThread();
                appState.projectSubView = 'matrix';
                appState.setTab('projects');
              }}
            >
              📊 Extraction Matrix
            </button>
          </div>
        </div>

        {#if docs.length === 0}
          <p class="empty-msg">
            No files in this matter's Discovery Vault yet. Upload PDFs, Word <code>.docx</code> contracts, emails, or audio recordings above.
          </p>
        {:else}
          <div class="pq-list">
            {#each docs as d (d.id)}
              <button
                type="button"
                class="pq-item"
                onclick={() => {
                  onBackToThread();
                  appState.openProjectVaultDoc(d.id, 1);
                }}
              >
                <div class="pq-item-main">
                  <span class="pq-item-title">📄 {d.name}</span>
                  <span class="pq-item-meta">
                    <code>{d.batesStart}</code> · {d.pageCount}p · {d.clauseCount} clauses
                    {#if d.hasPrivilegeOrPii}
                      · <span class="flag-warn">Priv/PII</span>
                    {/if}
                  </span>
                </div>
                <span class="pq-open-tag">Open →</span>
              </button>
            {/each}
          </div>
        {/if}

        <div class="pq-sec-head mt-14">
          <strong>Work Product Drafts &amp; Contracts ({artifacts.length})</strong>
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => {
              onBackToThread();
              appState.projectSubView = 'drafts';
              appState.setTab('projects');
            }}
          >
            Open Drafting Studio →
          </button>
        </div>

        {#if artifacts.length === 0}
          <p class="empty-msg">
            No saved drafts in Work Product Studio yet. Ask the AI to draft a contract, demand letter, or motion, or use the 51-State Contract Library.
          </p>
        {:else}
          <div class="pq-list">
            {#each artifacts as art (art.id)}
              <button
                type="button"
                class="pq-item"
                onclick={() => {
                  onBackToThread();
                  appState.openProjectArtifact(art.id);
                }}
              >
                <div class="pq-item-main">
                  <span class="pq-item-title">📝 {art.title}</span>
                  <span class="pq-item-meta">
                    {art.kind.replace(/_/g, ' ')} · rev {art.revisionCount} · {art.charCount.toLocaleString()} chars
                  </span>
                </div>
                <span class="pq-open-tag">Edit →</span>
              </button>
            {/each}
          </div>
        {/if}
      </div>
    {:else}
      <div class="pq-body">
        <div class="pq-form-grid">
          <div class="span-2">
            <label class="field-label" for="pq-name">Matter Name</label>
            <input id="pq-name" class="field-input" bind:value={name} />
          </div>
          <div>
            <label class="field-label" for="pq-type">Matter Type</label>
            <select id="pq-type" class="field-select" bind:value={matterType}>
              <option value="contract_review">Contract Review &amp; Redline</option>
              <option value="contract_drafting">Contract Drafting</option>
              <option value="litigation">Civil Litigation / Briefs</option>
              <option value="discovery_investigation">Discovery &amp; Fact Extraction</option>
              <option value="employment">Employment &amp; Labor</option>
              <option value="corporate_ip">Corporate, IP &amp; Privacy</option>
              <option value="real_estate_consumer">Real Estate &amp; Consumer</option>
              <option value="research_memo">Legal Research Memo</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="pq-state">Primary State</label>
            <select id="pq-state" class="field-select" bind:value={jurisdictionStateCode}>
              <option value="">US Federal / General</option>
              {#each states as st}
                <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
              {/each}
            </select>
          </div>
          <div>
            <label class="field-label" for="pq-jur">Jurisdiction Label</label>
            <input id="pq-jur" class="field-input" bind:value={jurisdiction} placeholder="e.g., California (N.D. Cal.)" />
          </div>
          <div>
            <label class="field-label" for="pq-role">Client / Your Role</label>
            <input id="pq-role" class="field-input" bind:value={clientRole} placeholder="e.g., Plaintiff / Customer" />
          </div>
          <div>
            <label class="field-label" for="pq-court">Court / Forum</label>
            <input id="pq-court" class="field-input" bind:value={courtOrForum} placeholder="e.g., S.F. Superior Court" />
          </div>
          <div>
            <label class="field-label" for="pq-docket">Docket #</label>
            <input id="pq-docket" class="field-input" bind:value={docketNumber} placeholder="e.g., 3:25-cv-01234" />
          </div>
          <div>
            <label class="field-label" for="pq-gov">Governing Law</label>
            <input id="pq-gov" class="field-input" bind:value={governingLaw} placeholder="e.g., Delaware / California" />
          </div>
          <div>
            <label class="field-label" for="pq-bates">Bates Prefix</label>
            <input id="pq-bates" class="field-input" bind:value={batesPrefix} maxlength="8" />
          </div>
          <div class="span-2">
            <label class="field-label" for="pq-sum">Matter Summary</label>
            <textarea id="pq-sum" rows="3" class="field-textarea" bind:value={summary}></textarea>
          </div>
        </div>

        <div class="pq-foot">
          <button type="button" class="btn btn-sm btn-primary" onclick={saveSettings}>
            ✓ Save Project Settings
          </button>
          <button type="button" class="btn btn-sm" onclick={onBackToThread}>
            Back to Thread
          </button>
        </div>
      </div>
    {/if}
  </div>
</section>

<style>
  .pq-page {
    flex: 1;
    background: var(--bg-surface);
    padding: 20px 24px;
    overflow-y: auto;
    min-height: calc(100dvh - 104px);
  }

  .pq-inner {
    max-width: 960px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
  }

  .pq-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .pq-head h2 {
    margin: 0 0 2px;
    font-size: 1.2rem;
  }

  .pq-head .muted {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-muted);
  }

  .pq-tabs {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 2px;
    border-bottom: 1px solid var(--border-subtle);
    margin-bottom: 16px;
  }

  .pq-tab {
    min-height: 38px;
    padding: 8px 14px;
    border: 1px solid transparent;
    border-bottom: 2.5px solid transparent;
    border-radius: 8px 8px 0 0;
    margin-bottom: -1px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
  }

  .pq-tab:hover {
    color: var(--text-primary);
    background: var(--bg-subtle);
  }

  .pq-tab.active {
    background: var(--bg-surface);
    color: var(--brand);
    font-weight: 700;
    border-color: var(--border-subtle);
    border-bottom: 2.5px solid var(--brand);
  }

  .pq-quick-links {
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-bottom: 6px;
  }

  .pq-status {
    padding: 7px 10px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.82rem;
    margin-bottom: 10px;
  }

  .pq-body {
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }

  .pq-sec-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 8px;
    font-size: 0.88rem;
  }

  .pq-sec-actions {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .mt-14 {
    margin-top: 16px;
  }

  .empty-msg {
    font-size: 0.82rem;
    color: var(--text-muted);
    background: var(--bg-subtle);
    border-radius: var(--radius-sm);
    padding: 10px 12px;
    margin: 0;
  }

  .pq-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .pq-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    border-radius: var(--radius-md);
    padding: 8px 11px;
    cursor: pointer;
    text-align: left;
  }

  .pq-item:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .pq-item-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pq-item-title {
    font-size: 0.84rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pq-item-meta {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .flag-warn {
    color: var(--tier1-text);
    font-weight: 700;
  }

  .pq-open-tag {
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--brand);
    flex-shrink: 0;
  }

  .pq-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .span-2 {
    grid-column: span 2;
  }

  .pq-foot {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
  }

  @media (max-width: 640px) {
    .pq-form-grid {
      grid-template-columns: 1fr;
    }

    .span-2 {
      grid-column: span 1;
    }

    .pq-quick-links {
      margin-left: 0;
    }
  }
</style>
