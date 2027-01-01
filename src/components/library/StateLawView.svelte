<script lang="ts">
  import { onMount } from 'svelte';
  import {
    buildDuckDuckGoStateSearchUrl,
    loadStateLawDataset
  } from '../../lib/kb/stateLaw';
  import { appState } from '../../lib/stores/appState.svelte';
  import { mcpStore } from '../../lib/stores/mcp.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type { StateLawProfile } from '../../lib/types/legal';

  let states = $state<StateLawProfile[]>([]);
  let loading = $state(true);
  let error = $state('');
  let search = $state('');
  let quickFilter = $state<'all' | 'noncompete_ban' | 'all_party' | 'abc_test' | 'contributory' | 'strong_slapp'>('all');
  let ddgTopic = $state('statute of limitations and recent 2025-2026 statutory updates');

  onMount(async () => {
    try {
      const ds = await loadStateLawDataset();
      states = ds.states;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load 50-State Law dataset.';
    } finally {
      loading = false;
    }
  });

  let filteredStates = $derived.by(() => {
    let list = states;
    if (quickFilter === 'noncompete_ban') {
      list = list.filter((s) => s.contractsAndEmployment.nonCompeteStatus === 'banned');
    } else if (quickFilter === 'all_party') {
      list = list.filter((s) => s.privacyEvidenceAndConsumer.recordingConsent === 'all_party');
    } else if (quickFilter === 'abc_test') {
      list = list.filter((s) => s.contractsAndEmployment.workerClassificationStandard === 'abc_test');
    } else if (quickFilter === 'contributory') {
      list = list.filter((s) => s.civilProcedure.comparativeFaultRule === 'contributory');
    } else if (quickFilter === 'strong_slapp') {
      list = list.filter((s) => s.civilProcedure.antiSlappStrength === 'strong');
    }

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        s.stateName.toLowerCase().includes(q) ||
        s.stateCode.toLowerCase() === q ||
        s.federalCircuit.toLowerCase().includes(q) ||
        s.privacyEvidenceAndConsumer.comprehensivePrivacyLaw.toLowerCase().includes(q) ||
        s.contractsAndEmployment.nonCompeteSummary.toLowerCase().includes(q)
    );
  });

  let selectedState = $derived(
    states.find((s) => s.stateCode === appState.selectedStateCode) ?? filteredStates[0] ?? null
  );

  let hasDdgMcp = $derived(
    mcpStore.activeToolDefinitions.some((t) => t.name.includes('duckduckgo_state_law_search'))
  );

  function researchInWorkspaceViaMcp(st: StateLawProfile) {
    appState.launchWorkspacePrompt(
      `Research ${st.stateName} (${st.stateCode}) law on "${ddgTopic}". First consult lookup_state_law("${st.stateCode}") and then run mcp__duckduckgo__duckduckgo_state_law_search (official_gov_only=true) to verify current statutory text and official .gov citations.`
    );
  }
</script>

