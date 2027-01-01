<script lang="ts">
  import { runLegalCalculator } from '../../lib/kb/calculators';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { LegalCalculatorId, LegalCalculatorResult } from '../../lib/types/legal';

  const CALC_LIST: Array<{ id: LegalCalculatorId; label: string; desc: string }> = [
    { id: 'frcp_deadline_calculator', label: 'FRCP Rule 6(a) Court Deadlines', desc: 'Exact federal holidays, weekend roll-forward & +3 mail days' },
    { id: 'state_court_deadline_calculator', label: 'State-Court Deadlines (CA/TX/NY/FL/IL)', desc: 'CA CCP court days & holidays, TX TRCP 99(b) Monday, NY CPLR' },
    { id: 'diversity_jurisdiction_check', label: '28 U.S.C. § 1332 Diversity Check', desc: 'Complete diversity, strict >$75,000, LLC & forum-defendant rules' },
    { id: 'contract_risk_scorer', label: 'Commercial Contract Risk Scorer', desc: 'Weighted 10-pillar redline audit (0–100)' },
    { id: 'damages_and_interest_calculator', label: 'Damages, Interest & Comparative Fault', desc: 'Principal, interest, multipliers & state fault bars' },
    { id: 'sol_tracker_calculator', label: 'Statute of Limitations Tracker', desc: 'Expiration date, days remaining & state SOL baselines' },
    { id: 'worker_classification_check', label: 'FLSA / IRS / State ABC Worker Check', desc: '1099 vs. W-2 misclassification risk screener' },
    { id: 'hearsay_triage_tree', label: 'FRE 801–807 Hearsay Tree', desc: 'Non-hearsay, 801(d), 803/804 exceptions & Crawford' },
    { id: 'fair_use_four_factor_matrix', label: '17 U.S.C. § 107 Fair Use Matrix', desc: 'Post-Warhol 4-factor copyright fair use strength' },
    { id: 'discovery_proportionality_scorer', label: 'FRCP 26(b)(1) Proportionality', desc: 'ESI review burden vs. amount in controversy' },
    { id: 'settlement_net_recovery_calculator', label: 'Settlement vs. Trial EV (BATNA)', desc: 'Net expected verdict vs. current settlement offer' }
  ];

  // Dynamic input fields per calculator
  let triggerDate = $state('2026-05-29');
  let rulePreset = $state('answer_21');
  let serviceMethod = $state('personal_or_ecf');

  let scStateCode = $state('CA');
  let scTriggerDate = $state('2026-03-20');
  let scActionType = $state('motion_notice_16_court');
  let scServiceMethod = $state('personal');

  let pStates = $state('CA');
  let dStates = $state('DE, TX');
  let amountInControversy = $state(75001);
  let hasLlc = $state(false);
  let isRemoval = $state(false);
  let forumState = $state('');

  let uncappedLiab = $state(true);
  let noConseqWaiver = $state(true);
  let uncappedIndem = $state(true);
  let broadIp = $state(false);
  let autoRenew = $state(true);

  let principal = $state(100000);
  let annualRate = $state(7);
  let daysElapsed = $state(365);
  let faultPct = $state(20);
  let faultRule = $state('modified_51');

  let accrualDate = $state('2024-06-01');
  let limYears = $state(2);
  let stateCode = $state('CA');

  let controlsSchedule = $state(true);
  let coreWork = $state(true);
  let indBiz = $state(false);

  let outOfCourt = $state(true);
  let forTruth = $state(true);
  let oppParty = $state(false);
  let bizRec = $state(true);

  let fuTransformative = $state(false);
  let fuCommercial = $state(true);
  let fuSubstitutes = $state(true);

  let docCount = $state(25000);
  let discStakes = $state(150000);

  let winProb = $state(50);
  let expVerdict = $state(250000);
  let offer = $state(110000);
  let contPct = $state(33);
  let litCosts = $state(20000);

  let selectedId = $derived((appState.selectedCalculatorId as LegalCalculatorId) || 'frcp_deadline_calculator');

  let result = $derived.by<LegalCalculatorResult>(() => {
    switch (selectedId) {
      case 'frcp_deadline_calculator':
        return runLegalCalculator(selectedId, {
          trigger_date: triggerDate,
          rule_preset: rulePreset,
          service_method: serviceMethod
        });
      case 'state_court_deadline_calculator':
        return runLegalCalculator(selectedId, {
          state_code: scStateCode,
          trigger_date: scTriggerDate,
          action_type: scActionType,
          service_method: scServiceMethod
        });
      case 'diversity_jurisdiction_check':
        return runLegalCalculator(selectedId, {
          plaintiff_states: pStates,
          defendant_states: dStates,
          amount_in_controversy: amountInControversy,
          includes_llc_or_partnership: hasLlc,
          is_removal: isRemoval,
          forum_state: forumState
        });
      case 'contract_risk_scorer':
        return runLegalCalculator(selectedId, {
          uncapped_liability: uncappedLiab,
          no_consequential_waiver: noConseqWaiver,
          uncapped_broad_indemnity: uncappedIndem,
          broad_ip_assignment: broadIp,
          auto_renewal_trap: autoRenew
        });
      case 'damages_and_interest_calculator':
        return runLegalCalculator(selectedId, {
          principal_damages: principal,
          annual_interest_rate_pct: annualRate,
          days_elapsed: daysElapsed,
          plaintiff_fault_pct: faultPct,
          comparative_fault_rule: faultRule
        });
      case 'sol_tracker_calculator':
        return runLegalCalculator(selectedId, {
          accrual_date: accrualDate,
          limitation_years: limYears,
          state_code: stateCode
        });
      case 'worker_classification_check':
        return runLegalCalculator(selectedId, {
          state_code: stateCode,
          company_controls_schedule_and_methods: controlsSchedule,
          work_is_core_to_company_business: coreWork,
          worker_has_independent_business_and_clients: indBiz
        });
      case 'hearsay_triage_tree':
        return runLegalCalculator(selectedId, {
          out_of_court_statement: outOfCourt,
          offered_for_truth: forTruth,
          opposing_party_statement: oppParty,
          business_record_803_6: bizRec
        });
      case 'fair_use_four_factor_matrix':
        return runLegalCalculator(selectedId, {
          highly_transformative: fuTransformative,
          commercial_use: fuCommercial,
          substitutes_in_primary_or_licensing_market: fuSubstitutes
        });
      case 'discovery_proportionality_scorer':
        return runLegalCalculator(selectedId, {
          estimated_doc_count: docCount,
          amount_in_controversy: discStakes
        });
      case 'settlement_net_recovery_calculator':
        return runLegalCalculator(selectedId, {
          win_probability_pct: winProb,
          expected_verdict: expVerdict,
          settlement_offer: offer,
          contingency_fee_pct: contPct,
          litigation_costs: litCosts
        });
    }
  });
