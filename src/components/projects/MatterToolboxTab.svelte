<script lang="ts">
  import { runLegalCalculator } from '../../lib/kb/calculators';
  import {
    verifyCitationsInText,
    type CitationVerificationSummary
  } from '../../lib/safety/citationVerifier';
  import { appState, type ProjectSubView } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import type { LegalArtifact, LegalProject, ProjectDocument } from '../../lib/types/legal';
  import { exportDeadlinesAsIcs } from '../../lib/utils/icsExport';
  import {
    checkCrossProjectConflicts,
    generateTableOfAuthorities,
    lintContractDraft,
    type ConflictMatch,
    type ContractLintReport
  } from '../../lib/utils/legalLinters';
  import StateContractGeneratorView from '../library/StateContractGeneratorView.svelte';
  import AudioEvidencePanel from './AudioEvidencePanel.svelte';
  import ESignaturePanel from './ESignaturePanel.svelte';
  import LitigationPrepPanel from './LitigationPrepPanel.svelte';
  import RedactionPanel from './RedactionPanel.svelte';
  import RedlineStudioPanel from './RedlineStudioPanel.svelte';

  interface Props {
    project: LegalProject;
    vaultDocs: ProjectDocument[];
    artifacts: LegalArtifact[];
    onSwitchSubView: (view: ProjectSubView) => void;
    onRefreshVault: () => Promise<void> | void;
  }

  let { project, vaultDocs, artifacts, onSwitchSubView, onRefreshVault }: Props = $props();

  type ActiveToolId =
    | 'hub'
    | 'contracts'
    | 'audio'
    | 'esign'
    | 'redaction'
    | 'recap'
    | 'deposition'
    | 'intake'
    | 'deadlines'
    | 'redline'
    | 'audit'
    | 'conflicts'
    | 'playbook';

  let activeTool = $state<ActiveToolId>('hub');

  // --- Embedded Deadline Calculator (auto-seeded to project state) ---
  let calcMode = $state<'state' | 'federal'>('state');
  let dlState = $state('CA');
  let dlTrigger = $state(new Date().toISOString().slice(0, 10));
  let dlAction = $state('answer');
  let dlService = $state('personal');
  let fedPreset = $state('answer_21');
  let fedService = $state('personal_or_ecf');
  let docketAddedMsg = $state('');

  $effect(() => {
    if (project.jurisdictionStateCode && ['CA', 'TX', 'NY', 'FL', 'IL'].includes(project.jurisdictionStateCode)) {
      dlState = project.jurisdictionStateCode;
    }
  });

  let calcResult = $derived(
    calcMode === 'state'
      ? runLegalCalculator('state_court_deadline_calculator', {
          state_code: dlState,
          trigger_date: dlTrigger,
          action_type: dlAction,
          service_method: dlService
        })
      : runLegalCalculator('frcp_deadline_calculator', {
          trigger_date: dlTrigger,
          rule_preset: fedPreset,
          service_method: fedService
        })
  );

  function addCalculatedDeadlineToDocket() {
    const scoreStr = String(calcResult.score);
    const isoMatch = scoreStr.match(/\d{4}-\d{2}-\d{2}/);
    if (!isoMatch) return;
    projectsStore.addDeadline(project.id, {
      label: `${calcResult.name} (${calcMode === 'state' ? `${dlState} ${dlAction}` : fedPreset})`,
      date: isoMatch[0],
      type: 'filing',
      status: 'upcoming',
      ruleBasis: calcMode === 'state' ? `${dlState} State Rules` : 'FRCP Rule 6(a)'
    });
    docketAddedMsg = `Added ${isoMatch[0]} to ${project.name} Docket!`;
  }

  // --- Embedded Redline Studio ---
  let redlineTitle = $state('');
  let redlineRevised = $state('');
  function loadVaultDocIntoRedline(docId: string) {
    const doc = vaultDocs.find((d) => d.id === docId);
    if (!doc) return;
    redlineTitle = `${doc.name} — Redline`;
    redlineRevised = doc.extractedText;
  }

  // --- Embedded Linter, Citation Verifier & TOA ---
  let auditText = $state('');
  let lintResult = $state<ContractLintReport | null>(null);
  let citeResult = $state<CitationVerificationSummary | null>(null);
  let toaMarkdown = $state('');
  let liveCl = $state(false);
  let checkingCites = $state(false);

  async function runFullAudit() {
    if (!auditText.trim()) return;
    lintResult = lintContractDraft(auditText);
    toaMarkdown = generateTableOfAuthorities(auditText).markdown;
    checkingCites = true;
    try {
      citeResult = await verifyCitationsInText(auditText, {
        liveCourtListener: liveCl && settingsStore.hasCourtListenerToken,
        courtListenerToken: settingsStore.courtListenerToken
      });
    } finally {
      checkingCites = false;
    }
  }

  // --- Conflict Check ---
  let conflictQuery = $state('');
  let conflictMatches = $derived<ConflictMatch[]>(
    conflictQuery.trim().length >= 3
      ? checkCrossProjectConflicts(
          projectsStore.projects,
          conflictQuery.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean),
          project.id
        )
      : []
  );

  // --- House Playbook ---
  let pbTopic = $state('');
  let pbPref = $state('');
  let pbFallback = $state('');
  let pbWalkAway = $state('');

  let quickWorkflows = $derived([
    {
      label: '🔎 Audit Vault Contradictions',
      prompt: `Run extract_vault_matrix across all exhibits in "${project.name}" and flag every cross-document contradiction, governing-law conflict, or billing/cap discrepancy with Bates citations.`
    },
    {
      label: '📋 Redline vs. House Playbook',
      prompt: `Review the contracts in "${project.name}" against our House Contract Playbook and produce a prioritized redline table with fallback wording and walk-away alerts.`
    },
    {
      label: '📅 Extract Timeline & Deadlines',
      prompt: `Extract a verified chronological timeline and all upcoming statutory/court deadlines from "${project.name}" exhibits with Bates references, and propose docket entries.`
    },
    {
      label: '🔒 Screen Privilege & PII',
      prompt: `Screen all exhibits and emails in "${project.name}" for attorney-client privilege, work product, and sensitive PII, and draft FRCP 26(b)(5) privilege log entries.`
    }
  ]);
