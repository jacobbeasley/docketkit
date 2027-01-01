<script lang="ts">
  import { onMount } from 'svelte';
  import { loadStateLawDataset } from '../../lib/kb/stateLaw';
  import {
    loadTemplatesClausesDataset,
    renderTemplateWithVariables
  } from '../../lib/kb/templatesAndClauses';
  import { searchProjectVaultDocuments } from '../../lib/kb/vaultSearch';
  import { appState, type ProjectSubView } from '../../lib/stores/appState.svelte';
  import { projectsStore, type ProjectBundleExport } from '../../lib/stores/projects.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { wipeDocketKitStorage } from '../../lib/stores/storage';
  import type {
    LegalArtifact,
    LegalArtifactKind,
    LegalTemplateEntry,
    MatterType,
    ProjectDocument,
    StateLawProfile
  } from '../../lib/types/legal';
  import { processUploadedFile } from '../../lib/utils/attachments';
  import {
    downloadTextFile,
    exportArtifactAsWordDoc,
    exportChronologyCsv,
    exportPrivilegeLogCsv
  } from '../../lib/utils/exportLegal';
  import { renderLegalMarkdown } from '../../lib/utils/markdown';

  let stateProfiles = $state<StateLawProfile[]>([]);
  let templates = $state<LegalTemplateEntry[]>([]);
  let vaultDocs = $state<ProjectDocument[]>([]);
  let artifacts = $state<LegalArtifact[]>([]);

  // New project form
  let showNewProj = $state(false);
  let newProjName = $state('');
  let newProjType = $state<MatterType>('contract_review');
  let newProjState = $state('CA');
  let newProjRole = $state('Buyer / Reviewing Party');

  // Parties & Deadlines forms
  let partyName = $state('');
  let partyRole = $state('Opposing Party');
  let dlLabel = $state('');
  let dlDate = $state('');
  let dlRule = $state('');

  // Vault upload & search
  let vaultQuery = $state('');
  let uploading = $state(false);
  let uploadError = $state('');
  let selectedDoc = $state<ProjectDocument | null>(null);
  let selectedPageNum = $state(1);

  // Chronology fact form
  let factDate = $state('');
  let factEvent = $state('');
  let factBates = $state('');
  let factFavor = $state<'favorable' | 'adverse' | 'neutral' | 'disputed'>('neutral');

  // Work Product Studio
  let activeArtifact = $state<LegalArtifact | null>(null);
  let editorTitle = $state('');
  let editorMarkdown = $state('');
  let editorKind = $state<LegalArtifactKind>('research_memo');
  let showTemplateModal = $state(false);
  let chosenTemplateId = $state('tpl-mutual-nda');
  let templateVarValues = $state<Record<string, string>>({});
  let backupStatus = $state('');

  let project = $derived(projectsStore.activeProject);

  let selectedDocPage = $derived(
    selectedDoc
      ? (selectedDoc.pages.find((p) => p.pageNumber === selectedPageNum) ?? selectedDoc.pages[0] ?? null)
      : null
  );

  let chosenTpl = $derived(templates.find((t) => t.id === chosenTemplateId) ?? null);

  async function refreshProjectVaultData() {
    if (!project) return;
    const [docs, arts] = await Promise.all([
      projectsStore.getProjectDocuments(project.id),
      projectsStore.getProjectArtifacts(project.id)
    ]);
    vaultDocs = docs;
    artifacts = arts;

    if (appState.selectedVaultDocId) {
      const found = docs.find((d) => d.id === appState.selectedVaultDocId);
      if (found) {
        selectedDoc = found;
        selectedPageNum = appState.selectedVaultDocPage || 1;
      }
    }
    if (appState.selectedArtifactId) {
      const foundArt = arts.find((a) => a.id === appState.selectedArtifactId);
      if (foundArt) selectArtifact(foundArt);
    } else if (!activeArtifact && arts.length > 0) {
      selectArtifact(arts[0]);
    }
  }

  $effect(() => {
    void project?.id;
    void appState.selectedVaultDocId;
    void appState.selectedArtifactId;
    void refreshProjectVaultData();
  });

  onMount(async () => {
    const [stDs, tplDs] = await Promise.all([
      loadStateLawDataset().catch(() => null),
      loadTemplatesClausesDataset().catch(() => null)
    ]);
    if (stDs) stateProfiles = stDs.states;
    if (tplDs) templates = tplDs.templates;
  });

  let vaultHits = $derived(
    vaultQuery.trim() ? searchProjectVaultDocuments(vaultDocs, vaultQuery, { limit: 10 }) : []
  );

  function selectArtifact(art: LegalArtifact) {
    activeArtifact = art;
    editorTitle = art.title;
    editorMarkdown = art.contentMarkdown;
    editorKind = art.kind;
  }

  async function handleVaultUpload(files: FileList | null) {
    if (!files || files.length === 0 || !project) return;
    uploading = true;
    uploadError = '';
    try {
      for (const f of Array.from(files)) {
        const parsed = await processUploadedFile(f);
        await projectsStore.addAttachmentToVault(project.id, parsed);
      }
      await refreshProjectVaultData();
    } catch (err) {
      uploadError = err instanceof Error ? err.message : 'Upload failed.';
    } finally {
      uploading = false;
    }
  }

  async function handleSaveDraftEdits() {
    if (!project || !editorTitle.trim()) return;
    const saved = await projectsStore.saveArtifactDraft({
      projectId: project.id,
      artifactId: activeArtifact?.id,
      kind: editorKind,
      title: editorTitle,
      contentMarkdown: editorMarkdown,
      revisionNote: 'Manual edit in Work Product Studio'
    });
    await refreshProjectVaultData();
    selectArtifact(saved);
    appState.announce('Work product draft saved.');
  }

  async function createFromTemplate() {
    const tpl = templates.find((t) => t.id === chosenTemplateId);
    if (!tpl || !project) return;
    const rendered = renderTemplateWithVariables(tpl, templateVarValues);
    const kindMap: Record<string, LegalArtifactKind> = {
      contract: 'contract_draft',
      litigation_brief: 'brief_motion',
      discovery: 'discovery_requests',
      employment: 'contract_draft',
      correspondence: 'demand_letter',
      compliance: 'litigation_hold'
    };
    const saved = await projectsStore.saveArtifactDraft({
      projectId: project.id,
      kind: kindMap[tpl.category] || 'other',
      title: `${tpl.title} — ${project.name}`,
      contentMarkdown: rendered,
      templateId: tpl.id
    });
    showTemplateModal = false;
    templateVarValues = {};
    await refreshProjectVaultData();
    selectArtifact(saved);
    appState.projectSubView = 'drafts';
  }

  async function exportProjectsJson() {
    const bundle = await projectsStore.exportBundle(undefined, true);
    downloadTextFile(
      `docketkit-backup-${new Date().toISOString().slice(0, 10)}.docketkit.json`,
      JSON.stringify(bundle, null, 2),
      'application/json'
    );
    backupStatus = `Exported ${bundle.projects.length} project(s), ${bundle.documents.length} Vault doc(s), and ${bundle.artifacts.length} draft(s).`;
  }

  async function importProjectsJson(files: FileList | null) {
    if (!files?.[0]) return;
    try {
      const txt = await files[0].text();
      const parsed = JSON.parse(txt) as ProjectBundleExport;
      const count = await projectsStore.importBundle(parsed, 'merge');
      backupStatus = `Imported ${count} project(s) cleanly.`;
      await refreshProjectVaultData();
    } catch (err) {
      backupStatus = `Import failed: ${err instanceof Error ? err.message : 'Invalid file'}`;
    }
  }

  const subTabs: Array<{ id: ProjectSubView; label: string }> = [
    { id: 'overview', label: 'Overview & Docket' },
    { id: 'vault', label: 'Discovery Vault' },
    { id: 'chronology', label: 'Chronology & Privilege' },
    { id: 'drafts', label: 'Work Product Studio' }
  ];
