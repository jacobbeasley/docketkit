<script lang="ts">
  import { getPlaybookById } from '../../lib/kb';
  import { getCachedFederalRuleById } from '../../lib/kb/federalRules';
  import { getCachedStateLawByCode } from '../../lib/kb/stateLaw';
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type { ChatSession } from '../../lib/types/ai';
  import type { LegalArtifact, WorkflowPhase } from '../../lib/types/legal';
  import {
    downloadTextFile,
    exportArtifactAsWordDoc,
    generateMatterBriefMarkdown,
    RISK_TIER_META
  } from '../../lib/utils/exportLegal';
  import { renderLegalMarkdown, truncateChipLabel } from '../../lib/utils/markdown';

  interface Props {
    session: ChatSession;
    onMobileClose?: () => void;
  }

  let { session, onMobileClose }: Props = $props();

  const phases: Array<{ id: WorkflowPhase; label: string }> = [
    { id: 'intake', label: 'Intake' },
    { id: 'research', label: 'Research' },
    { id: 'analyze', label: 'Analyze' },
    { id: 'draft', label: 'Draft' },
    { id: 'verify', label: 'Verify' }
  ];

  let subTab = $state<'analysis' | 'draft'>('analysis');
  let copyFeedback = $state('');
  let previewArtifact = $state<LegalArtifact | null>(null);

  let wb = $derived(session.workbench);
  let activePhaseIdx = $derived(phases.findIndex((p) => p.id === wb.workflowPhase));
  let tierInfo = $derived(wb.riskTier ? RISK_TIER_META[wb.riskTier] : null);
  let linkedProject = $derived(projectsStore.getProjectById(session.projectId));

  let latestArtifactId = $derived(wb.linkedArtifactIds[0] ?? null);

  $effect(() => {
    const id = latestArtifactId;
    if (!id) {
      previewArtifact = null;
      return;
    }
    void projectsStore.getArtifactById(id).then((art) => {
      previewArtifact = art;
    });
  });

  let citedPlaybooks = $derived(
    wb.citedKbIds.map((id) => getPlaybookById(id)).filter((a): a is NonNullable<typeof a> => Boolean(a))
  );

  let citedRules = $derived(
    wb.citedRuleIds.map((id) => {
      const r = getCachedFederalRuleById(id);
      return { id, label: r ? `${r.ruleNumber} — ${r.title}` : id.toUpperCase() };
    })
  );

  let citedStates = $derived(
    wb.citedStateCodes.map((code) => {
      const st = getCachedStateLawByCode(code);
      return { code: code.toUpperCase(), label: st ? `${st.stateName} (${st.stateCode})` : code.toUpperCase() };
    })
  );

  let hasAnyStructuredData = $derived(
    Boolean(tierInfo) ||
      Boolean(wb.matterHeadline) ||
      Boolean(wb.jurisdictionDetected) ||
      wb.calculatorResults.length > 0 ||
      wb.issuesMatrix.length > 0 ||
      wb.actionItemsAndNextSteps.length > 0 ||
      citedPlaybooks.length > 0 ||
      citedRules.length > 0 ||
      citedStates.length > 0 ||
      wb.citedWebRefs.length > 0
  );

  async function copyBrief() {
    const md = generateMatterBriefMarkdown(session, session.includeProjectContext ? linkedProject : null);
    try {
      await navigator.clipboard.writeText(md);
      copyFeedback = 'IRAC brief copied to clipboard!';
      appState.announce(copyFeedback);
    } catch {
      downloadTextFile('matter-irac-brief.md', md, 'text/markdown;charset=utf-8');
      copyFeedback = 'Downloaded matter-irac-brief.md';
    }
    setTimeout(() => (copyFeedback = ''), 3000);
  }
</script>