</script>

<div class="toolbox-root">
  {#if activeTool === 'hub'}
    <div class="workflows-strip">
      <div class="wf-label">⚡ 1-Click AI Workflows for <strong>{project.name}</strong></div>
      <div class="wf-pills">
        {#each quickWorkflows as wf}
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => appState.launchWorkspacePrompt(wf.prompt)}
          >
            {wf.label}
          </button>
        {/each}
      </div>
    </div>

    <div class="tool-group-label">📄 Drafting, Contracts &amp; Execution</div>
    <div class="tool-grid">
      <button type="button" class="tool-card featured" onclick={() => (activeTool = 'contracts')}>
        <div class="tc-top">
          <span class="tc-icon">📜</span>
          <span class="badge badge-brand">46 × 51 States</span>
        </div>
        <h4>State Contract Template Library</h4>
        <p>Assemble personal &amp; business contracts tailored to {project.jurisdictionStateCode || 'any U.S. state'} with required-field checklists and statutory alerts.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'redline')}>
        <div class="tc-top">
          <span class="tc-icon">✏️</span>
          <span class="badge badge-gold">Native .docx</span>
        </div>
        <h4>Contract Redline &amp; Track Changes</h4>
        <p>Word-level baseline vs. revised diff, margin comments, and native Word Track Changes (<code>.docx</code>) export.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'esign')}>
        <div class="tc-top">
          <span class="tc-icon">✍️</span>
          <span class="badge">SHA-256 · Local</span>
        </div>
        <h4>Local E-Signature &amp; Execution Packet</h4>
        <p>Draw or type a signature in-browser and export a printable packet stamped with a SHA-256 integrity hash.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'playbook')}>
        <div class="tc-top">
          <span class="tc-icon">📘</span>
          <span class="badge">{(project.housePlaybook || []).length} rules</span>
        </div>
        <h4>House Contract Playbook</h4>
        <p>Define preferred clause positions, fallbacks, and walk-away red lines injected into AI contract reviews.</p>
      </button>
    </div>

    <div class="tool-group-label">🔎 Discovery, Audio &amp; Litigation Prep</div>
    <div class="tool-grid">
      <button type="button" class="tool-card featured" onclick={() => (activeTool = 'audio')}>
        <div class="tc-top">
          <span class="tc-icon">🎙️</span>
          <span class="badge badge-brand">AI + Offline Whisper</span>
        </div>
        <h4>Audio Evidence Transcriber</h4>
        <p>Upload audio or <code>.srt/.vtt</code>, run AI or offline in-browser Whisper, or dictate live into Bates-stamped Vault transcripts.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => onSwitchSubView('matrix')}>
        <div class="tc-top">
          <span class="tc-icon">📊</span>
          <span class="badge">{vaultDocs.length} exhibit{vaultDocs.length === 1 ? '' : 's'}</span>
        </div>
        <h4>Multi-Doc Extraction Matrix</h4>
        <p>Auto-extract M&amp;A diligence &amp; litigation discovery tables across Vault exhibits with contradiction flags &amp; CSV export.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'redaction')}>
        <div class="tc-top">
          <span class="tc-icon">🔒</span>
          <span class="badge">FRCP 5.2 / 26(b)(5)</span>
        </div>
        <h4>PII &amp; Privilege Redactor</h4>
        <p>1-click scrub of SSNs, EINs, financial accounts, DOBs, and privileged blocks with a matching CSV redaction log.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'deposition')}>
        <div class="tc-top">
          <span class="tc-icon">🎤</span>
          <span class="badge">Bates-Pinned</span>
        </div>
        <h4>Deposition &amp; Impeachment Builder</h4>
        <p>Auto-compile cross-examination &amp; 30(b)(6) outlines from Vault contradictions, Chronology, and Proof Matrix gaps.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => onSwitchSubView('chronology')}>
        <div class="tc-top">
          <span class="tc-icon">⚖️</span>
          <span class="badge">{(project.proofMatrix || []).length} elements</span>
        </div>
        <h4>Case Proof Matrix &amp; Privilege Log</h4>
        <p>Map evidence to legal elements (Breach, Negligence, Fraud 9(b), FRCP 65 Winter) and maintain privilege logs.</p>
      </button>
    </div>

    <div class="tool-group-label">📅 Dockets, Citations, Conflicts &amp; Intake</div>
    <div class="tool-grid">
      <button type="button" class="tool-card" onclick={() => (activeTool = 'deadlines')}>
        <div class="tc-top">
          <span class="tc-icon">📅</span>
          <span class="badge">{project.deadlines.length} on docket</span>
        </div>
        <h4>Court Deadline Calculator &amp; .ics</h4>
        <p>Compute Federal FRCP Rule 6(a) or State-Court (CA/TX/NY/FL/IL) deadlines, add to docket, and export <code>.ics</code>.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'recap')}>
        <div class="tc-top">
          <span class="tc-icon">🏛️</span>
          <span class="badge">RECAP API v4</span>
        </div>
        <h4>Federal Court Docket Search</h4>
        <p>Search free public-domain PACER/RECAP federal dockets via CourtListener and link docket numbers to this matter.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'audit')}>
        <div class="tc-top">
          <span class="tc-icon">🔍</span>
          <span class="badge">CourtListener + TOA</span>
        </div>
        <h4>Linter, Citation Verifier &amp; TOA</h4>
        <p>Catch undefined terms, broken sections, invalid rules, verify cases via CourtListener, and generate sorted TOAs.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'conflicts')}>
        <div class="tc-top">
          <span class="tc-icon">🛡️</span>
          <span class="badge">{projectsStore.projects.length} matters</span>
        </div>
        <h4>Cross-Project Conflict Screener</h4>
        <p>Screen prospective clients, adverse parties, aliases, and opposing counsel across every local matter in &lt;5 ms.</p>
      </button>

      <button type="button" class="tool-card" onclick={() => (activeTool = 'intake')}>
        <div class="tc-top">
          <span class="tc-icon">📋</span>
          <span class="badge">Offline HTML</span>
        </div>
        <h4>Offline Client Intake Questionnaire</h4>
        <p>Export a standalone offline HTML intake form and import completed <code>.intake.json</code> files directly into this matter.</p>
      </button>
    </div>
  {:else}
    <div class="tool-back-bar">
      <button type="button" class="btn btn-sm" onclick={() => (activeTool = 'hub')}>
        ← Back to Matter Tool Suite
      </button>
      <span class="muted">Active Matter: <strong>{project.name}</strong> ({project.jurisdiction})</span>
    </div>

    {#if activeTool === 'contracts'}
      <div class="focused-card">
        <StateContractGeneratorView
          initialStateCode={project.jurisdictionStateCode}
          compactHeader={true}
          onSavedDraft={onRefreshVault}
        />
      </div>
    {:else if activeTool === 'audio'}
      <AudioEvidencePanel {project} onSavedToVault={onRefreshVault} />
    {:else if activeTool === 'esign'}
      <div class="focused-card">
        <ESignaturePanel {project} {artifacts} />
      </div>
    {:else if activeTool === 'redaction'}
      <div class="focused-card">
        <RedactionPanel {project} {vaultDocs} />
      </div>
    {:else if activeTool === 'recap'}
      <div class="focused-card">
        <LitigationPrepPanel mode="recap" {project} {vaultDocs} {onRefreshVault} />
      </div>
    {:else if activeTool === 'deposition'}
      <div class="focused-card">
        <LitigationPrepPanel mode="deposition" {project} {vaultDocs} {onRefreshVault} />
      </div>
    {:else if activeTool === 'intake'}
      <div class="focused-card">
        <LitigationPrepPanel mode="intake" {project} {vaultDocs} {onRefreshVault} />
      </div>
    {:else if activeTool === 'deadlines'}
      <div class="focused-card">
        <div class="fc-head">
          <h3>📅 Matter Deadline Calculator &amp; Calendar Export</h3>
          <button
            type="button"
            class="btn btn-sm"
            disabled={project.deadlines.length === 0}
            onclick={() => exportDeadlinesAsIcs(project.name, project.deadlines)}
          >
            ⬇ Export Docket ({project.deadlines.length}) as .ics
          </button>
        </div>

        <div class="mode-pills">
          <button type="button" class={['btn btn-sm', calcMode === 'state' && 'btn-primary']} onclick={() => (calcMode = 'state')}>
            State Court (CA/TX/NY/FL/IL)
          </button>
          <button type="button" class={['btn btn-sm', calcMode === 'federal' && 'btn-primary']} onclick={() => (calcMode = 'federal')}>
            Federal Court (FRCP Rule 6)
          </button>
        </div>

        <div class="form-grid mt-10">
          {#if calcMode === 'state'}
            <div>
              <label class="field-label" for="tb-st">State</label>
              <select id="tb-st" class="field-select" bind:value={dlState}>
                <option value="CA">California (CA CCP)</option>
                <option value="TX">Texas (TX TRCP)</option>
                <option value="NY">New York (NY CPLR)</option>
                <option value="FL">Florida (FL R. Civ. P.)</option>
                <option value="IL">Illinois (IL Sup. Ct. R.)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="tb-dt">Trigger / Service Date</label>
              <input id="tb-dt" type="date" class="field-input" bind:value={dlTrigger} />
            </div>
            <div>
              <label class="field-label" for="tb-act">Action</label>
              <select id="tb-act" class="field-select" bind:value={dlAction}>
                <option value="answer">Answer to Complaint</option>
                <option value="motion_notice_16_court">CA Motion Notice (16 Court Days)</option>
                <option value="ud_answer_10_court">CA Unlawful Detainer (10 Court Days)</option>
                <option value="discovery_response">Discovery Response (30 Days)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="tb-svc">Service Method</label>
              <select id="tb-svc" class="field-select" bind:value={dlService}>
                <option value="personal">Personal (+0)</option>
                <option value="mail_in_state">In-State Mail (+5 cal. days)</option>
                <option value="mail_out_of_state">Out-of-State Mail (CA +10 cal. days)</option>
                <option value="electronic">Electronic (CA +2 court days)</option>
              </select>
            </div>
          {:else}
            <div>
              <label class="field-label" for="tb-fdt">Trigger Date</label>
              <input id="tb-fdt" type="date" class="field-input" bind:value={dlTrigger} />
            </div>
            <div>
              <label class="field-label" for="tb-fpr">FRCP Rule</label>
              <select id="tb-fpr" class="field-select" bind:value={fedPreset}>
                <option value="answer_21">FRCP 12(a) Answer (21 days)</option>
                <option value="removal_30">28 U.S.C. § 1446 Removal (30 days)</option>
                <option value="discovery_30">FRCP 33/34/36 Discovery (30 days)</option>
                <option value="rule59_28">FRCP 59(e) Alter Judgment (28 days)</option>
                <option value="appeal_30">FRAP 4(a) Civil Appeal (30 days)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="tb-fsv">Service</label>
              <select id="tb-fsv" class="field-select" bind:value={fedService}>
                <option value="personal_or_ecf">Personal / ECF (+0)</option>
                <option value="mail">U.S. Mail — FRCP 6(d) (+3 days)</option>
              </select>
            </div>
          {/if}
        </div>

        <div class="calc-out mt-10">
          <div class="fc-head">
            <strong>Computed Deadline: <code>{calcResult.score}</code></strong>
            <button type="button" class="btn btn-sm btn-primary" onclick={addCalculatedDeadlineToDocket}>
              + Add to Project Docket
            </button>
          </div>
          <p class="mt-6">{calcResult.interpretation}</p>
          <ul>
            {#each calcResult.breakdown as line}
              <li>{line}</li>
            {/each}
          </ul>
          {#if docketAddedMsg}<div class="ok-msg">{docketAddedMsg}</div>{/if}
        </div>
      </div>
    {:else if activeTool === 'redline'}
      <div class="focused-card">
        {#if vaultDocs.length > 0}
          <div class="inline-row mb-10">
            <span class="muted">Quick-load a Vault exhibit into Revised Draft:</span>
            <select
              class="field-select"
              onchange={(e) => loadVaultDocIntoRedline((e.target as HTMLSelectElement).value)}
            >
              <option value="">Select Vault document…</option>
              {#each vaultDocs as d}
                <option value={d.id}>{d.batesStart} — {d.name}</option>
              {/each}
            </select>
          </div>
        {/if}
        <RedlineStudioPanel
          title={redlineTitle || `${project.name} Redline`}
          projectName={project.name}
          revisedText={redlineRevised}
          onUpdateRevised={(next) => (redlineRevised = next)}
        />
      </div>
    {:else if activeTool === 'audit'}
      <div class="focused-card">
        <h3>🔍 Contract Linter, Citation Verifier &amp; Auto-TOA</h3>
        <div class="inline-row mt-6">
          {#if artifacts.length > 0}
            <select
              class="field-select"
              onchange={(e) => {
                const a = artifacts.find((x) => x.id === (e.target as HTMLSelectElement).value);
                if (a) auditText = a.contentMarkdown;
              }}
            >
              <option value="">Load a Project Draft…</option>
              {#each artifacts as art}
                <option value={art.id}>{art.title}</option>
              {/each}
            </select>
          {/if}
          <label
            class="chk-inline"
            title={settingsStore.hasCourtListenerToken
              ? 'Verify ungrounded case citations against live CourtListener API'
              : 'Configure a free CourtListener token in Settings → MCP & Search to enable'}
          >
            <input type="checkbox" disabled={!settingsStore.hasCourtListenerToken} bind:checked={liveCl} />
            <span>Live CourtListener API</span>
          </label>
          {#if !settingsStore.hasCourtListenerToken}
            <button type="button" class="btn btn-ghost btn-sm" onclick={() => appState.openSettings('mcp')}>
              🔑 Setup Token
            </button>
          {/if}
          <button type="button" class="btn btn-sm btn-primary" disabled={checkingCites || !auditText.trim()} onclick={() => void runFullAudit()}>
            {checkingCites ? 'Auditing…' : '▶ Run Full Legal Audit'}
          </button>
        </div>

        <textarea
          rows="8"
          class="field-textarea mt-8"
          placeholder="Paste a contract clause, motion, or brief — or load one of your saved drafts above..."
          bind:value={auditText}
        ></textarea>

        {#if lintResult}
          <div class="audit-box mt-10">
            <strong>🧪 Contract Lint Score: {lintResult.score}/100 ({lintResult.issues.length} issue{lintResult.issues.length === 1 ? '' : 's'})</strong>
            {#if lintResult.issues.length === 0}
              <p class="ok-msg">✓ Clean draft — no unreplaced placeholders, broken Section refs, or undefined terms.</p>
            {:else}
              {#each lintResult.issues as iss}
                <div class="audit-row">
                  <span class={['badge', iss.severity === 'error' ? 'tier-1' : iss.severity === 'warning' ? 'tier-2' : '']}>{iss.severity}</span>
                  <span>{iss.message}</span>
                </div>
              {/each}
            {/if}
          </div>
        {/if}

        {#if citeResult}
          <div class="audit-box mt-10">
            <strong>🔍 Citations Checked: {citeResult.totalChecked} ({citeResult.verifiedCount} verified · {citeResult.invalidCount} invalid · {citeResult.unverifiedCount} unverified)</strong>
            {#each citeResult.items as it}
              <div class="audit-row">
                <span class={['badge', (it.status === 'verified_courtlistener' || it.status === 'grounded_kb' || it.status === 'grounded_vault') ? 'tier-5' : it.status === 'invalid_rule_range' ? 'tier-1' : 'tier-2']}>{it.status}</span>
                <span><strong>{it.citation}</strong> — {it.detail} {#if it.url}<a href={it.url} target="_blank" rel="noopener noreferrer">Source ↗</a>{/if}</span>
              </div>
            {/each}
          </div>
        {/if}

        {#if toaMarkdown}
          <div class="audit-box mt-10">
            <strong>📑 Generated Table of Authorities</strong>
            <pre class="toa-pre">{toaMarkdown}</pre>
          </div>
        {/if}
      </div>
    {:else if activeTool === 'conflicts'}
      <div class="focused-card">
        <h3>🛡️ Cross-Project Conflict-of-Interest Screener</h3>
        <p class="muted">Screens parties, aliases, opposing counsel, and matter names across all {projectsStore.projects.length} local DocketKit matter(s).</p>
        <input
          class="field-input mt-8"
          placeholder="Enter prospective client, opposing party, or law firm names (comma-separated)..."
          bind:value={conflictQuery}
        />
        {#if conflictQuery.trim().length >= 3}
          {#if conflictMatches.length > 0}
            <div class="conflict-alert mt-10">
              <strong>⚠️ Potential Conflict Detected ({conflictMatches.length} match{conflictMatches.length === 1 ? '' : 'es'}):</strong>
              {#each conflictMatches as m}
                <div class="audit-row">
                  <span class="badge tier-2">{m.matchedField}</span>
                  <span><strong>{m.matchedValue}</strong> in <em>{m.projectName}</em>{#if m.role} ({m.role}){/if}</span>
                </div>
              {/each}
            </div>
          {:else}
            <p class="ok-msg mt-8">✓ Clear — no party or counsel matches found across other local matters.</p>
          {/if}
        {/if}
      </div>
    {:else if activeTool === 'playbook'}
      <div class="focused-card">
        <h3>📘 House Contract Playbook ({(project.housePlaybook || []).length} rules)</h3>
        <p class="muted">Rules defined here are automatically injected into the AI Workspace whenever you review or redline contracts in this matter.</p>
        <div class="form-grid mt-8">
          <input class="field-input" placeholder="Clause Topic (e.g., Liability Cap)" bind:value={pbTopic} />
          <input class="field-input" placeholder="Preferred Position (e.g., 12 months fees)" bind:value={pbPref} />
          <input class="field-input" placeholder="Fallback Position (e.g., 24 months fees)" bind:value={pbFallback} />
          <input class="field-input" placeholder="Walk-Away Red Line (e.g., Uncapped)" bind:value={pbWalkAway} />
        </div>
        <button
          type="button"
          class="btn btn-sm btn-primary mt-8"
          onclick={() => {
            if (!pbTopic.trim() || !pbPref.trim()) return;
            projectsStore.addHousePlaybookRule(project.id, {
              clauseTopic: pbTopic,
              preferredPosition: pbPref,
              fallbackPosition: pbFallback,
              walkAwayRedLine: pbWalkAway
            });
            pbTopic = '';
            pbPref = '';
            pbFallback = '';
            pbWalkAway = '';
          }}
        >
          + Add Playbook Rule
        </button>

        <div class="mt-10">
          {#each project.housePlaybook || [] as rule (rule.id)}
            <div class="pb-row">
              <div>
                <strong>{rule.clauseTopic}:</strong> {rule.preferredPosition}
                {#if rule.fallbackPosition}<div class="muted">Fallback: {rule.fallbackPosition}</div>{/if}
                {#if rule.walkAwayRedLine}<div class="muted">Walk-away: {rule.walkAwayRedLine}</div>{/if}
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick={() => projectsStore.removeHousePlaybookRule(project.id, rule.id)}>✕</button>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  {/if}
</div>

<style>
  .toolbox-root {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .workflows-strip {
    padding: 12px;
    border-radius: var(--radius-md);
    background: var(--brand-soft);
    border: 1px solid var(--brand-border);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .wf-label {
    font-size: 0.82rem;
    color: var(--text-secondary);
  }

  .wf-pills,
  .mode-pills,
  .inline-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .tool-group-label {
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-top: 4px;
  }

  .tool-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .tool-card {
    text-align: left;
    padding: 14px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition: border-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;
  }

  .tool-card:hover {
    border-color: var(--brand);
    box-shadow: var(--shadow-sm);
    transform: translateY(-1px);
  }

  .tool-card.featured {
    border-color: var(--brand-border);
    background: linear-gradient(180deg, var(--brand-soft) 0%, var(--bg-surface) 100%);
  }

  .tc-top,
  .tool-back-bar,
  .fc-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .tc-icon {
    font-size: 1.35rem;
    line-height: 1;
  }

  .tool-card h4 {
    margin: 2px 0 0;
    font-size: 0.94rem;
    color: var(--text-primary);
  }

  .tool-card p {
    margin: 0;
    font-size: 0.79rem;
    color: var(--text-muted);
    line-height: 1.45;
  }

  .focused-card {
    padding: 14px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
  }

  h3 {
    margin: 0;
    font-size: 1rem;
  }

  .muted {
    font-size: 0.8rem;
    color: var(--text-muted);
    margin: 4px 0 0;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .calc-out,
  .audit-box {
    padding: 12px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.84rem;
  }

  .conflict-alert {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background: var(--tier2-bg);
    border: 1px solid var(--tier2-border);
    color: var(--tier2-text);
    font-size: 0.82rem;
  }

  .audit-row,
  .pb-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    padding: 6px 8px;
    margin-top: 6px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-size: 0.8rem;
  }

  .audit-row {
    justify-content: flex-start;
  }

  .toa-pre {
    white-space: pre-wrap;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    margin: 8px 0 0;
  }

  .chk-inline {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    cursor: pointer;
  }

  .ok-msg {
    color: var(--tier5-text);
    font-size: 0.82rem;
    margin: 6px 0 0;
  }

  .mt-6 { margin-top: 6px; }
  .mt-8 { margin-top: 8px; }
  .mt-10 { margin-top: 10px; }
  .mb-10 { margin-bottom: 10px; }

  @media (max-width: 780px) {
    .tool-grid,
    .form-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