</script>

<div class="projects-layout">
  <!-- LEFT SIDEBAR: Matter Selector & Backup -->
  <aside class="card proj-sidebar">
    <div class="side-head">
      <h2>Legal Projects</h2>
      <button type="button" class="btn btn-sm btn-primary" onclick={() => (showNewProj = !showNewProj)}>
        + New
      </button>
    </div>

    {#if showNewProj}
      <div class="new-proj-box">
        <label class="field-label" for="np-name">Matter Name</label>
        <input id="np-name" class="field-input" placeholder="e.g., Acme SaaS MSA Review" bind:value={newProjName} />
        <label class="field-label mt-6" for="np-type">Matter Type</label>
        <select id="np-type" class="field-select" bind:value={newProjType}>
          <option value="contract_review">Contract Review &amp; Redline</option>
          <option value="contract_drafting">Contract Drafting</option>
          <option value="litigation">Civil Litigation / Briefs</option>
          <option value="discovery_investigation">Discovery &amp; Fact Extraction</option>
          <option value="employment">Employment &amp; Labor</option>
          <option value="corporate_ip">Corporate, IP &amp; Privacy</option>
          <option value="real_estate_consumer">Real Estate &amp; Consumer</option>
          <option value="research_memo">Legal Research Memo</option>
        </select>
        <label class="field-label mt-6" for="np-state">Primary State Jurisdiction</label>
        <select id="np-state" class="field-select" bind:value={newProjState}>
          <option value="">US Federal / General US</option>
          {#each stateProfiles as st}
            <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
          {/each}
        </select>
        <label class="field-label mt-6" for="np-role">Client / Your Role</label>
        <input id="np-role" class="field-input" bind:value={newProjRole} />
        <button
          type="button"
          class="btn btn-sm btn-primary mt-8"
          onclick={() => {
            if (!newProjName.trim()) return;
            const st = stateProfiles.find((s) => s.stateCode === newProjState);
            const created = projectsStore.createProject({
              name: newProjName,
              matterType: newProjType,
              jurisdiction: st ? `${st.stateName} (${st.federalCircuit})` : 'US Federal / General US',
              jurisdictionStateCode: st?.stateCode,
              clientRole: newProjRole
            });
            sessionsStore.createSession(created.id, true);
            newProjName = '';
            showNewProj = false;
          }}
        >
          Create Legal Matter
        </button>
      </div>
    {/if}

    <div class="proj-list">
      {#each projectsStore.projects as p (p.id)}
        <button
          type="button"
          class={['proj-item', p.id === project.id && 'active']}
          onclick={() => {
            projectsStore.selectProject(p.id);
            selectedDoc = null;
            activeArtifact = null;
          }}
        >
          <strong>{p.name}</strong>
          <span class="proj-sub">{p.jurisdiction} · Bates {p.batesPrefix}</span>
        </button>
      {/each}
    </div>

    <div class="backup-box">
      <h3>Portable Matter Backup</h3>
      <div class="backup-btns">
        <button type="button" class="btn btn-sm" onclick={exportProjectsJson}>
          ⬇ Export .docketkit.json
        </button>
        <label class="btn btn-sm">
          ⬆ Import Bundle
          <input
            type="file"
            hidden
            accept=".json,.docketkit.json"
            onchange={(e) => void importProjectsJson((e.target as HTMLInputElement).files)}
          />
        </label>
        <button
          type="button"
          class="btn btn-sm btn-danger"
          onclick={() => {
            if (confirm('Wipe all DocketKit local data, API keys, and IndexedDB Vault?')) {
              wipeDocketKitStorage();
              window.location.reload();
            }
          }}
        >
          Wipe DocketKit Data
        </button>
      </div>
      {#if backupStatus}<p class="backup-msg">{backupStatus}</p>{/if}
    </div>
  </aside>

  <!-- RIGHT MAIN MATTER STUDIO -->
  <section class="card proj-main">
    <div class="matter-top">
      <div>
        <h2>{project.name}</h2>
        <div class="matter-badges">
          <span class="badge badge-brand">{project.matterType.replace('_', ' ')}</span>
          <span class="badge">{project.jurisdiction}</span>
          <span class="badge badge-gold">Role: {project.clientRole}</span>
        </div>
      </div>
      <button
        type="button"
        class="btn btn-sm btn-primary"
        onclick={() => {
          sessionsStore.assignSessionProject(sessionsStore.activeSession.id, project.id);
          appState.setTab('workspace');
        }}
      >
        Open in AI Workspace →
      </button>
    </div>

    <div class="subtabs" role="tablist">
      {#each subTabs as t}
        <button
          type="button"
          role="tab"
          aria-selected={appState.projectSubView === t.id}
          class={['subtab-btn', appState.projectSubView === t.id && 'active']}
          onclick={() => (appState.projectSubView = t.id)}
        >
          {t.label}
          {#if t.id === 'vault'} ({vaultDocs.length}){/if}
          {#if t.id === 'drafts'} ({artifacts.length}){/if}
        </button>
      {/each}
    </div>

    {#if appState.projectSubView === 'overview'}
      <div class="grid-two">
        <div class="panel-box">
          <h3>Matter Metadata &amp; Jurisdiction</h3>
          <label class="field-label" for="ed-name">Matter Name</label>
          <input
            id="ed-name"
            class="field-input"
            value={project.name}
            oninput={(e) => projectsStore.updateProjectMeta(project.id, { name: (e.target as HTMLInputElement).value })}
          />
          <label class="field-label mt-6" for="ed-state">Governing State (Links 50-State KB &amp; Calculators)</label>
          <select
            id="ed-state"
            class="field-select"
            value={project.jurisdictionStateCode || ''}
            onchange={(e) => {
              const code = (e.target as HTMLSelectElement).value;
              const st = stateProfiles.find((s) => s.stateCode === code);
              projectsStore.updateProjectMeta(project.id, {
                jurisdictionStateCode: code || undefined,
                jurisdiction: st ? `${st.stateName} (${st.federalCircuit})` : 'US Federal / General US'
              });
            }}
          >
            <option value="">US Federal / General US</option>
            {#each stateProfiles as st}
              <option value={st.stateCode}>{st.stateName} ({st.stateCode})</option>
            {/each}
          </select>
          <label class="field-label mt-6" for="ed-role">Client / Posture</label>
          <input
            id="ed-role"
            class="field-input"
            value={project.clientRole}
            oninput={(e) => projectsStore.updateProjectMeta(project.id, { clientRole: (e.target as HTMLInputElement).value })}
          />
          <label class="field-label mt-6" for="ed-sum">Matter Summary</label>
          <textarea
            id="ed-sum"
            rows="3"
            class="field-textarea"
            value={project.summary}
            oninput={(e) => projectsStore.updateProjectMeta(project.id, { summary: (e.target as HTMLTextAreaElement).value })}
          ></textarea>
        </div>

        <div class="panel-box">
          <h3>Parties ({project.parties.length})</h3>
          <div class="inline-form">
            <input class="field-input" placeholder="Party name" bind:value={partyName} />
            <input class="field-input" placeholder="Role (Plaintiff/Vendor)" bind:value={partyRole} />
            <button
              type="button"
              class="btn btn-sm btn-primary"
              onclick={() => {
                if (!partyName.trim()) return;
                projectsStore.addParty(project.id, { name: partyName, role: partyRole });
                partyName = '';
              }}
            >
              Add
            </button>
          </div>
          {#each project.parties as pt}
            <div class="list-row">
              <span><strong>{pt.name}</strong> · {pt.role}</span>
              <button type="button" class="btn btn-ghost btn-sm" onclick={() => projectsStore.removeParty(project.id, pt.id)}>✕</button>
            </div>
          {/each}

          <h3 class="mt-12">Docket &amp; Deadlines ({project.deadlines.length})</h3>
          <div class="inline-form">
            <input class="field-input" placeholder="Deadline label" bind:value={dlLabel} />
            <input class="field-input" type="date" bind:value={dlDate} />
            <input class="field-input" placeholder="Rule (e.g. FRCP 12)" bind:value={dlRule} />
            <button
              type="button"
              class="btn btn-sm btn-primary"
              onclick={() => {
                if (!dlLabel.trim() || !dlDate) return;
                projectsStore.addDeadline(project.id, {
                  label: dlLabel,
                  date: dlDate,
                  type: 'filing',
                  status: 'upcoming',
                  ruleBasis: dlRule || undefined
                });
                dlLabel = '';
                dlDate = '';
                dlRule = '';
              }}
            >
              Add
            </button>
          </div>
          {#each project.deadlines as dl}
            <div class="list-row">
              <label class="chk-line">
                <input
                  type="checkbox"
                  checked={dl.status === 'completed'}
                  onchange={() => projectsStore.toggleDeadlineStatus(project.id, dl.id)}
                />
                <span><strong>{dl.date}</strong> — {dl.label} {#if dl.ruleBasis}({dl.ruleBasis}){/if}</span>
              </label>
              <button type="button" class="btn btn-ghost btn-sm" onclick={() => projectsStore.removeDeadline(project.id, dl.id)}>✕</button>
            </div>
          {/each}
        </div>
      </div>
    {:else if appState.projectSubView === 'vault'}
      <!-- ================= DISCOVERY EVIDENCE VAULT ================= -->
      <div class="vault-bar">
        <label class="btn btn-primary btn-sm">
          {uploading ? 'Ingesting & Bates-Stamping…' : '+ Upload PDF / .docx / Emails / Exhibits'}
          <input
            type="file"
            multiple
            hidden
            accept=".pdf,.docx,.txt,.md,.csv,.json,.eml,.rtf,image/*"
            onchange={(e) => void handleVaultUpload((e.target as HTMLInputElement).files)}
          />
        </label>
        <input
          class="field-input vault-search"
          placeholder="Search across all Discovery Vault exhibits by keyword, clause, or Bates number..."
          bind:value={vaultQuery}
        />
      </div>
      {#if uploadError}<div class="err-msg">{uploadError}</div>{/if}

      {#if vaultHits.length > 0}
        <div class="hits-panel">
          <h3>Search Hits ({vaultHits.length})</h3>
          {#each vaultHits as hit}
            <button
              type="button"
              class="hit-row"
              onclick={() => {
                const d = vaultDocs.find((x) => x.id === hit.docId);
                if (d) {
                  selectedDoc = d;
                  selectedPageNum = hit.pageNumber;
                }
              }}
            >
              <div class="hit-top">
                <strong>{hit.docName}</strong>
                <span class="badge badge-gold">{hit.batesNumber} · p.{hit.pageNumber}</span>
              </div>
              <p class="hit-exc">{hit.excerpt}</p>
            </button>
          {/each}
        </div>
      {/if}

      <div class="vault-split">
        <div class="vault-list">
          {#if vaultDocs.length === 0}
            <p class="muted">No exhibits uploaded to this Project Vault yet. Upload PDFs, Word <code>.docx</code> contracts, or text/email files for automatic Bates numbering and cross-document AI discovery search.</p>
          {:else}
            {#each vaultDocs as doc (doc.id)}
              <div class={['doc-card', selectedDoc?.id === doc.id && 'active']}>
                <button
                  type="button"
                  class="doc-main-btn"
                  onclick={() => {
                    selectedDoc = doc;
                    selectedPageNum = 1;
                  }}
                >
                  <strong>{doc.name}</strong>
                  <div class="doc-meta">
                    <code>{doc.batesStart}..{doc.batesEnd}</code> · {doc.pageCount}p · {doc.docType}
                  </div>
                  {#if doc.legalExtract.detectedClauses.length > 0}
                    <div class="clause-pills">
                      {#each doc.legalExtract.detectedClauses.slice(0, 4) as cl}
                        <span class="badge">{cl}</span>
                      {/each}
                    </div>
                  {/if}
                  {#if doc.legalExtract.privilegeIndicators.length > 0 || doc.legalExtract.piiIndicators.length > 0}
                    <span class="badge tier-2 mt-4">🔒 Privilege / PII Flagged</span>
                  {/if}
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  aria-label="Delete exhibit"
                  onclick={async () => {
                    await projectsStore.removeDocument(project.id, doc.id);
                    if (selectedDoc?.id === doc.id) selectedDoc = null;
                    await refreshProjectVaultData();
                  }}
                >
                  🗑️
                </button>
              </div>
            {/each}
          {/if}
        </div>

        <div class="doc-reader">
          {#if selectedDoc}
            <div class="reader-head">
              <div>
                <strong>{selectedDoc.name}</strong>
                <div class="doc-meta">
                  Bates: <code>{selectedDocPage?.batesNumber}</code> · Page {selectedPageNum} of {selectedDoc.pageCount}
                </div>
              </div>
              <div class="pager">
                <button type="button" class="btn btn-sm" disabled={selectedPageNum <= 1} onclick={() => selectedPageNum--}>‹ Prev</button>
                <button type="button" class="btn btn-sm" disabled={selectedPageNum >= selectedDoc.pageCount} onclick={() => selectedPageNum++}>Next ›</button>
              </div>
            </div>
            {#if selectedDoc.legalExtract.summaryLines.length > 0}
              <div class="extract-box">
                {#each selectedDoc.legalExtract.summaryLines as line}
                  <div>• {line}</div>
                {/each}
              </div>
            {/if}
            <pre class="page-text">{selectedDocPage?.text || ''}</pre>
          {:else}
            <div class="muted">Select an exhibit on the left to inspect Bates-numbered pages and auto-extracted legal clauses.</div>
          {/if}
        </div>
      </div>
    {:else if appState.projectSubView === 'chronology'}
      <!-- ================= CHRONOLOGY & PRIVILEGE LOG ================= -->
      <div class="chrono-head">
        <h3>Evidence Fact Chronology ({project.facts.length})</h3>
        <div class="btn-row">
          <button type="button" class="btn btn-sm" disabled={project.facts.length === 0} onclick={() => exportChronologyCsv(project.name, project.facts)}>
            ⬇ Export Chronology CSV
          </button>
          <button type="button" class="btn btn-sm" disabled={project.privilegeLog.length === 0} onclick={() => exportPrivilegeLogCsv(project.name, project.privilegeLog)}>
            ⬇ Export Privilege Log CSV
          </button>
        </div>
      </div>

      <div class="inline-form mb-10">
        <input class="field-input" type="date" bind:value={factDate} />
        <input class="field-input" placeholder="Fact / event description" bind:value={factEvent} />
        <input class="field-input" placeholder="Bates / Page (e.g. MAT-00004)" bind:value={factBates} />
        <select class="field-select" bind:value={factFavor}>
          <option value="favorable">Favorable</option>
          <option value="adverse">Adverse</option>
          <option value="neutral">Neutral</option>
          <option value="disputed">Disputed</option>
        </select>
        <button
          type="button"
          class="btn btn-sm btn-primary"
          onclick={() => {
            if (!factEvent.trim()) return;
            projectsStore.addFact(project.id, {
              date: factDate || new Date().toISOString().slice(0, 10),
              event: factEvent,
              batesOrPage: factBates || undefined,
              favorability: factFavor,
              issueTags: [],
              verificationStatus: 'verified'
            });
            factEvent = '';
            factBates = '';
          }}
        >
          + Add Fact
        </button>
      </div>

      {#if project.facts.length === 0}
        <p class="muted">No chronological facts logged yet. Add facts manually above or ask DocketKit in Workspace to extract a Bates-cited timeline from your Discovery Vault.</p>
      {:else}
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Date</th><th>Event</th><th>Bates / Source</th><th>Posture</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {#each project.facts as f}
                <tr>
                  <td><code>{f.date}</code></td>
                  <td>{f.event}</td>
                  <td><code>{f.batesOrPage || '—'}</code></td>
                  <td><span class={['badge', f.favorability === 'adverse' && 'tier-2', f.favorability === 'favorable' && 'tier-5']}>{f.favorability}</span></td>
                  <td>
                    <button type="button" class="btn btn-sm" onclick={() => projectsStore.verifyFact(project.id, f.id)}>
                      {f.verificationStatus === 'verified' ? '✓ Verified' : 'AI Draft'}
                    </button>
                  </td>
                  <td><button type="button" class="btn btn-ghost btn-sm" onclick={() => projectsStore.removeFact(project.id, f.id)}>✕</button></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}

      <h3 class="mt-16">FRCP 26(b)(5) Privilege Log ({project.privilegeLog.length})</h3>
      {#if project.privilegeLog.length === 0}
        <p class="muted">No privilege log entries yet.</p>
      {:else}
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Bates</th><th>Date</th><th>Author</th><th>Recipients</th><th>Claim</th><th>Basis</th><th></th></tr>
            </thead>
            <tbody>
              {#each project.privilegeLog as pe}
                <tr>
                  <td><code>{pe.batesRange}</code></td>
                  <td>{pe.date}</td>
                  <td>{pe.author}</td>
                  <td>{pe.recipients}</td>
                  <td><span class="badge badge-gold">{pe.privilegeClaim}</span></td>
                  <td>{pe.basis}</td>
                  <td><button type="button" class="btn btn-ghost btn-sm" onclick={() => projectsStore.removePrivilegeEntry(project.id, pe.id)}>✕</button></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    {:else}
      <!-- ================= WORK PRODUCT DRAFTING STUDIO ================= -->
      <div class="studio-bar">
        <button
          type="button"
          class="btn btn-sm btn-primary"
          onclick={() => {
            activeArtifact = null;
            editorTitle = 'New Legal Draft';
            editorMarkdown = '# Legal Draft\n\n> [COUNSEL REVIEW REQUIRED]\n\n';
          }}
        >
          + Blank Draft
        </button>
        <button type="button" class="btn btn-sm" onclick={() => (showTemplateModal = !showTemplateModal)}>
          📄 New from Open Template ({templates.length})
        </button>
        {#if activeArtifact}
          <button
            type="button"
            class="btn btn-sm"
            onclick={() =>
              downloadTextFile(
                `${activeArtifact!.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`,
                editorMarkdown,
                'text/markdown'
              )}
          >
            ⬇ Export .md
          </button>
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => exportArtifactAsWordDoc({ ...activeArtifact!, title: editorTitle, contentMarkdown: editorMarkdown }, project.name)}
          >
            📝 Export Word (.doc)
          </button>
          <button type="button" class="btn btn-sm" onclick={() => window.print()}>
            🖨️ Print PDF
          </button>
        {/if}
      </div>

      {#if showTemplateModal}
        <div class="tpl-picker">
          <div class="grid-two">
            <div>
              <label class="field-label" for="tpl-sel">Select Template</label>
              <select id="tpl-sel" class="field-select" bind:value={chosenTemplateId}>
                {#each templates as t}
                  <option value={t.id}>{t.title} ({t.category})</option>
                {/each}
              </select>
            </div>
            {#if chosenTpl}
              <div class="muted">{chosenTpl.summary}</div>
            {/if}
          </div>
          {#if chosenTpl}
            <div class="grid-two mt-6">
              {#each chosenTpl.variables as v}
                <div>
                  <label class="field-label" for="tv-{v.key}">{v.label}</label>
                  <input
                    id="tv-{v.key}"
                    class="field-input"
                    placeholder={v.placeholder}
                    value={templateVarValues[v.key] || ''}
                    oninput={(e) => (templateVarValues = { ...templateVarValues, [v.key]: (e.target as HTMLInputElement).value })}
                  />
                </div>
              {/each}
            </div>
            <div class="mt-8">
              <button type="button" class="btn btn-sm btn-primary" onclick={createFromTemplate}>
                Generate Draft in Studio
              </button>
            </div>
          {/if}
        </div>
      {/if}

      <div class="studio-split">
        <div class="art-list">
          {#each artifacts as art (art.id)}
            <div class={['art-item', activeArtifact?.id === art.id && 'active']}>
              <button type="button" class="art-btn" onclick={() => selectArtifact(art)}>
                <strong>{art.title}</strong>
                <span class="doc-meta">{art.kind.replace('_', ' ')} · rev {art.revisions.length + 1}</span>
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onclick={async () => {
                  await projectsStore.removeArtifact(project.id, art.id);
                  if (activeArtifact?.id === art.id) activeArtifact = null;
                  await refreshProjectVaultData();
                }}
              >
                🗑️
              </button>
            </div>
          {/each}
          {#if artifacts.length === 0}
            <p class="muted">No drafts yet. Create from a template or ask the AI Workspace to draft a contract, brief, or redline report.</p>
          {/if}
        </div>

        <div class="editor-area">
          <div class="inline-form mb-10">
            <input class="field-input" placeholder="Draft title" bind:value={editorTitle} />
            <select class="field-select" bind:value={editorKind}>
              <option value="contract_draft">Contract Draft</option>
              <option value="contract_redline_report">Contract Redline Report</option>
              <option value="brief_motion">Motion / Brief</option>
              <option value="research_memo">Research Memo</option>
              <option value="discovery_requests">Discovery Requests</option>
              <option value="demand_letter">Demand Letter</option>
              <option value="litigation_hold">Litigation Hold</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" onclick={handleSaveDraftEdits}>
              Save Revision
            </button>
          </div>

          <div class="split-edit-preview">
            <textarea
              class="field-textarea md-editor"
              rows="18"
              placeholder="Write or refine Markdown legal work product..."
              bind:value={editorMarkdown}
            ></textarea>
            <div class="md-preview legal-printable md-body">
              {@html renderLegalMarkdown(editorMarkdown)}
            </div>
          </div>

          {#if activeArtifact && activeArtifact.revisions.length > 0}
            <div class="rev-strip">
              <strong>Revisions:</strong>
              {#each activeArtifact.revisions as rev, idx}
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => (editorMarkdown = rev.contentMarkdown)}
                >
                  Restore Rev {idx + 1}
                </button>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </section>
</div>

<style>
  .projects-layout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  .proj-sidebar,
  .proj-main {
    padding: 14px;
  }

  .side-head,
  .matter-top,
  .chrono-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  h2 {
    margin: 0;
    font-size: 1.08rem;
  }

  h3 {
    margin: 0 0 8px;
    font-size: 0.9rem;
  }

  .new-proj-box,
  .tpl-picker {
    padding: 10px;
    border: 1px solid var(--brand-border);
    border-radius: var(--radius-md);
    background: var(--brand-soft);
    margin-bottom: 12px;
  }

  .proj-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
  }

  .proj-item {
    text-align: left;
    padding: 9px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 0.85rem;
  }

  .proj-item.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .proj-sub,
  .doc-meta,
  .muted {
    font-size: 0.76rem;
    color: var(--text-muted);
  }

  .backup-box {
    border-top: 1px solid var(--border-subtle);
    padding-top: 10px;
  }

  .backup-btns,
  .btn-row,
  .studio-bar,
  .vault-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 10px;
  }

  .backup-msg {
    font-size: 0.78rem;
    color: var(--tier5-text);
    margin: 6px 0 0;
  }

  .matter-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 4px;
  }

  .subtabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    background: var(--bg-subtle);
    padding: 4px;
    border-radius: var(--radius-md);
    margin-bottom: 14px;
  }

  .subtab-btn {
    flex: 1;
    min-width: 120px;
    min-height: 36px;
    border: none;
    background: transparent;
    border-radius: 7px;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    color: var(--text-secondary);
  }

  .subtab-btn.active {
    background: var(--bg-surface);
    color: var(--brand);
    box-shadow: var(--shadow-sm);
  }

  .grid-two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .panel-box {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
  }

  .inline-form {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .inline-form .field-input,
  .inline-form .field-select {
    flex: 1;
    min-width: 130px;
  }

  .list-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 8px;
    margin-top: 6px;
    border-radius: 6px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-size: 0.82rem;
  }

  .chk-line {
    display: flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
  }

  .vault-search {
    flex: 1;
    min-width: 220px;
  }

  .vault-split,
  .studio-split {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 12px;
  }

  .vault-list,
  .art-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .doc-card,
  .art-item {
    display: flex;
    align-items: flex-start;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
  }

  .doc-card.active,
  .art-item.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .doc-main-btn,
  .art-btn {
    flex: 1;
    border: none;
    background: transparent;
    padding: 8px;
    text-align: left;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 0.82rem;
  }

  .clause-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    margin-top: 4px;
  }

  .doc-reader {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 12px;
    background: var(--bg-surface);
    min-height: 360px;
  }

  .reader-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .extract-box {
    padding: 8px;
    border-radius: 6px;
    background: var(--brand-soft);
    font-size: 0.78rem;
    margin-bottom: 8px;
  }

  .page-text {
    white-space: pre-wrap;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    background: var(--bg-subtle);
    padding: 10px;
    border-radius: 6px;
    max-height: 460px;
    overflow-y: auto;
  }

  .hits-panel {
    margin-bottom: 12px;
    padding: 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--accent-gold-border);
    background: var(--accent-gold-bg);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .hit-row {
    text-align: left;
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    background: var(--bg-surface);
    padding: 8px;
    cursor: pointer;
  }

  .hit-top {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.82rem;
  }

  .hit-exc {
    margin: 4px 0 0;
    font-size: 0.78rem;
    color: var(--text-secondary);
  }

  .table-wrap {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.82rem;
  }

  .data-table th,
  .data-table td {
    border: 1px solid var(--border-subtle);
    padding: 7px 9px;
    text-align: left;
  }

  .data-table th {
    background: var(--bg-subtle);
  }

  .split-edit-preview {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .md-editor {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    min-height: 360px;
  }

  .md-preview {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 12px;
    background: var(--bg-surface);
    max-height: 520px;
    overflow-y: auto;
    font-size: 0.86rem;
  }

  .rev-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 0.8rem;
  }

  .mt-4 { margin-top: 4px; }
  .mt-6 { margin-top: 6px; }
  .mt-8 { margin-top: 8px; }
  .mt-12 { margin-top: 12px; }
  .mt-16 { margin-top: 16px; }
  .mb-10 { margin-bottom: 10px; }
  .err-msg { color: var(--tier1-text); font-size: 0.82rem; margin-bottom: 8px; }

  @media (max-width: 960px) {
    .projects-layout,
    .vault-split,
    .studio-split,
    .grid-two,
    .split-edit-preview {
      grid-template-columns: 1fr;
    }
  }
</style>
