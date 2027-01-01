<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import type { LegalProject, ProjectDocument } from '../../lib/types/legal';
  import { downloadTextFile } from '../../lib/utils/exportLegal';
  import {
    buildDepositionOutlineMarkdown,
    buildOfflineIntakeFormHtml,
    type IntakePresetId,
    type IntakeQuestionnairePayload
  } from '../../lib/utils/litigationPrep';
  import { renderLegalMarkdown } from '../../lib/utils/markdown';
  import {
    searchCourtListenerRecapDockets,
    type RecapSearchResponse
  } from '../../lib/utils/recapSearch';

  interface Props {
    mode: 'recap' | 'deposition' | 'intake';
    project: LegalProject;
    vaultDocs: ProjectDocument[];
    onRefreshVault: () => Promise<void> | void;
  }

  let { mode, project, vaultDocs, onRefreshVault }: Props = $props();

  // --- RECAP Federal Docket Search ---
  let recapQuery = $state('');
  let recapCourt = $state('');
  let recapLoading = $state(false);
  let recapError = $state('');
  let recapResult = $state<RecapSearchResponse | null>(null);

  async function runRecapSearch() {
    if (!recapQuery.trim() || !settingsStore.hasCourtListenerToken) return;
    recapLoading = true;
    recapError = '';
    try {
      recapResult = await searchCourtListenerRecapDockets({
        query: recapQuery,
        court: recapCourt || undefined,
        limit: 10,
        apiToken: settingsStore.courtListenerToken
      });
    } catch (err) {
      recapError = err instanceof Error ? err.message : String(err);
    } finally {
      recapLoading = false;
    }
  }

  // --- Deposition & Impeachment Outline ---
  let witnessName = $state('');
  let witnessRole = $state('Opposing Fact Witness');
  let examType = $state<'cross_impeachment' | 'direct_friendly' | 'corporate_30b6'>('cross_impeachment');
  let depoSavedMsg = $state('');

  let depoMarkdown = $derived(
    buildDepositionOutlineMarkdown({
      project,
      documents: vaultDocs,
      witnessName: witnessName || '[Witness Name]',
      witnessRole,
      examinationType: examType
    })
  );

  async function saveDepoToStudio() {
    await projectsStore.saveArtifactDraft({
      projectId: project.id,
      kind: 'discovery_requests',
      title: `Deposition Outline — ${witnessName.trim() || 'Witness'}`,
      contentMarkdown: depoMarkdown,
      revisionNote: 'Generated from Matter Chronology, Proof Matrix & Vault Contradictions'
    });
    await onRefreshVault();
    depoSavedMsg = 'Saved Deposition Outline to Work Product Studio.';
    appState.announce(depoSavedMsg);
  }

  // --- Offline Client Intake Form ---
  let intakePreset = $state<IntakePresetId>('general_dispute');
  let intakeStatus = $state('');

  function downloadIntakeHtml() {
    const html = buildOfflineIntakeFormHtml({
      projectName: project.name,
      governingState: project.jurisdiction,
      preset: intakePreset
    });
    const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'matter';
    downloadTextFile(`${slug}-client-intake.html`, html, 'text/html;charset=utf-8');
    intakeStatus = 'Downloaded standalone offline HTML intake form. Share it with your client; they can fill it offline and return the .intake.json file.';
  }

  async function importIntakeJson(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as IntakeQuestionnairePayload;
      if (parsed?.format !== 'docketkit_client_intake_v1') {
        throw new Error('File is not a valid DocketKit Client Intake (.intake.json) file.');
      }
      if (parsed.clientName) {
        projectsStore.addParty(project.id, { name: parsed.clientName, role: 'Client / Intake Submitter' });
      }
      if (parsed.opposingParty) {
        projectsStore.addParty(project.id, { name: parsed.opposingParty, role: 'Opposing Party' });
      }
      if (parsed.summaryOfFacts) {
        projectsStore.addFact(project.id, {
          date: parsed.keyDate || new Date().toISOString().slice(0, 10),
          event: `Client Intake Facts (${parsed.amountAtIssue ? `Amount: ${parsed.amountAtIssue} — ` : ''}${parsed.summaryOfFacts})`,
          favorability: 'neutral',
          issueTags: ['client_intake'],
          verificationStatus: 'verified'
        });
      }
      if (parsed.goalsAndQuestions) {
        projectsStore.addNote(project.id, {
          category: 'client_instruction',
          note: `Client Intake Goals: ${parsed.goalsAndQuestions}`,
          pinned: true,
          source: 'user'
        });
      }
      intakeStatus = `Imported client intake cleanly (${parsed.clientName || 'Client'}) into Parties, Chronology & Notes!`;
      appState.announce(intakeStatus);
    } catch (err) {
      intakeStatus = `Import failed: ${err instanceof Error ? err.message : String(err)}`;
    }
  }
