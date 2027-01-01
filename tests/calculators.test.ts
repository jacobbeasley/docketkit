import { describe, expect, it } from 'vitest';
import { getFederalHolidaysForYear, runLegalCalculator } from '../src/lib/kb/calculators';
import { setStateLawDatasetForTests } from '../src/lib/kb/stateLaw';

describe('10 Deterministic Legal Calculators', () => {
  it('computes FRCP Rule 6(a) deadline rolling past weekend & federal holiday + Rule 6(d) mail', () => {
    const hol2026 = getFederalHolidaysForYear(2026);
    expect(hol2026.has('2026-06-19')).toBe(true); // Juneteenth
    expect(hol2026.has('2026-07-03')).toBe(true); // July 4, 2026 (Sat) observed Friday July 3

    // 2026-05-29 + 21 calendar days = 2026-06-19 (Juneteenth Fri) -> rolls past Sat 6/20 & Sun 6/21 -> Mon 2026-06-22!
    const res = runLegalCalculator('frcp_deadline_calculator', {
      trigger_date: '2026-05-29',
      rule_preset: 'answer_21'
    });
    expect(res.score).toBe('2026-06-22');
    expect(res.breakdown.some((b) => b.includes('Juneteenth'))).toBe(true);

    // Mail service (+3 days under FRCP 6(d)): 2026-05-29 + 24 days = 2026-06-22 (Mon)
    const mailRes = runLegalCalculator('frcp_deadline_calculator', {
      trigger_date: '2026-05-29',
      rule_preset: 'answer_21',
      service_method: 'mail'
    });
    expect(mailRes.score).toBe('2026-06-22');
    expect(mailRes.breakdown.some((b) => b.includes('+3 calendar days'))).toBe(true);
  });

  it('enforces INCOMPLETE guard on contract_risk_scorer and scores uncapped indemnity traps', () => {
    const empty = runLegalCalculator('contract_risk_scorer', { bogus_key: true });
    expect(empty.score).toBe('INCOMPLETE');
    expect(empty.riskLevel).toBe('high');

    const risky = runLegalCalculator('contract_risk_scorer', {
      uncapped_liability: true,
      uncapped_broad_indemnity: true,
      no_consequential_waiver: true,
      broad_ip_assignment: true
    });
    expect(risky.riskLevel).toBe('critical');
    expect(risky.score).toBe('69/100');
  });

  it('checks exact $75,000 strict inequality, LLC warning, and forum-defendant bar under § 1332', () => {
    // Exact $75,000 FAILS 28 U.S.C. § 1332(a) ("exceeds $75,000")
    const exact75k = runLegalCalculator('diversity_jurisdiction_check', {
      plaintiff_states: ['CA'],
      defendant_states: ['DE', 'TX'],
      amount_in_controversy: 75000
    });
    expect(exact75k.score).toBe('NO FEDERAL DIVERSITY');

    // $75,001 with complete diversity PASSES
    const over75k = runLegalCalculator('diversity_jurisdiction_check', {
      plaintiff_states: ['CA'],
      defendant_states: ['DE', 'TX'],
      amount_in_controversy: 75001,
      includes_llc_or_partnership: true
    });
    expect(over75k.score).toBe('DIVERSITY SATISFIED');
    expect(over75k.breakdown.some((b) => b.includes('Carden v. Arkoma'))).toBe(true);

    // Forum-defendant rule bar on removal
    const forumBar = runLegalCalculator('diversity_jurisdiction_check', {
      plaintiff_states: ['NY'],
      defendant_states: ['CA'],
      amount_in_controversy: 250000,
      is_removal: true,
      forum_state: 'CA'
    });
    expect(forumBar.score).toBe('NO FEDERAL DIVERSITY');
    expect(forumBar.breakdown.some((b) => b.includes('1441(b)(2)'))).toBe(true);
  });

  it('computes damages with state-aware comparative/contributory fault bars', () => {
    // Contributory bar (e.g. VA/NC) at 5% fault -> $0
    const contrib = runLegalCalculator('damages_and_interest_calculator', {
      principal_damages: 100000,
      plaintiff_fault_pct: 5,
      comparative_fault_rule: 'contributory'
    });
    expect(contrib.score).toBe('$0.00');

    // Modified 51% bar at 50% fault -> recovers 50% ($50,000)
    const mod51Pass = runLegalCalculator('damages_and_interest_calculator', {
      principal_damages: 100000,
      plaintiff_fault_pct: 50,
      comparative_fault_rule: 'modified_51'
    });
    expect(mod51Pass.score).toBe('$50,000.00');

    // Modified 50% bar at 50% fault -> BARRED ($0)
    const mod50Fail = runLegalCalculator('damages_and_interest_calculator', {
      principal_damages: 100000,
      plaintiff_fault_pct: 50,
      comparative_fault_rule: 'modified_50'
    });
    expect(mod50Fail.score).toBe('$0.00');
  });

  it('tracks statute of limitations expiration and critical urgency windows', () => {
    const soon = runLegalCalculator('sol_tracker_calculator', {
      accrual_date: '2024-06-01',
      limitation_years: 2,
      reference_date: '2026-05-15'
    });
    expect(soon.riskLevel).toBe('critical');
    expect(String(soon.score)).toContain('2026-06-01');
  });

  it('evaluates discovery proportionality, FRE hearsay, fair use, ABC worker test, and settlement EV', () => {
    const prop = runLegalCalculator('discovery_proportionality_scorer', {
      estimated_doc_count: 50000,
      amount_in_controversy: 100000
    });
    expect(prop.riskLevel).toBe('critical');

    const oppParty = runLegalCalculator('hearsay_triage_tree', {
      out_of_court_statement: true,
      offered_for_truth: true,
      opposing_party_statement: true
    });
    expect(oppParty.score).toContain('801(d)(2)');

    const crawford = runLegalCalculator('hearsay_triage_tree', {
      out_of_court_statement: true,
      offered_for_truth: true,
      criminal_testimonial_statement: true
    });
    expect(crawford.riskLevel).toBe('critical');

    const fairUseBad = runLegalCalculator('fair_use_four_factor_matrix', {
      highly_transformative: false,
      commercial_use: true,
      substitutes_in_primary_or_licensing_market: true
    });
    expect(fairUseBad.riskLevel).toBe('critical');

    // CA strict ABC test triggers critical misclassification risk when work is core to business
    setStateLawDatasetForTests(null);
    const workerCa = runLegalCalculator('worker_classification_check', {
      state_code: 'CA',
      work_is_core_to_company_business: true,
      company_controls_schedule_and_methods: false,
      worker_has_independent_business_and_clients: true
    });
    expect(workerCa.riskLevel).toBe('critical');

    const ev = runLegalCalculator('settlement_net_recovery_calculator', {
      win_probability_pct: 50,
      expected_verdict: 200000,
      settlement_offer: 95000,
      contingency_fee_pct: 33,
      litigation_costs: 20000
    });
    expect(String(ev.score)).toContain('Settlement');
  });
});