<div class="wb-root legal-printable">
  <div class="print-only-header">
    <h1>DocketKit — Unverified Legal Analysis &amp; IRAC Brief</h1>
    <p>
      <strong>UNVERIFIED AI WORK PRODUCT:</strong> Prepared with a user-connected AI model. Not legal
      advice or an attorney–client relationship. Independently verify all citations and deadlines.
    </p>
  </div>

  <div class="wb-head">
    <h2>Matter Workbench</h2>
    <div class="wb-head-right">
      <span class="mono-tag">IRAC / CREAC</span>
      {#if onMobileClose}
        <button
          type="button"
          class="btn-close wb-mobile-close no-print"
          aria-label="Close Matter Workbench"
          onclick={onMobileClose}
        >
          ✕
        </button>
      {/if}
    </div>
  </div>

  <div class="subtab-bar no-print">
    <button type="button" class={['st-btn', subTab === 'analysis' && 'active']} onclick={() => (subTab = 'analysis')}>
      Analysis &amp; Risk
    </button>
    <button type="button" class={['st-btn', subTab === 'draft' && 'active']} onclick={() => (subTab = 'draft')}>
      Active Draft {previewArtifact ? '●' : ''}
    </button>
  </div>

  {#if subTab === 'draft'}
    {#if previewArtifact}
      <div class="draft-preview-head no-print">
        <strong>{previewArtifact.title}</strong>
        <div class="draft-btns">
          <button type="button" class="btn btn-sm" onclick={() => appState.openProjectArtifact(previewArtifact!.id)}>
            Edit in Studio
          </button>
          <button type="button" class="btn btn-sm" onclick={() => exportArtifactAsWordDoc(previewArtifact!, linkedProject?.name)}>
            Export .doc
          </button>
        </div>
      </div>
      <div class="draft-preview-body md-body">
        {@html renderLegalMarkdown(previewArtifact.contentMarkdown)}
      </div>
    {:else}
      <div class="empty-box">
        <p>No draft saved in this thread yet. Ask DocketKit to draft a contract, redline report, brief, research memo, or litigation hold to preview it live here.</p>
      </div>
    {/if}
  {:else}
    <!-- 5-Stage Legal Workflow Stepper -->
    <div class="phase-stepper" aria-label="Legal workflow progress">
      {#each phases as phase, idx}
        <div class={['step-cell', idx < activePhaseIdx && 'done', idx === activePhaseIdx && 'current']}>
          {phase.label}
        </div>
      {/each}
    </div>

    <!-- Risk & Urgency Card -->
    {#if tierInfo}
      <div class="risk-card {tierInfo.cssClass}">
        <div class="risk-top">
          <strong>{tierInfo.icon} PROVISIONAL RISK</strong>
          <span class="mono-tag">TIER {wb.riskTier} / 5</span>
        </div>
        <div class="risk-label">{tierInfo.label}</div>
        <div class="risk-time">{tierInfo.timeframe}</div>
        {#if wb.riskSummary}
          <p class="risk-summary">{wb.riskSummary}</p>
        {/if}
        <p class="risk-caveat">Work product only — verify with licensed counsel.</p>
      </div>
    {:else if !hasAnyStructuredData}
      <div class="empty-box">
        <strong>Awaiting Legal Analysis</strong>
        <p>As you analyze contracts, upload discovery, or research law, DocketKit populates issues, calculator results, citations, and next steps here.</p>
      </div>
    {/if}

    {#if wb.matterHeadline || wb.jurisdictionDetected}
      <div class="wb-block">
        {#if wb.matterHeadline}
          <h3>Matter Focus</h3>
          <p class="block-text">{wb.matterHeadline}</p>
        {/if}
        {#if wb.jurisdictionDetected}
          <span class="badge badge-brand mt-4">🏛️ {wb.jurisdictionDetected}</span>
        {/if}
      </div>
    {/if}

    {#if wb.calculatorResults.length > 0}
      <div class="wb-block">
        <h3>Deterministic Legal Calculations</h3>
        <div class="calc-list">
          {#each wb.calculatorResults as calc}
            <div class="calc-card">
              <div class="calc-top">
                <strong>{calc.name}</strong>
                <span
                  class={[
                    'badge',
                    calc.riskLevel === 'critical' && 'tier-1',
                    calc.riskLevel === 'high' && 'tier-2',
                    calc.riskLevel === 'moderate' && 'tier-3',
                    calc.riskLevel === 'low' && 'tier-5'
                  ]}
                >
                  {calc.score}
                </span>
              </div>
              <p class="calc-interp">{calc.interpretation}</p>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if wb.issuesMatrix.length > 0}
      <div class="wb-block">
        <h3>Legal Issues Matrix</h3>
        <div class="issues-list">
          {#each wb.issuesMatrix as item}
            <div class="issue-row">
              <div class="issue-top">
                <strong>{item.issue}</strong>
                <span
                  class={[
                    'badge',
                    item.strength === 'critical_risk' && 'tier-1',
                    item.strength === 'contested' && 'tier-3',
                    item.strength === 'strong' && 'tier-5'
                  ]}
                >
                  {item.strength.replace('_', ' ')}
                </span>
              </div>
              {#if item.note}<p class="issue-note">{item.note}</p>{/if}
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if wb.actionItemsAndNextSteps.length > 0}
      <div class="wb-block">
        <h3>Recommended Next Steps</h3>
        <ul class="steps-ul">
          {#each wb.actionItemsAndNextSteps as step}
            <li>{step}</li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if citedPlaybooks.length > 0 || citedRules.length > 0 || citedStates.length > 0 || wb.citedWebRefs.length > 0}
      <div class="wb-block">
        <h3>Cited Authorities</h3>
        <div class="cites-wrap">
          {#each citedStates as st}
            <button type="button" class="wiki-cite-chip wiki-cite-state" onclick={() => appState.openStateLaw(st.code, true)}>
              🏛️ {st.label}
            </button>
          {/each}
          {#each citedPlaybooks as pb}
            <button type="button" class="wiki-cite-chip" onclick={() => appState.openPlaybook(pb.id, true)}>
              ⚖️ {pb.title}
            </button>
          {/each}
          {#each citedRules as r}
            <button type="button" class="wiki-cite-chip wiki-cite-rule" onclick={() => appState.openFederalRule(r.id, true)}>
              📜 {r.label}
            </button>
          {/each}
          {#each wb.citedWebRefs as w}
            <a class="wiki-cite-chip wiki-cite-web" href={w.url} target="_blank" rel="noopener noreferrer" title={`${w.title} — ${w.url}`}>
              🌐 {truncateChipLabel(w.title, 38)}
            </a>
          {/each}
        </div>
      </div>
    {/if}

    <div class="export-bar no-print">
      <button type="button" class="btn btn-sm btn-primary" onclick={copyBrief}>
        📋 Copy IRAC Brief
      </button>
      <button type="button" class="btn btn-sm" onclick={() => window.print()}>
        🖨️ Print / PDF
      </button>
    </div>
    {#if copyFeedback}
      <div class="copy-msg">{copyFeedback}</div>
    {/if}
  {/if}
</div>

<style>
  .wb-root {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .wb-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  h2 {
    margin: 0;
    font-size: 0.98rem;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 0.82rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }

  .mono-tag {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
  }

  .subtab-bar {
    display: flex;
    gap: 4px;
    background: var(--bg-subtle);
    padding: 3px;
    border-radius: var(--radius-md);
  }

  .st-btn {
    flex: 1;
    border: none;
    background: transparent;
    padding: 6px;
    border-radius: 7px;
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    color: var(--text-secondary);
  }

  .st-btn.active {
    background: var(--bg-surface);
    color: var(--brand);
    box-shadow: var(--shadow-sm);
  }

  .phase-stepper {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 3px;
  }

  .step-cell {
    text-align: center;
    font-size: 0.68rem;
    font-weight: 700;
    padding: 4px 2px;
    border-radius: 5px;
    background: var(--bg-subtle);
    color: var(--text-muted);
  }

  .step-cell.done {
    background: var(--brand-soft);
    color: var(--brand);
  }

  .step-cell.current {
    background: var(--brand);
    color: var(--brand-text);
  }

  .risk-card {
    padding: 10px;
    border-radius: var(--radius-md);
    border: 1.5px solid;
  }

  .risk-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.74rem;
    margin-bottom: 4px;
  }

  .risk-label {
    font-weight: 800;
    font-size: 0.88rem;
  }

  .risk-time {
    font-size: 0.76rem;
    margin-top: 2px;
  }

  .risk-summary {
    margin: 6px 0 0;
    font-size: 0.8rem;
  }

  .risk-caveat {
    margin: 6px 0 0;
    font-size: 0.72rem;
    opacity: 0.85;
  }

  .empty-box {
    padding: 12px;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-md);
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .empty-box p {
    margin: 4px 0 0;
  }

  .wb-block {
    padding-top: 8px;
    border-top: 1px solid var(--border-subtle);
  }

  .block-text {
    margin: 0;
    font-size: 0.85rem;
  }

  .mt-4 {
    margin-top: 6px;
  }

  .calc-list,
  .issues-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .calc-card,
  .issue-row {
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.79rem;
  }

  .calc-top,
  .issue-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
  }

  .calc-top :global(.badge),
  .issue-top :global(.badge) {
    white-space: nowrap;
    flex-shrink: 0;
  }

  .wb-head-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .wb-mobile-close {
    display: none;
  }

  @media (max-width: 1120px) {
    .wb-mobile-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 40px;
      min-height: 40px;
    }
  }

  .calc-interp,
  .issue-note {
    margin: 4px 0 0;
    color: var(--text-secondary);
  }

  .steps-ul {
    margin: 0;
    padding-left: 1.1rem;
    font-size: 0.81rem;
  }

  .steps-ul li {
    margin-bottom: 4px;
  }

  .cites-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .export-bar {
    display: flex;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid var(--border-subtle);
  }

  .export-bar .btn {
    flex: 1;
  }

  .copy-msg {
    font-size: 0.78rem;
    color: var(--tier5-text);
    text-align: center;
  }

  .draft-preview-head {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.85rem;
  }

  .draft-btns {
    display: flex;
    gap: 6px;
  }

  .draft-preview-body {
    font-size: 0.83rem;
    max-height: 55vh;
    overflow-y: auto;
  }
</style>