</script>

{#if mode === 'recap'}
  <div class="lp-panel">
    <h3>🏛️ Federal Court Docket Search (CourtListener RECAP API v4)</h3>
    <p class="muted">
      Search free, public-domain U.S. federal PACER/RECAP dockets by party name, docket number, or legal topic directly from your browser.
    </p>

    {#if !settingsStore.hasCourtListenerToken}
      <div class="err-box" style="background: var(--bg-subtle); color: var(--text-primary); border-color: var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
        <span>
          <strong>CourtListener API Token Required:</strong> CourtListener RECAP v4 requires a free personal API token. Live docket search is disabled until configured.
        </span>
        <button type="button" class="btn btn-sm btn-primary" onclick={() => appState.openSettings('mcp')}>
          🔑 Configure Free Token →
        </button>
      </div>
    {/if}

    <div class="search-bar">
      <input
        class="field-input flex-1"
        placeholder="Search federal case name, party, or docket # (e.g., Apple v. Epic, 3:20-cv-05640)..."
        disabled={!settingsStore.hasCourtListenerToken}
        bind:value={recapQuery}
        onkeydown={(e) => e.key === 'Enter' && void runRecapSearch()}
      />
      <select class="field-select court-sel" disabled={!settingsStore.hasCourtListenerToken} bind:value={recapCourt}>
        <option value="">All Federal Courts</option>
        <option value="cand">N.D. Cal. (cand)</option>
        <option value="nysd">S.D.N.Y. (nysd)</option>
        <option value="ded">D. Del. (ded)</option>
        <option value="txed">E.D. Tex. (txed)</option>
        <option value="txwd">W.D. Tex. (txwd)</option>
        <option value="ilnd">N.D. Ill. (ilnd)</option>
        <option value="flsd">S.D. Fla. (flsd)</option>
        <option value="dcd">D.D.C. (dcd)</option>
      </select>
      <button type="button" class="btn btn-sm btn-primary" disabled={!settingsStore.hasCourtListenerToken || recapLoading || !recapQuery.trim()} onclick={() => void runRecapSearch()}>
        {recapLoading ? 'Searching RECAP…' : '🔍 Search Federal Dockets'}
      </button>
    </div>

    {#if recapError}<div class="err-box">{recapError}</div>{/if}

    {#if recapResult}
      <div class="muted">
        Showing {recapResult.hits.length} of {recapResult.totalCount.toLocaleString()} federal docket(s) · {recapResult.attribution}
      </div>
      {#if recapResult.hits.length === 0}
        <p class="muted">No matching federal dockets found on RECAP.</p>
      {:else}
        <div class="hit-list">
          {#each recapResult.hits as h (h.docketId)}
            <div class="hit-card">
              <div class="hit-head">
                <strong>{h.caseName}</strong>
                <span class="badge badge-brand">{h.court} · {h.docketNumber}</span>
              </div>
              <div class="muted">
                {#if h.dateFiled}Filed: {h.dateFiled}{/if}
                {#if h.assignedTo} · Judge: {h.assignedTo}{/if}
                {#if h.natureOfSuit} · {h.natureOfSuit}{/if}
              </div>
              <div class="hit-actions">
                <a class="btn btn-sm" href={h.url} target="_blank" rel="noopener noreferrer">Open RECAP Docket ↗</a>
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => {
                    projectsStore.updateProjectMeta(project.id, {
                      docketNumber: h.docketNumber,
                      courtOrForum: h.court
                    });
                    appState.announce(`Linked docket ${h.docketNumber} to ${project.name}.`);
                  }}
                >
                  + Link Docket # to Matter
                </button>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
{:else if mode === 'deposition'}
  <div class="lp-panel">
    <div class="hit-head">
      <div>
        <h3>🎤 Deposition &amp; Impeachment Outline Builder</h3>
        <p class="muted">Auto-compiles Bates-pinned impeachment loops from Vault Contradictions, Chronology facts, and open Proof Matrix gaps.</p>
      </div>
      <div class="hit-actions">
        <button type="button" class="btn btn-sm btn-primary" onclick={() => void saveDepoToStudio()}>
          💾 Save to Work Product Studio
        </button>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() =>
            downloadTextFile(
              `deposition-outline-${(witnessName || 'witness').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`,
              depoMarkdown,
              'text/markdown'
            )}
        >
          ⬇ Export .md
        </button>
      </div>
    </div>

    <div class="form-row">
      <input class="field-input" placeholder="Witness Full Name" bind:value={witnessName} />
      <input class="field-input" placeholder="Witness Role / Title" bind:value={witnessRole} />
      <select class="field-select" bind:value={examType}>
        <option value="cross_impeachment">Cross-Examination &amp; Impeachment</option>
        <option value="direct_friendly">Direct Examination (Friendly)</option>
        <option value="corporate_30b6">FRCP 30(b)(6) Corporate Rep</option>
      </select>
    </div>

    {#if depoSavedMsg}<div class="ok-box">{depoSavedMsg}</div>{/if}

    <div class="preview-box md-body">
      {@html renderLegalMarkdown(depoMarkdown)}
    </div>
  </div>
{:else}
  <div class="lp-panel">
    <h3>📋 Offline Client Intake Questionnaire Generator &amp; Importer</h3>
    <p class="muted">
      Export a standalone, single-file HTML questionnaire your client can fill out offline (zero cloud upload), then import their completed <code>.intake.json</code> directly into this project's Parties, Chronology, and Notes.
    </p>

    <div class="form-row">
      <select class="field-select" bind:value={intakePreset}>
        <option value="general_dispute">Civil Litigation / Dispute Intake</option>
        <option value="contract_review_draft">Commercial Contract Review / Drafting Intake</option>
        <option value="residential_lease">Residential Lease &amp; Landlord-Tenant Intake</option>
        <option value="family_prenup">Family / Prenuptial Agreement Intake</option>
      </select>
      <button type="button" class="btn btn-sm btn-primary" onclick={downloadIntakeHtml}>
        ⬇ Download Offline Intake Form (.html)
      </button>
      <label class="btn btn-sm">
        ⬆ Import Completed .intake.json
        <input
          type="file"
          hidden
          accept=".json,.intake.json"
          onchange={(e) => void importIntakeJson((e.target as HTMLInputElement).files)}
        />
      </label>
    </div>

    {#if intakeStatus}<div class="ok-box">{intakeStatus}</div>{/if}
  </div>
{/if}

<style>
  .lp-panel { display: flex; flex-direction: column; gap: 10px; }
  h3 { margin: 0; font-size: 1rem; }
  .muted { margin: 0; font-size: 0.8rem; color: var(--text-muted); }
  .search-bar, .form-row, .hit-head, .hit-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .hit-head { justify-content: space-between; }
  .flex-1 { flex: 1; min-width: 220px; }
  .court-sel { max-width: 190px; }
  .form-row > * { flex: 1; min-width: 180px; }
  .hit-list { display: flex; flex-direction: column; gap: 8px; }
  .hit-card { padding: 10px 12px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-subtle); display: flex; flex-direction: column; gap: 6px; }
  .preview-box { padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); max-height: 480px; overflow-y: auto; font-size: 0.86rem; }
  .ok-box { padding: 8px 10px; border-radius: var(--radius-sm); background: var(--tier5-bg); color: var(--tier5-text); border: 1px solid var(--tier5-border); font-size: 0.8rem; }
  .err-box { padding: 8px 10px; border-radius: var(--radius-sm); background: var(--tier1-bg); color: var(--tier1-text); border: 1px solid var(--tier1-border); font-size: 0.8rem; }
</style>