</script>

<div class="calc-layout">
  <div class="calc-nav">
    {#each CALC_LIST as c}
      <button
        type="button"
        class={['calc-item', selectedId === c.id && 'active']}
        onclick={() => (appState.selectedCalculatorId = c.id)}
      >
        <strong>{c.label}</strong>
        <span>{c.desc}</span>
      </button>
    {/each}
  </div>

  <div class="calc-panel">
    <h2>{result.name}</h2>

    <div class="calc-inputs">
      {#if selectedId === 'frcp_deadline_calculator'}
        <div>
          <label class="field-label" for="c-td">Trigger Date (Day 0)</label>
          <input id="c-td" type="date" class="field-input" bind:value={triggerDate} />
        </div>
        <div>
          <label class="field-label" for="c-rp">Rule Preset</label>
          <select id="c-rp" class="field-select" bind:value={rulePreset}>
            <option value="answer_21">FRCP 12(a) Answer (21 days)</option>
            <option value="waiver_us_60">FRCP 4(d) Domestic Service Waiver (60 days)</option>
            <option value="removal_30">28 U.S.C. § 1446 Removal (30 days)</option>
            <option value="discovery_30">FRCP 33/34/36 Discovery (30 days)</option>
            <option value="rule59_28">FRCP 59(e) Alter Judgment (28 days)</option>
            <option value="appeal_30">FRAP 4(a) Civil Appeal (30 days)</option>
            <option value="tro_14">FRCP 65(b) TRO Max (14 days)</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="c-sm">Service Method</label>
          <select id="c-sm" class="field-select" bind:value={serviceMethod}>
            <option value="personal_or_ecf">Personal / Electronic ECF (+0 days)</option>
            <option value="mail">U.S. Mail — FRCP 6(d) (+3 days)</option>
          </select>
        </div>
      {:else if selectedId === 'state_court_deadline_calculator'}
        <div>
          <label class="field-label" for="sc-st">State Court Jurisdiction</label>
          <select id="sc-st" class="field-select" bind:value={scStateCode}>
            <option value="CA">California (CA CCP)</option>
            <option value="TX">Texas (TX TRCP)</option>
            <option value="NY">New York (NY CPLR)</option>
            <option value="FL">Florida (FL R. Civ. P.)</option>
            <option value="IL">Illinois (IL Sup. Ct. R.)</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="sc-td">Trigger / Service Date (Day 0)</label>
          <input id="sc-td" type="date" class="field-input" bind:value={scTriggerDate} />
        </div>
        <div>
          <label class="field-label" for="sc-at">Action / Rule Type</label>
          <select id="sc-at" class="field-select" bind:value={scActionType}>
            <option value="answer">Answer to Complaint (State Baseline)</option>
            <option value="motion_notice_16_court">CA CCP § 1005 Motion Notice (16 Court Days)</option>
            <option value="ud_answer_10_court">CA Unlawful Detainer Answer (10 Court Days)</option>
            <option value="discovery_response">Discovery Response (30 Days)</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="sc-sm">Service Method</label>
          <select id="sc-sm" class="field-select" bind:value={scServiceMethod}>
            <option value="personal">Personal Service (+0 days)</option>
            <option value="mail_in_state">In-State U.S. Mail (CA/NY/FL +5 cal. days)</option>
            <option value="mail_out_of_state">Out-of-State Mail (CA +10 cal. days)</option>
            <option value="electronic">Electronic Service (CA +2 court days)</option>
          </select>
        </div>
      {:else if selectedId === 'diversity_jurisdiction_check'}
        <div>
          <label class="field-label" for="c-ps">Plaintiff States (comma-separated)</label>
          <input id="c-ps" class="field-input" bind:value={pStates} />
        </div>
        <div>
          <label class="field-label" for="c-ds">Defendant States (incl. Inc + PPB)</label>
          <input id="c-ds" class="field-input" bind:value={dStates} />
        </div>
        <div>
          <label class="field-label" for="c-aic">Amount in Controversy ($)</label>
          <input id="c-aic" type="number" class="field-input" bind:value={amountInControversy} />
        </div>
        <label class="chk"><input type="checkbox" bind:checked={hasLlc} /> Includes LLC / Partnership</label>
        <label class="chk"><input type="checkbox" bind:checked={isRemoval} /> Removal from State Court</label>
        {#if isRemoval}
          <div>
            <label class="field-label" for="c-fs">Forum State (2-letter)</label>
            <input id="c-fs" class="field-input" bind:value={forumState} placeholder="e.g. CA" />
          </div>
        {/if}
      {:else if selectedId === 'contract_risk_scorer'}
        <label class="chk"><input type="checkbox" bind:checked={uncappedLiab} /> Uncapped aggregate liability</label>
        <label class="chk"><input type="checkbox" bind:checked={noConseqWaiver} /> No consequential damages waiver</label>
        <label class="chk"><input type="checkbox" bind:checked={uncappedIndem} /> Uncapped / broad indemnification</label>
        <label class="chk"><input type="checkbox" bind:checked={broadIp} /> Broad assignment of pre-existing/Background IP</label>
        <label class="chk"><input type="checkbox" bind:checked={autoRenew} /> Auto-renewal with &gt;30d opt-out trap</label>
      {:else if selectedId === 'damages_and_interest_calculator'}
        <div><label class="field-label" for="d-p">Principal Damages ($)</label><input id="d-p" type="number" class="field-input" bind:value={principal} /></div>
        <div><label class="field-label" for="d-r">Annual Interest Rate (%)</label><input id="d-r" type="number" class="field-input" bind:value={annualRate} /></div>
        <div><label class="field-label" for="d-d">Days Elapsed</label><input id="d-d" type="number" class="field-input" bind:value={daysElapsed} /></div>
        <div><label class="field-label" for="d-f">Plaintiff Fault (%)</label><input id="d-f" type="number" class="field-input" bind:value={faultPct} /></div>
        <div>
          <label class="field-label" for="d-fr">State Fault Rule</label>
          <select id="d-fr" class="field-select" bind:value={faultRule}>
            <option value="pure_comparative">Pure Comparative (e.g. CA, NY, WA)</option>
            <option value="modified_50">Modified 50% Bar (e.g. CO, GA, UT)</option>
            <option value="modified_51">Modified 51% Bar (e.g. TX, FL, IL, PA)</option>
            <option value="contributory">Contributory Negligence (e.g. VA, NC, MD, DC)</option>
          </select>
        </div>
      {:else if selectedId === 'sol_tracker_calculator'}
        <div><label class="field-label" for="s-a">Accrual Date</label><input id="s-a" type="date" class="field-input" bind:value={accrualDate} /></div>
        <div><label class="field-label" for="s-y">Limitation Years</label><input id="s-y" type="number" class="field-input" bind:value={limYears} /></div>
        <div><label class="field-label" for="s-st">State Code (2-letter)</label><input id="s-st" class="field-input" bind:value={stateCode} /></div>
      {:else if selectedId === 'worker_classification_check'}
        <div><label class="field-label" for="w-st">Work State Code</label><input id="w-st" class="field-input" bind:value={stateCode} /></div>
        <label class="chk"><input type="checkbox" bind:checked={controlsSchedule} /> Company controls schedule/methods</label>
        <label class="chk"><input type="checkbox" bind:checked={coreWork} /> Work is core to company’s usual business</label>
        <label class="chk"><input type="checkbox" bind:checked={indBiz} /> Worker operates independent business w/ other clients</label>
      {:else if selectedId === 'hearsay_triage_tree'}
        <label class="chk"><input type="checkbox" bind:checked={outOfCourt} /> Out-of-court statement</label>
        <label class="chk"><input type="checkbox" bind:checked={forTruth} /> Offered for truth of matter asserted</label>
        <label class="chk"><input type="checkbox" bind:checked={oppParty} /> Opposing party statement (FRE 801(d)(2))</label>
        <label class="chk"><input type="checkbox" bind:checked={bizRec} /> Business record w/ custodian cert (FRE 803(6))</label>
      {:else if selectedId === 'fair_use_four_factor_matrix'}
        <label class="chk"><input type="checkbox" bind:checked={fuTransformative} /> Highly transformative distinct purpose</label>
        <label class="chk"><input type="checkbox" bind:checked={fuCommercial} /> Commercial exploitation</label>
        <label class="chk"><input type="checkbox" bind:checked={fuSubstitutes} /> Substitutes in primary/licensing market</label>
      {:else if selectedId === 'discovery_proportionality_scorer'}
        <div><label class="field-label" for="p-dc">Estimated Documents</label><input id="p-dc" type="number" class="field-input" bind:value={docCount} /></div>
        <div><label class="field-label" for="p-st">Amount in Controversy ($)</label><input id="p-st" type="number" class="field-input" bind:value={discStakes} /></div>
      {:else if selectedId === 'settlement_net_recovery_calculator'}
        <div><label class="field-label" for="e-wp">Win Probability (%)</label><input id="e-wp" type="number" class="field-input" bind:value={winProb} /></div>
        <div><label class="field-label" for="e-ev">Expected Verdict ($)</label><input id="e-ev" type="number" class="field-input" bind:value={expVerdict} /></div>
        <div><label class="field-label" for="e-of">Settlement Offer ($)</label><input id="e-of" type="number" class="field-input" bind:value={offer} /></div>
        <div><label class="field-label" for="e-cf">Contingency Fee (%)</label><input id="e-cf" type="number" class="field-input" bind:value={contPct} /></div>
        <div><label class="field-label" for="e-lc">Litigation Costs ($)</label><input id="e-lc" type="number" class="field-input" bind:value={litCosts} /></div>
      {/if}
    </div>

    <div
      class={[
        'result-card',
        result.riskLevel === 'critical' && 'tier-1',
        result.riskLevel === 'high' && 'tier-2',
        result.riskLevel === 'moderate' && 'tier-3',
        result.riskLevel === 'low' && 'tier-5'
      ]}
    >
      <div class="res-top">
        <strong>Deterministic Output</strong>
        <span class="res-score">{result.score}</span>
      </div>
      <p class="res-interp">{result.interpretation}</p>
      <p class="res-act"><strong>Recommended Action:</strong> {result.recommendedAction}</p>
      <ul>
        {#each result.breakdown as line}
          <li>{line}</li>
        {/each}
      </ul>
      <p class="res-disc">{result.disclaimer}</p>
    </div>
  </div>
</div>

<style>
  .calc-layout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 14px;
  }

  .calc-nav {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .calc-item {
    text-align: left;
    padding: 9px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 0.84rem;
  }

  .calc-item span {
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .calc-item.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  h2 {
    margin: 0 0 12px;
    font-size: 1.15rem;
  }

  .calc-inputs {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 10px;
    margin-bottom: 14px;
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
  }

  .chk {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .result-card {
    padding: 14px;
    border-radius: var(--radius-lg);
    border: 1.5px solid;
    font-size: 0.88rem;
  }

  .res-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
  }

  .res-score {
    font-family: var(--font-mono);
    font-weight: 800;
    font-size: 1.05rem;
  }

  .res-interp,
  .res-act {
    margin: 4px 0;
  }

  .res-disc {
    margin: 10px 0 0;
    font-size: 0.75rem;
    opacity: 0.85;
  }

  @media (max-width: 820px) {
    .calc-layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