<div class="states-wrap">
  <div class="filter-bar">
    <input
      class="field-input search-box"
      placeholder="Search 50 States + D.C. by name, code, circuit, privacy law, or non-compete..."
      bind:value={search}
    />
    <div class="quick-filters">
      <button type="button" class={['btn btn-sm', quickFilter === 'all' && 'btn-primary']} onclick={() => (quickFilter = 'all')}>
        All ({states.length})
      </button>
      <button type="button" class={['btn btn-sm', quickFilter === 'noncompete_ban' && 'btn-primary']} onclick={() => (quickFilter = 'noncompete_ban')}>
        Non-Compete Banned
      </button>
      <button type="button" class={['btn btn-sm', quickFilter === 'all_party' && 'btn-primary']} onclick={() => (quickFilter = 'all_party')}>
        All-Party Recording
      </button>
      <button type="button" class={['btn btn-sm', quickFilter === 'abc_test' && 'btn-primary']} onclick={() => (quickFilter = 'abc_test')}>
        Strict ABC Test
      </button>
      <button type="button" class={['btn btn-sm', quickFilter === 'contributory' && 'btn-primary']} onclick={() => (quickFilter = 'contributory')}>
        Contributory Fault
      </button>
      <button type="button" class={['btn btn-sm', quickFilter === 'strong_slapp' && 'btn-primary']} onclick={() => (quickFilter = 'strong_slapp')}>
        Strong Anti-SLAPP
      </button>
    </div>
  </div>

  {#if loading}
    <p class="muted">Loading 51-jurisdiction State Law Reference…</p>
  {:else if error}
    <div class="err-box">{error}</div>
  {:else}
    <div class="states-grid">
      <div class="states-list">
        {#each filteredStates as st (st.stateCode)}
          <button
            type="button"
            class={['st-row', selectedState?.stateCode === st.stateCode && 'active']}
            onclick={() => (appState.selectedStateCode = st.stateCode)}
          >
            <div class="st-row-top">
              <strong>{st.stateName}</strong>
              <span class="badge badge-brand">{st.stateCode}</span>
            </div>
            <div class="st-row-sub">
              {st.federalCircuit} · Fault: {st.civilProcedure.comparativeFaultRule.replace('_', ' ')}
            </div>
          </button>
        {/each}
      </div>

      {#if selectedState}
        <article class="state-detail">
          <div class="detail-head">
            <div>
              <h2>{selectedState.stateName} ({selectedState.stateCode})</h2>
              <div class="badges-row">
                <span class="badge badge-brand">{selectedState.federalCircuit}</span>
                <span class="badge">Small Claims: {selectedState.courtSystem.smallClaimsLimit}</span>
                <span
                  class={[
                    'badge',
                    selectedState.contractsAndEmployment.nonCompeteStatus === 'banned' && 'tier-1',
                    selectedState.contractsAndEmployment.nonCompeteStatus === 'heavily_restricted' && 'tier-2'
                  ]}
                >
                  Non-Compete: {selectedState.contractsAndEmployment.nonCompeteStatus.replace(/_/g, ' ')}
                </span>
                <span
                  class={[
                    'badge',
                    selectedState.privacyEvidenceAndConsumer.recordingConsent === 'all_party' && 'tier-2',
                    selectedState.privacyEvidenceAndConsumer.recordingConsent === 'one_party' && 'tier-5'
                  ]}
                >
                  Recording: {selectedState.privacyEvidenceAndConsumer.recordingConsent.replace('_', '-')}
                </span>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-primary"
              onclick={() => {
                projectsStore.updateProjectMeta(projectsStore.activeProject.id, {
                  jurisdictionStateCode: selectedState!.stateCode,
                  jurisdiction: `${selectedState!.stateName} (${selectedState!.federalCircuit})`
                });
                appState.announce(`Set active project jurisdiction to ${selectedState!.stateName}.`);
              }}
            >
              Apply to Active Project
            </button>
          </div>

          <!-- DuckDuckGo Live Individual-State Research Bar -->
          <div class="ddg-box">
            <div class="ddg-top">
              <strong>🦆 Research {selectedState.stateName} Live via DuckDuckGo</strong>
              <span class="muted">Targets: {selectedState.officialDomains.join(', ')}</span>
            </div>
            <div class="ddg-row">
              <input class="field-input" bind:value={ddgTopic} placeholder="Enter legal topic to verify..." />
              {#if hasDdgMcp}
                <button type="button" class="btn btn-sm btn-primary" onclick={() => researchInWorkspaceViaMcp(selectedState!)}>
                  🔌 Run via DuckDuckGo MCP
                </button>
              {:else}
                <button type="button" class="btn btn-sm" onclick={() => appState.openSettings('mcp')}>
                  Enable DuckDuckGo MCP
                </button>
              {/if}
              <a
                class="btn btn-sm"
                href={buildDuckDuckGoStateSearchUrl(selectedState, ddgTopic)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open DuckDuckGo (.gov) ↗
              </a>
            </div>
          </div>

          <div class="detail-cards">
            <section class="d-card">
              <h3>Statutes of Limitations</h3>
              <ul>
                <li><strong>Written Contract:</strong> {selectedState.statutesOfLimitations.writtenContract}</li>
                <li><strong>Oral Contract:</strong> {selectedState.statutesOfLimitations.oralContract}</li>
                <li><strong>Personal Injury:</strong> {selectedState.statutesOfLimitations.personalInjury}</li>
                <li><strong>Property Damage:</strong> {selectedState.statutesOfLimitations.propertyDamage}</li>
                <li><strong>Fraud:</strong> {selectedState.statutesOfLimitations.fraud}</li>
                {#if selectedState.statutesOfLimitations.employmentWage}
                  <li><strong>Employment / Wage:</strong> {selectedState.statutesOfLimitations.employmentWage}</li>
                {/if}
              </ul>
              <div class="cite-line">Citations: {selectedState.statutesOfLimitations.citations.join(' · ')}</div>
            </section>

            <section class="d-card">
              <h3>Courts &amp; Civil Procedure</h3>
              <ul>
                <li><strong>Trial Court:</strong> {selectedState.courtSystem.trialCourt}</li>
                <li><strong>Highest Court:</strong> {selectedState.courtSystem.highestCourt}</li>
                <li><strong>Procedural Code:</strong> {selectedState.civilProcedure.proceduralCode}</li>
                <li><strong>Answer Deadline:</strong> {selectedState.civilProcedure.standardAnswerDeadline}</li>
                <li><strong>Fault Rule:</strong> {selectedState.civilProcedure.comparativeFaultSummary}</li>
                <li><strong>Anti-SLAPP ({selectedState.civilProcedure.antiSlappStrength}):</strong> {selectedState.civilProcedure.antiSlappSummary}</li>
              </ul>
            </section>

            <section class="d-card">
              <h3>Contracts &amp; Employment</h3>
              <ul>
                <li><strong>Non-Competes:</strong> {selectedState.contractsAndEmployment.nonCompeteSummary}</li>
                <li><strong>Worker Classification ({selectedState.contractsAndEmployment.workerClassificationStandard}):</strong> {selectedState.contractsAndEmployment.workerClassificationSummary}</li>
                <li><strong>At-Will Exceptions:</strong> {selectedState.contractsAndEmployment.atWillExceptions.join('; ')}</li>
                {#if selectedState.contractsAndEmployment.autoRenewalLawSummary}
                  <li><strong>Auto-Renewal Law:</strong> {selectedState.contractsAndEmployment.autoRenewalLawSummary}</li>
                {/if}
              </ul>
            </section>

            <section class="d-card">
              <h3>Landlord–Tenant, Privacy &amp; Consumer</h3>
              <ul>
                <li><strong>Security Deposit Cap:</strong> {selectedState.realEstateAndLandlordTenant.securityDepositCap}</li>
                <li><strong>Deposit Return Deadline:</strong> {selectedState.realEstateAndLandlordTenant.securityDepositReturnDays}</li>
                <li><strong>Eviction Notice (Non-Payment):</strong> {selectedState.realEstateAndLandlordTenant.evictionNoticeNonPayment}</li>
                <li><strong>Recording Consent:</strong> {selectedState.privacyEvidenceAndConsumer.recordingConsentSummary}</li>
                <li><strong>Privacy Statute:</strong> {selectedState.privacyEvidenceAndConsumer.comprehensivePrivacyLaw}</li>
                <li><strong>UDAP Statute:</strong> {selectedState.privacyEvidenceAndConsumer.udapStatute}</li>
              </ul>
            </section>
          </div>

          <section class="d-card mt-10">
            <h3>Official {selectedState.stateName} Portals &amp; Verification Caveats</h3>
            <div class="links-row">
              {#each selectedState.officialResources as res}
                <a class="btn btn-sm" href={res.url} target="_blank" rel="noopener noreferrer">
                  🏛️ {res.label} ↗
                </a>
              {/each}
            </div>
            <ul class="mt-6">
              {#each selectedState.caveats as cv}
                <li>{cv}</li>
              {/each}
            </ul>
          </section>
        </article>
      {/if}
    </div>
  {/if}
</div>

<style>
  .filter-bar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
  }

  .quick-filters,
  .badges-row,
  .links-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .states-grid {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  .states-list {
    max-height: 70vh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-right: 4px;
  }

  .st-row {
    text-align: left;
    padding: 8px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
  }

  .st-row.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .st-row-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.86rem;
  }

  .st-row-sub {
    font-size: 0.72rem;
    color: var(--text-muted);
    margin-top: 2px;
  }

  .detail-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
  }

  h2 {
    margin: 0 0 6px;
    font-size: 1.25rem;
  }

  h3 {
    margin: 0 0 8px;
    font-size: 0.9rem;
    color: var(--brand);
  }

  .ddg-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--accent-gold-border);
    background: var(--accent-gold-bg);
    margin-bottom: 12px;
  }

  .ddg-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.84rem;
    margin-bottom: 8px;
  }

  .ddg-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .ddg-row .field-input {
    flex: 1;
    min-width: 200px;
  }

  .detail-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .d-card {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.84rem;
  }

  .d-card ul {
    margin: 0;
    padding-left: 1.1rem;
  }

  .d-card li {
    margin-bottom: 4px;
  }

  .cite-line {
    margin-top: 8px;
    font-size: 0.76rem;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .muted {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .mt-6 { margin-top: 6px; }
  .mt-10 { margin-top: 10px; }
  .err-box { color: var(--tier1-text); }

  @media (max-width: 900px) {
    .states-grid,
    .detail-cards {
      grid-template-columns: minmax(0, 1fr);
    }

    .states-list {
      max-height: 220px;
    }
  }
</style>
