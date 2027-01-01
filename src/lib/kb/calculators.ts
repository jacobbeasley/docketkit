import type {
  ComparativeFaultRule,
  LegalCalculatorId,
  LegalCalculatorResult
} from '../types/legal';
import { getCachedStateLawByCode } from './stateLaw';

const CALC_DISCLAIMER =
  'Educational calculation only — NOT legal advice. Verify local court rules, statutory amendments, tolling doctrines, and filing deadlines with licensed counsel.';

function num(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const cleaned = v.replace(/[$,%\s,]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function bool(v: unknown): boolean | undefined {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') {
    const low = v.trim().toLowerCase();
    if (['true', 'yes', '1', 'y'].includes(low)) return true;
    if (['false', 'no', '0', 'n'].includes(low)) return false;
  }
  return undefined;
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function strArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x ?? '').trim()).filter(Boolean);
  if (typeof v === 'string' && v.trim()) {
    return v
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

// =============================================================================
// Exact U.S. Federal Holidays (5 U.S.C. § 6103 / FRCP 6(a)(6))
// =============================================================================
function nthWeekdayOfMonth(year: number, month0: number, weekday: number, nth: number): Date {
  const first = new Date(Date.UTC(year, month0, 1));
  const diff = (weekday - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(year, month0, 1 + diff + (nth - 1) * 7));
}

function lastWeekdayOfMonth(year: number, month0: number, weekday: number): Date {
  const last = new Date(Date.UTC(year, month0 + 1, 0));
  const diff = (last.getUTCDay() - weekday + 7) % 7;
  return new Date(Date.UTC(year, month0, last.getUTCDate() - diff));
}

function applyObserved(d: Date): Date {
  const dow = d.getUTCDay();
  if (dow === 6) return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - 1));
  if (dow === 0) return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1));
  return d;
}

function fmtIsoDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getFederalHolidaysForYear(year: number): Map<string, string> {
  const map = new Map<string, string>();
  const addFixed = (month0: number, day: number, name: string) => {
    const actual = new Date(Date.UTC(year, month0, day));
    const observed = applyObserved(actual);
    map.set(fmtIsoDate(actual), name);
    map.set(fmtIsoDate(observed), observed.getTime() === actual.getTime() ? name : `${name} (Observed)`);
  };
  addFixed(0, 1, "New Year's Day");
  // Check if next year's New Year's Day is observed on Dec 31 of this year
  const nextNy = new Date(Date.UTC(year + 1, 0, 1));
  if (nextNy.getUTCDay() === 6) {
    map.set(fmtIsoDate(new Date(Date.UTC(year, 11, 31))), "New Year's Day (Observed)");
  }
  map.set(fmtIsoDate(nthWeekdayOfMonth(year, 0, 1, 3)), 'Martin Luther King Jr. Day');
  map.set(fmtIsoDate(nthWeekdayOfMonth(year, 1, 1, 3)), "Washington's Birthday / Presidents' Day");
  map.set(fmtIsoDate(lastWeekdayOfMonth(year, 4, 1)), 'Memorial Day');
  addFixed(5, 19, 'Juneteenth National Independence Day');
  addFixed(6, 4, 'Independence Day');
  map.set(fmtIsoDate(nthWeekdayOfMonth(year, 8, 1, 1)), 'Labor Day');
  map.set(fmtIsoDate(nthWeekdayOfMonth(year, 9, 1, 2)), 'Columbus Day');
  addFixed(10, 11, 'Veterans Day');
  map.set(fmtIsoDate(nthWeekdayOfMonth(year, 10, 4, 4)), 'Thanksgiving Day');
  addFixed(11, 25, 'Christmas Day');
  return map;
}

function parseIsoUtc(dateStr: string): Date | null {
  const m = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

const FRCP_PRESET_DAYS: Record<string, { days: number; label: string }> = {
  answer_21: { days: 21, label: 'FRCP 12(a)(1)(A)(i) Answer to Complaint (21 days)' },
  waiver_us_60: { days: 60, label: 'FRCP 12(a)(1)(A)(ii) Answer After Domestic Service Waiver (60 days)' },
  waiver_foreign_90: { days: 90, label: 'FRCP 12(a)(1)(A)(ii) Answer After Foreign Service Waiver (90 days)' },
  removal_30: { days: 30, label: '28 U.S.C. § 1446(b) Notice of Removal (30 days)' },
  discovery_30: { days: 30, label: 'FRCP 33/34/36 Discovery Responses (30 days)' },
  rule59_28: { days: 28, label: 'FRCP 59(e) Motion to Alter/Amend Judgment (28 days)' },
  appeal_30: { days: 30, label: 'FRAP 4(a)(1)(A) Civil Notice of Appeal (30 days)' },
  appeal_us_party_60: { days: 60, label: 'FRAP 4(a)(1)(B) Civil Notice of Appeal — US Party (60 days)' },
  tro_14: { days: 14, label: 'FRCP 65(b)(2) Temporary Restraining Order Max Duration (14 days)' }
};

function calcFrcpDeadline(params: Record<string, unknown>): LegalCalculatorResult {
  const triggerStr = str(params.trigger_date) || str(params.start_date);
  const triggerDate = parseIsoUtc(triggerStr);
  const presetKey = str(params.rule_preset).toLowerCase();
  const preset = FRCP_PRESET_DAYS[presetKey];
  const baseDays = num(params.days) ?? preset?.days;
  const serviceMethod = (str(params.service_method) || 'personal_or_ecf').toLowerCase();
  const direction = str(params.direction).toLowerCase() === 'backward' ? 'backward' : 'forward';

  if (!triggerDate || baseDays === undefined || baseDays < 0) {
    return {
      calculator: 'frcp_deadline_calculator',
      name: 'FRCP Rule 6(a) Court Deadline Calculator',
      score: 'INCOMPLETE',
      riskLevel: 'high',
      interpretation:
        'Provide trigger_date (YYYY-MM-DD) and either days or rule_preset (e.g., answer_21, removal_30, discovery_30, appeal_30).',
      recommendedAction: 'Supply exact trigger date and rule day count to calculate a verified deadline.',
      breakdown: ['Missing required parameter: trigger_date (YYYY-MM-DD) or days/rule_preset.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const addThreeMail =
    serviceMethod === 'mail' ||
    serviceMethod === 'frcp_6d_mail' ||
    bool(params.add_3_days_mail) === true;

  // Step 1: Exclude trigger day (FRCP 6(a)(1)(A)), count calendar days (FRCP 6(a)(1)(B))
  const stepSign = direction === 'backward' ? -1 : 1;
  const rawDays = Math.round(baseDays) + (addThreeMail && direction === 'forward' ? 3 : 0);
  const cur = new Date(triggerDate.getTime() + stepSign * rawDays * 86400000);
  const rawIso = fmtIsoDate(cur);

  const breakdown: string[] = [
    `Trigger Date (Day 0, excluded per FRCP 6(a)(1)(A)): ${triggerStr}`,
    `Rule Basis: ${preset ? preset.label : `${Math.round(baseDays)} calendar days`}`
  ];
  if (addThreeMail && direction === 'forward') {
    breakdown.push('FRCP 6(d) Mail/Alternative Service Extension: +3 calendar days (note: ECF does NOT add 3 days since Dec 2016)');
  }
  breakdown.push(`Raw Calendar Date: ${rawIso}`);

  // Step 2: Roll forward (or backward if counting backward) past weekends & federal holidays (FRCP 6(a)(1)(C))
  const holidaysCache = new Map<number, Map<string, string>>();
  const getHol = (y: number) => {
    if (!holidaysCache.has(y)) holidaysCache.set(y, getFederalHolidaysForYear(y));
    return holidaysCache.get(y)!;
  };

  let shifted = false;
  while (true) {
    const iso = fmtIsoDate(cur);
    const dow = cur.getUTCDay();
    const holidayName = getHol(cur.getUTCFullYear()).get(iso);
    if (dow === 0 || dow === 6 || holidayName) {
      const reason = holidayName
        ? `Federal Holiday (${holidayName})`
        : dow === 6
          ? 'Saturday'
          : 'Sunday';
      breakdown.push(`Rolled past ${iso} (${reason}) per FRCP 6(a)(1)(C)`);
      cur.setUTCDate(cur.getUTCDate() + stepSign);
      shifted = true;
    } else {
      break;
    }
  }

  const finalIso = fmtIsoDate(cur);
  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const finalLabel = `${finalIso} (${weekdayNames[cur.getUTCDay()]})`;
  if (!shifted) {
    breakdown.push(`Falls on a regular court business day: ${finalLabel}`);
  } else {
    breakdown.push(`Adjusted Filing Deadline: ${finalLabel}`);
  }

  const today = new Date();
  const daysUntil = Math.ceil((cur.getTime() - Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())) / 86400000);
  const riskLevel =
    daysUntil <= 7 ? 'critical' : daysUntil <= 21 ? 'high' : daysUntil <= 45 ? 'moderate' : 'low';

  return {
    calculator: 'frcp_deadline_calculator',
    name: 'FRCP Rule 6(a) Court Deadline Calculator',
    score: finalIso,
    riskLevel,
    interpretation: `Computed deadline is ${finalLabel} (${rawDays} total calendar days from ${triggerStr}${shifted ? ', rolled past weekend/federal holiday' : ''}).`,
    recommendedAction:
      'Calendar internal reminders 7 days and 2 days prior; verify local district/state court holidays and judge standing orders.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcContractRisk(params: Record<string, unknown>): LegalCalculatorResult {
  const weights: Array<{ key: string; label: string; points: number }> = [
    { key: 'uncapped_liability', label: 'No overall liability cap / unlimited liability', points: 22 },
    { key: 'no_consequential_waiver', label: 'No exclusion of consequential / indirect damages', points: 14 },
    { key: 'uncapped_broad_indemnity', label: 'Uncapped or one-sided broad indemnification', points: 18 },
    { key: 'broad_ip_assignment', label: 'Assignment of pre-existing / background IP', points: 15 },
    { key: 'unilateral_modification', label: 'Unilateral right to modify terms or pricing without consent', points: 10 },
    { key: 'auto_renewal_trap', label: 'Auto-renewal with >30-day notice window or no termination for convenience', points: 7 },
    { key: 'unfavorable_arbitration_venue', label: 'Distant foreign venue / one-sided arbitration / fee-shifting', points: 6 },
    { key: 'overbroad_non_compete', label: 'Overbroad non-compete or customer non-solicit restriction', points: 8 },
    { key: 'weak_data_security_breach_terms', label: 'Missing data privacy / breach notification obligations', points: 6 },
    { key: 'personal_guarantee_or_cognovit', label: 'Personal guarantee or confession-of-judgment clause', points: 18 }
  ];

  let evaluatedCount = 0;
  let totalPoints = 0;
  const breakdown: string[] = [];

  for (const w of weights) {
    const val = bool(params[w.key]);
    if (val !== undefined) {
      evaluatedCount++;
      if (val) {
        totalPoints += w.points;
        breakdown.push(`[+${w.points}] HIGH RISK: ${w.label}`);
      } else {
        breakdown.push(`[+0] OK: ${w.label} not present`);
      }
    }
  }

  const capMonths = num(params.liability_cap_months_of_fees);
  if (capMonths !== undefined) {
    evaluatedCount++;
    if (capMonths < 6) {
      totalPoints += 8;
      breakdown.push(`[+8] Low liability cap (${capMonths} months fees — market norm is typically 12 months)`);
    } else {
      breakdown.push(`[+0] Liability cap is ${capMonths} months of fees`);
    }
  }

  // Safety guard: never return false "Low Risk" when LLM passes empty or unrecognized keys
  if (evaluatedCount === 0) {
    return {
      calculator: 'contract_risk_scorer',
      name: 'Commercial Contract Risk Scorer',
      score: 'INCOMPLETE',
      maxScore: 100,
      riskLevel: 'high',
      interpretation:
        'No recognized contract risk criteria were supplied. Supply boolean flags (e.g., uncapped_liability, uncapped_broad_indemnity, no_consequential_waiver, broad_ip_assignment, auto_renewal_trap).',
      recommendedAction: 'Audit the contract text clause-by-clause and supply concrete boolean risk flags.',
      breakdown: ['0 recognized clause flags provided — cannot declare contract low risk.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const score = Math.min(100, totalPoints);
  const riskLevel =
    score >= 55 ? 'critical' : score >= 32 ? 'high' : score >= 15 ? 'moderate' : 'low';

  return {
    calculator: 'contract_risk_scorer',
    name: 'Commercial Contract Risk Scorer',
    score: `${score}/100`,
    maxScore: 100,
    riskLevel,
    interpretation:
      riskLevel === 'critical'
        ? `Critical commercial exposure (${score}/100) — major structural redlines required before signature.`
        : riskLevel === 'high'
          ? `High commercial risk (${score}/100) — negotiate liability, indemnity, or IP protections.`
          : riskLevel === 'moderate'
            ? `Moderate risk (${score}/100) — targeted commercial fallback language recommended.`
            : `Low-to-standard commercial risk (${score}/100) across ${evaluatedCount} evaluated clause pillar(s).`,
    recommendedAction:
      riskLevel === 'critical' || riskLevel === 'high'
        ? 'Prepare a clause-by-clause redline table with balanced fallback language and escalate to counsel before executing.'
        : 'Confirm business terms, schedules, and governing state statutory rules before execution.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcDiversityJurisdiction(params: Record<string, unknown>): LegalCalculatorResult {
  const plaintiffs = strArray(params.plaintiff_states).map((s) => s.toUpperCase());
  const defendants = strArray(params.defendant_states).map((s) => s.toUpperCase());
  const amount = num(params.amount_in_controversy);
  const isRemoval = bool(params.is_removal) === true;
  const forumState = str(params.forum_state).toUpperCase();
  const hasLlcOrPartnership = bool(params.includes_llc_or_partnership) === true;

  if (plaintiffs.length === 0 || defendants.length === 0 || amount === undefined) {
    return {
      calculator: 'diversity_jurisdiction_check',
      name: '28 U.S.C. § 1332 Federal Diversity Jurisdiction Check',
      score: 'INCOMPLETE',
      riskLevel: 'high',
      interpretation:
        'Provide plaintiff_states (array), defendant_states (array — include BOTH state of incorporation and principal place of business for corporations), and amount_in_controversy.',
      recommendedAction: 'Confirm complete party citizenships and good-faith amount in controversy.',
      breakdown: ['Missing plaintiff_states, defendant_states, or amount_in_controversy.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const pSet = new Set(plaintiffs);
  const overlap = defendants.filter((d) => pSet.has(d));
  const completeDiversity = overlap.length === 0;
  // Statutory text: "exceeds the sum or value of $75,000, exclusive of interest and costs" — EXACT $75,000 FAILS!
  const amountSatisfied = amount > 75000;
  const forumDefendantBar =
    isRemoval && Boolean(forumState) && defendants.includes(forumState);

  const breakdown: string[] = [
    `Plaintiff citizenship(s): ${plaintiffs.join(', ')}`,
    `Defendant citizenship(s): ${defendants.join(', ')}`,
    completeDiversity
      ? 'Complete Diversity (Strawbridge v. Curtiss): SATISFIED (no shared state citizenship)'
      : `Complete Diversity: FAILED — shared citizenship in ${Array.from(new Set(overlap)).join(', ')}`,
    amountSatisfied
      ? `Amount in Controversy ($${amount.toLocaleString()}): SATISFIED (strictly exceeds $75,000)`
      : `Amount in Controversy ($${amount.toLocaleString()}): FAILED — 28 U.S.C. § 1332(a) requires STRICTLY MORE THAN $75,000 (exact $75,000 is insufficient!)`
  ];

  if (hasLlcOrPartnership) {
    breakdown.push(
      'LLC / PARTNERSHIP WARNING (Carden v. Arkoma): An LLC or partnership shares the citizenship of EVERY member/partner (including sub-tier LLC members), NOT merely its state of formation or HQ!'
    );
  }
  if (forumDefendantBar) {
    breakdown.push(
      `FORUM-DEFENDANT RULE BAR (28 U.S.C. § 1441(b)(2)): Removal based solely on diversity is barred because a properly joined and served defendant is a citizen of the forum state (${forumState}).`
    );
  } else {
    breakdown.push(
      'REMOVAL CAVEAT — FORUM-DEFENDANT RULE (28 U.S.C. § 1441(b)(2)): Even where complete diversity and >$75,000 exist, a properly joined and served home-state defendant sued in its own state court CANNOT remove to federal court solely on diversity.'
    );
  }

  const passes = completeDiversity && amountSatisfied && !forumDefendantBar;

  return {
    calculator: 'diversity_jurisdiction_check',
    name: '28 U.S.C. § 1332 Federal Diversity Jurisdiction Check',
    score: passes ? 'DIVERSITY SATISFIED' : 'NO FEDERAL DIVERSITY',
    riskLevel: passes ? (hasLlcOrPartnership ? 'moderate' : 'low') : 'high',
    interpretation: passes
      ? 'Complete diversity and the > $75,000 amount-in-controversy threshold appear satisfied (verify LLC member citizenships if applicable).'
      : 'Federal diversity jurisdiction (or diversity removal) fails under 28 U.S.C. § 1332 / § 1441(b)(2).',
    recommendedAction: passes
      ? 'Verify corporate dual citizenship (inc. + PPB under § 1332(c)(1)), all LLC member citizenships, and 30-day removal window under § 1446(b).'
      : 'Evaluate federal-question jurisdiction (28 U.S.C. § 1331), CAFA (§ 1332(d)), or proceed in state court.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcDamagesAndInterest(params: Record<string, unknown>): LegalCalculatorResult {
  const principal = num(params.principal_damages);
  if (principal === undefined || principal < 0) {
    return {
      calculator: 'damages_and_interest_calculator',
      name: 'Damages, Prejudgment Interest & Comparative Fault Calculator',
      score: 'INCOMPLETE',
      riskLevel: 'moderate',
      interpretation: 'Provide principal_damages (number) and optional interest/fault parameters.',
      recommendedAction: 'Supply itemized principal damages to compute net recoverable exposure.',
      breakdown: ['Missing required parameter: principal_damages.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const mitigation = Math.max(0, num(params.mitigation_offset) ?? 0);
  const annualRatePct = Math.max(0, num(params.annual_interest_rate_pct) ?? 0);
  const daysElapsed = Math.max(0, num(params.days_elapsed) ?? 0);
  const compound = bool(params.compound_interest) === true;
  const multiplier = Math.max(1, num(params.statutory_multiplier) ?? 1);
  const plaintiffFaultPct = Math.max(0, Math.min(100, num(params.plaintiff_fault_pct) ?? 0));
  const stateCode = str(params.state_code).toUpperCase();
  const stateProfile = stateCode ? getCachedStateLawByCode(stateCode) : undefined;
  const faultRule = (str(params.comparative_fault_rule) ||
    stateProfile?.civilProcedure.comparativeFaultRule ||
    'pure_comparative') as ComparativeFaultRule;

  const netPrincipal = Math.max(0, principal - mitigation);
  const breakdown: string[] = [
    `Principal Damages: $${principal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  ];
  if (mitigation > 0) {
    breakdown.push(`Less Mitigation / Offset: -$${mitigation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }

  // Apply comparative/contributory fault
  let faultAdjusted = netPrincipal;
  let barred = false;
  if (plaintiffFaultPct > 0) {
    const ruleLabel = stateProfile
      ? `${faultRule} (auto-loaded from ${stateProfile.stateName} [[state:${stateProfile.stateCode.toLowerCase()}]])`
      : faultRule;
    if (faultRule === 'contributory') {
      faultAdjusted = 0;
      barred = true;
      breakdown.push(`Contributory Negligence Bar (${ruleLabel}): ${plaintiffFaultPct}% plaintiff fault -> TOTAL RECOVERY BAR ($0.00)`);
    } else if (faultRule === 'modified_50' && plaintiffFaultPct >= 50) {
      faultAdjusted = 0;
      barred = true;
      breakdown.push(`Modified Comparative Fault 50% Bar (${ruleLabel}): ${plaintiffFaultPct}% >= 50% -> RECOVERY BARRED ($0.00)`);
    } else if (faultRule === 'modified_51' && plaintiffFaultPct >= 51) {
      faultAdjusted = 0;
      barred = true;
      breakdown.push(`Modified Comparative Fault 51% Bar (${ruleLabel}): ${plaintiffFaultPct}% >= 51% -> RECOVERY BARRED ($0.00)`);
    } else {
      faultAdjusted = netPrincipal * (1 - plaintiffFaultPct / 100);
      breakdown.push(
        `Comparative Fault Reduction (${ruleLabel}): -${plaintiffFaultPct}% -> $${faultAdjusted.toFixed(2)}`
      );
    }
  }

  const multiplied = faultAdjusted * multiplier;
  if (multiplier > 1 && !barred) {
    breakdown.push(`Statutory Multiplier (${multiplier}x): $${multiplied.toFixed(2)}`);
  }

  let interest = 0;
  if (!barred && annualRatePct > 0 && daysElapsed > 0) {
    const years = daysElapsed / 365;
    interest = compound
      ? faultAdjusted * (Math.pow(1 + annualRatePct / 100, years) - 1)
      : faultAdjusted * (annualRatePct / 100) * years;
    breakdown.push(
      `Prejudgment Interest (${annualRatePct}% ${compound ? 'compound' : 'simple'} over ${daysElapsed} days): +$${interest.toFixed(2)}`
    );
  }

  const total = Number((multiplied + interest).toFixed(2));
  breakdown.push(`Estimated Net Recoverable Total: $${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

  return {
    calculator: 'damages_and_interest_calculator',
    name: 'Damages, Prejudgment Interest & Comparative Fault Calculator',
    score: `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    riskLevel: barred ? 'high' : total >= 100000 ? 'high' : total >= 25000 ? 'moderate' : 'low',
    interpretation: barred
      ? `Recovery is BARRED ($0.00) under ${faultRule} given ${plaintiffFaultPct}% plaintiff fault.`
      : `Estimated total recovery is $${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} after adjustments.`,
    recommendedAction:
      'Confirm statutory prejudgment interest rate, whether multipliers apply pre- or post-interest, and applicable state tort/contract caps.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcSolTracker(params: Record<string, unknown>): LegalCalculatorResult {
  const accrualStr = str(params.accrual_date);
  const accrualDate = parseIsoUtc(accrualStr);
  const years = num(params.limitation_years) ?? 0;
  const months = num(params.limitation_months) ?? 0;
  const extraDays = num(params.limitation_days) ?? 0;
  const tollingDays = Math.max(0, num(params.tolling_days) ?? 0);
  const stateCode = str(params.state_code).toUpperCase();
  const stateProfile = stateCode ? getCachedStateLawByCode(stateCode) : undefined;

  if (!accrualDate || (years <= 0 && months <= 0 && extraDays <= 0)) {
    return {
      calculator: 'sol_tracker_calculator',
      name: 'Statute of Limitations Tracker',
      score: 'INCOMPLETE',
      riskLevel: 'high',
      interpretation:
        'Provide accrual_date (YYYY-MM-DD) and limitation_years (or limitation_months/limitation_days).',
      recommendedAction: 'Confirm accrual date and exact statutory limitation period for the governing state.',
      breakdown: ['Missing required parameter: accrual_date or limitation period.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const exp = new Date(
    Date.UTC(
      accrualDate.getUTCFullYear() + Math.floor(years),
      accrualDate.getUTCMonth() + Math.round((years % 1) * 12) + Math.round(months),
      accrualDate.getUTCDate() + Math.round(extraDays) + Math.round(tollingDays)
    )
  );
  const expIso = fmtIsoDate(exp);
  const refDateStr = str(params.reference_date);
  const refDate = (refDateStr ? parseIsoUtc(refDateStr) : null) ?? new Date();
  const refUtc = Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate());
  const daysRemaining = Math.ceil((exp.getTime() - refUtc) / 86400000);

  const riskLevel =
    daysRemaining <= 30 ? 'critical' : daysRemaining <= 90 ? 'high' : daysRemaining <= 365 ? 'moderate' : 'low';

  const breakdown = [
    `Accrual Date: ${accrualStr}`,
    `Limitation Period: ${years}y ${months}m ${extraDays}d${tollingDays ? ` (+${tollingDays} tolling days)` : ''}`,
    `Estimated Expiration Date: ${expIso}`,
    daysRemaining < 0
      ? `STATUS: EXPIRED ${Math.abs(daysRemaining)} day(s) ago — check discovery rule / equitable tolling / borrowing statutes immediately!`
      : `Days Remaining: ${daysRemaining} day(s)`
  ];
  if (stateProfile) {
    breakdown.push(
      `${stateProfile.stateName} Reference Baselines [[state:${stateProfile.stateCode.toLowerCase()}]]: Written Contract=${stateProfile.statutesOfLimitations.writtenContract} | Personal Injury=${stateProfile.statutesOfLimitations.personalInjury} | Fraud=${stateProfile.statutesOfLimitations.fraud}`
    );
  }

  return {
    calculator: 'sol_tracker_calculator',
    name: 'Statute of Limitations Tracker',
    score: daysRemaining < 0 ? `EXPIRED (${expIso})` : `${expIso} (${daysRemaining}d left)`,
    riskLevel,
    interpretation:
      daysRemaining < 0
        ? `Estimated limitations period expired on ${expIso}. Unless a tolling or discovery-rule exception applies, the claim may be time-barred.`
        : daysRemaining <= 30
          ? `CRITICAL: Only ${daysRemaining} day(s) remaining until ${expIso}. File or obtain a written tolling agreement immediately.`
          : `Estimated expiration is ${expIso} (${daysRemaining} days remaining).`,
    recommendedAction:
      'Verify exact accrual trigger, shorter government-tort notice rules (often 60–180 days!), contractual shortening clauses, and state borrowing statutes.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcDiscoveryProportionality(params: Record<string, unknown>): LegalCalculatorResult {
  const docCount = num(params.estimated_doc_count);
  const stakes = num(params.amount_in_controversy);
  const costPerDoc = num(params.review_cost_per_doc) ?? 1.25;
  const centrality = (str(params.issue_centrality) || 'moderate').toLowerCase();

  if (docCount === undefined || stakes === undefined || stakes <= 0) {
    return {
      calculator: 'discovery_proportionality_scorer',
      name: 'FRCP 26(b)(1) Discovery Proportionality Scorer',
      score: 'INCOMPLETE',
      riskLevel: 'moderate',
      interpretation: 'Provide estimated_doc_count and amount_in_controversy (> 0).',
      recommendedAction: 'Estimate custodian document volume and claim stakes to assess FRCP 26(b)(1) proportionality.',
      breakdown: ['Missing estimated_doc_count or amount_in_controversy.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const estCost = docCount * costPerDoc;
  const ratioPct = (estCost / stakes) * 100;
  const riskLevel =
    ratioPct >= 35 ? 'critical' : ratioPct >= 15 ? 'high' : ratioPct >= 5 ? 'moderate' : 'low';

  return {
    calculator: 'discovery_proportionality_scorer',
    name: 'FRCP 26(b)(1) Discovery Proportionality Scorer',
    score: `${ratioPct.toFixed(1)}% of stakes`,
    riskLevel,
    interpretation:
      ratioPct >= 15
        ? `Strong FRCP 26(b)(1) undue-burden / disproportionality argument: estimated ESI review ($${estCost.toLocaleString()}) equals ${ratioPct.toFixed(1)}% of the $${stakes.toLocaleString()} stakes.`
        : `Likely proportional (${ratioPct.toFixed(1)}% of stakes); focus on targeted custodians, date windows, and search terms.`,
    recommendedAction:
      'Propose phased discovery, custodian caps, narrowed date ranges, and TAR/keyword hit reports during the FRCP 26(f) meet-and-confer.',
    breakdown: [
      `Estimated Document Volume: ${docCount.toLocaleString()} docs`,
      `Estimated Review/Hosting Cost (@ $${costPerDoc.toFixed(2)}/doc): $${estCost.toLocaleString()}`,
      `Amount in Controversy: $${stakes.toLocaleString()}`,
      `Cost-to-Stakes Ratio: ${ratioPct.toFixed(1)}% (Centrality: ${centrality})`
    ],
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcHearsayTriage(params: Record<string, unknown>): LegalCalculatorResult {
  const outOfCourt = bool(params.out_of_court_statement);
  const offeredForTruth = bool(params.offered_for_truth);
  const opposingParty = bool(params.opposing_party_statement) === true;
  const businessRecord = bool(params.business_record_803_6) === true;
  const presentSenseOrExcited = bool(params.present_sense_or_excited_803_1_2) === true;
  const stateOfMind = bool(params.state_of_mind_803_3) === true;
  const declarantUnavailable = bool(params.declarant_unavailable_804) === true;
  const formerTestimonyOrAgainstInterest = bool(params.former_testimony_or_against_interest_804) === true;
  const criminalTestimonial = bool(params.criminal_testimonial_statement) === true;

  if (outOfCourt === undefined || offeredForTruth === undefined) {
    return {
      calculator: 'hearsay_triage_tree',
      name: 'FRE 801–807 Hearsay Admissibility Tree',
      score: 'INCOMPLETE',
      riskLevel: 'moderate',
      interpretation: 'Provide out_of_court_statement (boolean) and offered_for_truth (boolean).',
      recommendedAction: 'Specify whether the statement was made outside current testimony and offered for its truth.',
      breakdown: ['Missing out_of_court_statement or offered_for_truth.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const breakdown: string[] = [
    `Out-of-court statement (FRE 801(c)(1)): ${outOfCourt ? 'Yes' : 'No'}`,
    `Offered for truth of the matter asserted (FRE 801(c)(2)): ${offeredForTruth ? 'Yes' : 'No'}`
  ];

  if (!outOfCourt || !offeredForTruth) {
    breakdown.push('Result: NOT HEARSAY under FRE 801(c) (e.g., verbal act, effect on listener, notice, or impeachment).');
    return {
      calculator: 'hearsay_triage_tree',
      name: 'FRE 801–807 Hearsay Admissibility Tree',
      score: 'NOT HEARSAY (FRE 801(c))',
      riskLevel: 'low',
      interpretation: 'Likely NOT hearsay — check relevance (FRE 401/403) and authentication (FRE 901).',
      recommendedAction: 'Prepare a limiting-instruction proffer explaining the non-truth purpose.',
      breakdown,
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  if (criminalTestimonial) {
    breakdown.push('SIXTH AMENDMENT CONFRONTATION CLAUSE BAR (Crawford v. Washington): Testimonial hearsay against a criminal defendant is inadmissible unless declarant is unavailable AND defendant had prior opportunity to cross-examine.');
    return {
      calculator: 'hearsay_triage_tree',
      name: 'FRE 801–807 Hearsay Admissibility Tree',
      score: 'CONFRONTATION CLAUSE RISK',
      riskLevel: 'critical',
      interpretation: 'High likelihood of Sixth Amendment Confrontation Clause exclusion under Crawford.',
      recommendedAction: 'Raise timely Confrontation Clause objection or secure live witness testimony.',
      breakdown,
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  if (opposingParty) {
    breakdown.push('FRE 801(d)(2) Opposing Party Statement: Defined as NOT HEARSAY (including authorized agent/employee within scope).');
    return {
      calculator: 'hearsay_triage_tree',
      name: 'FRE 801–807 Hearsay Admissibility Tree',
      score: 'ADMISSIBLE EXCLUSION (FRE 801(d)(2))',
      riskLevel: 'low',
      interpretation: 'Admissible non-hearsay as an opposing party statement under FRE 801(d)(2).',
      recommendedAction: 'Establish speaker identity/agency foundation under FRE 901.',
      breakdown,
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const exceptions: string[] = [];
  if (businessRecord) exceptions.push('FRE 803(6) Records of Regularly Conducted Activity (needs custodian/902(11) cert)');
  if (presentSenseOrExcited) exceptions.push('FRE 803(1)/(2) Present Sense Impression or Excited Utterance');
  if (stateOfMind) exceptions.push('FRE 803(3) Then-Existing Mental, Emotional, or Physical Condition');
  if (declarantUnavailable && formerTestimonyOrAgainstInterest) {
    exceptions.push('FRE 804(b)(1)/(3) Former Testimony or Statement Against Interest (declarant unavailable)');
  }

  if (exceptions.length > 0) {
    breakdown.push(...exceptions.map((e) => `Exception matched: ${e}`));
    return {
      calculator: 'hearsay_triage_tree',
      name: 'FRE 801–807 Hearsay Admissibility Tree',
      score: 'HEARSAY — EXCEPTION APPLIES',
      riskLevel: 'moderate',
      interpretation: `Statement is hearsay under FRE 802, but ${exceptions.length} exception path(s) apply. Check for double hearsay (FRE 805)!`,
      recommendedAction: 'Lay exact foundational elements (e.g., FRE 902(11) certification for business records) and audit each nested layer under FRE 805.',
      breakdown,
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  breakdown.push('No standard FRE 801(d)/803/804 pathway matched — presumptive exclusion under FRE 802 (only narrow FRE 807 residual exception remains).');
  return {
    calculator: 'hearsay_triage_tree',
    name: 'FRE 801–807 Hearsay Admissibility Tree',
    score: 'PRESUMPTIVELY INADMISSIBLE (FRE 802)',
    riskLevel: 'high',
    interpretation: 'Presumptively inadmissible hearsay under FRE 802 unless a non-truth purpose or live witness testimony is secured.',
    recommendedAction: 'Subpoena the declarant for live testimony, identify an alternative non-hearsay purpose, or move in limine to exclude.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcFairUse(params: Record<string, unknown>): LegalCalculatorResult {
  const transformative = bool(params.highly_transformative);
  const commercial = bool(params.commercial_use);
  const factualWork = bool(params.factual_or_published_work);
  const amountSmall = bool(params.small_portion_no_heart_of_work);
  const marketSubstitution = bool(params.substitutes_in_primary_or_licensing_market);

  if (transformative === undefined && marketSubstitution === undefined && commercial === undefined) {
    return {
      calculator: 'fair_use_four_factor_matrix',
      name: '17 U.S.C. § 107 Copyright Fair Use 4-Factor Matrix',
      score: 'INCOMPLETE',
      riskLevel: 'moderate',
      interpretation: 'Supply boolean indicators for the 4 statutory fair use factors.',
      recommendedAction: 'Assess purpose/transformativeness, commerciality, nature, amount, and market substitution.',
      breakdown: ['Missing fair use factor booleans.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  let favorScore = 50; // 0 = strong infringement risk, 100 = strong fair use
  const breakdown: string[] = [];

  if (transformative === true) {
    favorScore += 22;
    breakdown.push('Factor 1 (Purpose — Campbell/Warhol): [+22] Distinct/transformative purpose favors fair use.');
  } else if (transformative === false) {
    favorScore -= 18;
    breakdown.push('Factor 1 (Purpose — Warhol v. Goldsmith): [-18] Same/similar purpose weighs heavily against fair use.');
  }
  if (commercial === true) {
    favorScore -= 12;
    breakdown.push('Factor 1 (Commerciality): [-12] Commercial exploitation weighs against fair use (especially if non-transformative).');
  } else if (commercial === false) {
    favorScore += 8;
    breakdown.push('Factor 1 (Non-Commercial/Educational): [+8] Non-commercial context favors fair use.');
  }
  if (factualWork === true) {
    favorScore += 8;
    breakdown.push('Factor 2 (Nature): [+8] Published/factual source receives thinner protection.');
  } else if (factualWork === false) {
    favorScore -= 8;
    breakdown.push('Factor 2 (Nature): [-8] Creative or unpublished source weighs against fair use.');
  }
  if (amountSmall === true) {
    favorScore += 12;
    breakdown.push('Factor 3 (Amount): [+12] Limited excerpt proportionate to purpose.');
  } else if (amountSmall === false) {
    favorScore -= 14;
    breakdown.push('Factor 3 (Amount): [-14] Whole work or "heart of the work" weighs against fair use.');
  }
  if (marketSubstitution === true) {
    favorScore -= 28;
    breakdown.push('Factor 4 (Market Effect — Single Most Important Factor): [-28] Competes as market substitute or harms active licensing market.');
  } else if (marketSubstitution === false) {
    favorScore += 18;
    breakdown.push('Factor 4 (Market Effect): [+18] No plausible market substitution or licensing harm.');
  }

  favorScore = Math.max(0, Math.min(100, favorScore));
  const riskLevel =
    favorScore <= 30 ? 'critical' : favorScore <= 50 ? 'high' : favorScore <= 70 ? 'moderate' : 'low';

  return {
    calculator: 'fair_use_four_factor_matrix',
    name: '17 U.S.C. § 107 Copyright Fair Use 4-Factor Matrix',
    score: `${favorScore}/100 Fair-Use Strength`,
    maxScore: 100,
    riskLevel,
    interpretation:
      riskLevel === 'low'
        ? 'Strong fair-use posture across the 4 statutory factors (still fact-intensive affirmative defense).'
        : riskLevel === 'moderate'
          ? 'Mixed / contested fair-use posture — high litigation uncertainty.'
          : 'High copyright infringement risk — fair use defense is weak under Factor 1 (Warhol) and/or Factor 4.',
    recommendedAction:
      riskLevel === 'low'
        ? 'Document transformative commentary/criticism rationale and minimize copied portion.'
        : 'Obtain a license, replace with public-domain/original material, or seek IP counsel opinion before publication.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcWorkerClassification(params: Record<string, unknown>): LegalCalculatorResult {
  const controlsScheduleMethods = bool(params.company_controls_schedule_and_methods);
  const coreBusinessWork = bool(params.work_is_core_to_company_business);
  const independentBusiness = bool(params.worker_has_independent_business_and_clients);
  const companyTools = bool(params.company_provides_tools_and_expenses);
  const indefiniteTerm = bool(params.indefinite_or_exclusive_relationship);
  const stateCode = str(params.state_code).toUpperCase();
  const stateProfile = stateCode ? getCachedStateLawByCode(stateCode) : undefined;
  const usesAbc =
    stateProfile?.contractsAndEmployment.workerClassificationStandard === 'abc_test' ||
    ['CA', 'MA', 'NJ'].includes(stateCode);

  const inputs = [
    controlsScheduleMethods,
    coreBusinessWork,
    independentBusiness,
    companyTools,
    indefiniteTerm
  ].filter((x) => x !== undefined);

  if (inputs.length === 0) {
    return {
      calculator: 'worker_classification_check',
      name: 'FLSA / IRS / State ABC Worker Classification Screener',
      score: 'INCOMPLETE',
      riskLevel: 'high',
      interpretation:
        'Provide boolean control/independence criteria (e.g., company_controls_schedule_and_methods, work_is_core_to_company_business, worker_has_independent_business_and_clients).',
      recommendedAction: 'Evaluate all behavioral, financial, and state ABC-test prongs.',
      breakdown: ['No classification criteria supplied.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  let empPoints = 0;
  const breakdown: string[] = [];

  if (controlsScheduleMethods === true) {
    empPoints += 30;
    breakdown.push('[+30] Behavioral Control (Prong A fail): Company directs schedule/methods.');
  }
  if (coreBusinessWork === true) {
    empPoints += 25;
    breakdown.push('[+25] Integral to Business (Prong B fail): Work is within company’s usual course of business.');
  }
  if (independentBusiness === false) {
    empPoints += 20;
    breakdown.push('[+20] Economic Dependence (Prong C fail): Worker lacks independent trade/multiple clients.');
  }
  if (companyTools === true) {
    empPoints += 12;
    breakdown.push('[+12] Financial Control: Company supplies primary equipment/expenses.');
  }
  if (indefiniteTerm === true) {
    empPoints += 13;
    breakdown.push('[+13] Permanency: Ongoing/indefinite exclusive relationship.');
  }

  // Strict ABC test failure check
  const abcFail =
    usesAbc &&
    (controlsScheduleMethods === true || coreBusinessWork === true || independentBusiness === false);
  if (usesAbc) {
    breakdown.push(
      `STRICT STATE ABC TEST APPLIES (${stateProfile?.stateName ?? stateCode}): Presumed EMPLOYEE unless company proves ALL THREE prongs (A: free from control, B: outside usual course of business, C: independently established trade).`
    );
    if (abcFail) empPoints = Math.max(empPoints, 85);
  }

  const score = Math.min(100, empPoints);
  const riskLevel =
    score >= 70 ? 'critical' : score >= 45 ? 'high' : score >= 25 ? 'moderate' : 'low';

  return {
    calculator: 'worker_classification_check',
    name: 'FLSA / IRS / State ABC Worker Classification Screener',
    score: `${score}/100 Misclassification Risk`,
    maxScore: 100,
    riskLevel,
    interpretation: abcFail
      ? `CRITICAL MISCLASSIFICATION RISK under ${stateProfile?.stateName ?? stateCode}'s strict ABC Test — worker is presumptively an Employee (W-2).`
      : riskLevel === 'high' || riskLevel === 'critical'
        ? `High risk (${score}/100) that federal FLSA/IRS or state agencies would reclassify this worker as a W-2 employee.`
        : `Lower misclassification risk (${score}/100), provided the written contract matches actual day-to-day autonomy.`,
    recommendedAction:
      riskLevel === 'critical' || riskLevel === 'high'
        ? 'Strongly evaluate W-2 onboarding or restructure scope/autonomy with employment counsel (note: contract labels alone do not control).'
        : 'Maintain evidence of independent business entity, own tools, non-exclusivity, and project-based deliverables.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function calcSettlementNetRecovery(params: Record<string, unknown>): LegalCalculatorResult {
  const winProbPct = num(params.win_probability_pct);
  const expectedVerdict = num(params.expected_verdict);
  const settlementOffer = num(params.settlement_offer);
  const contingencyPct = num(params.contingency_fee_pct) ?? 0;
  const hourlyFees = num(params.estimated_hourly_fees) ?? 0;
  const litCosts = num(params.litigation_costs) ?? 0;
  const liens = num(params.liens_or_subrogation) ?? 0;

  if (winProbPct === undefined || expectedVerdict === undefined || settlementOffer === undefined) {
    return {
      calculator: 'settlement_net_recovery_calculator',
      name: 'Litigation Expected Value (EV) vs. Settlement Net Recovery',
      score: 'INCOMPLETE',
      riskLevel: 'moderate',
      interpretation:
        'Provide win_probability_pct (0–100), expected_verdict, and settlement_offer.',
      recommendedAction: 'Supply probability, expected verdict, fee structure, and offer to compare net BATNA.',
      breakdown: ['Missing win_probability_pct, expected_verdict, or settlement_offer.'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const p = Math.max(0, Math.min(100, winProbPct)) / 100;
  const grossEv = p * expectedVerdict;
  const trialFees = contingencyPct > 0 ? grossEv * (contingencyPct / 100) : hourlyFees;
  const netTrialEv = grossEv - trialFees - litCosts - p * liens;

  const settleFees =
    contingencyPct > 0 ? settlementOffer * (contingencyPct / 100) : hourlyFees * 0.25;
  const netSettlement = settlementOffer - settleFees - liens;
  const delta = netSettlement - netTrialEv;

  return {
    calculator: 'settlement_net_recovery_calculator',
    name: 'Litigation Expected Value (EV) vs. Settlement Net Recovery',
    score:
      delta >= 0
        ? `Settlement +$${Math.round(delta).toLocaleString()} ahead`
        : `Trial EV +$${Math.round(Math.abs(delta)).toLocaleString()} ahead`,
    riskLevel: Math.abs(delta) < 10000 ? 'moderate' : 'low',
    interpretation:
      delta >= 0
        ? `Net settlement ($${Math.round(netSettlement).toLocaleString()}) exceeds risk-adjusted trial EV ($${Math.round(netTrialEv).toLocaleString()}) by $${Math.round(delta).toLocaleString()}, without trial delay/appeal risk.`
        : `Risk-adjusted trial EV ($${Math.round(netTrialEv).toLocaleString()}) exceeds current net settlement ($${Math.round(netSettlement).toLocaleString()}) by $${Math.round(Math.abs(delta)).toLocaleString()} — consider counteroffer.`,
    recommendedAction:
      'Factor in collectability, time value of money, fee-shifting exposure, tax treatment of settlement categories, and emotional/business disruption.',
    breakdown: [
      `Gross Trial EV (${winProbPct}% × $${expectedVerdict.toLocaleString()}): $${Math.round(grossEv).toLocaleString()}`,
      `Est. Trial Legal Fees & Costs (+ expected liens): -$${Math.round(trialFees + litCosts + p * liens).toLocaleString()}`,
      `Net Litigation Expected Value (BATNA): $${Math.round(netTrialEv).toLocaleString()}`,
      `Net Current Settlement Offer ($${settlementOffer.toLocaleString()} less fees/liens): $${Math.round(netSettlement).toLocaleString()}`
    ],
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

function parseIsoDate(raw: string): Date | null {
  const m = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function getCaliforniaStateHolidays(year: number): Map<string, string> {
  const map = getFederalHolidaysForYear(year);
  // Cesar Chavez Day (March 31, observed Monday if Sunday)
  const chavez = new Date(Date.UTC(year, 2, 31));
  if (chavez.getUTCDay() === 0) chavez.setUTCDate(chavez.getUTCDate() + 1);
  map.set(fmtIsoDate(chavez), 'Cesar Chavez Day (CA Judicial Holiday)');
  // Day After Thanksgiving (Friday after 4th Thursday in November)
  const nov1Dow = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  const firstThu = 1 + ((4 - nov1Dow + 7) % 7);
  const dayAfterThanksgiving = new Date(Date.UTC(year, 10, firstThu + 22));
  map.set(fmtIsoDate(dayAfterThanksgiving), 'Day After Thanksgiving (CA Judicial Holiday)');
  return map;
}

function addCourtDays(
  startDate: Date,
  count: number,
  direction: 'forward' | 'backward',
  holidayFn: (y: number) => Map<string, string>
): { date: Date; skipped: string[] } {
  const cur = new Date(startDate.getTime());
  const step = direction === 'backward' ? -1 : 1;
  const skipped: string[] = [];
  let remaining = Math.abs(Math.round(count));
  const holCache = new Map<number, Map<string, string>>();
  const getHol = (y: number) => {
    if (!holCache.has(y)) holCache.set(y, holidayFn(y));
    return holCache.get(y)!;
  };
  while (remaining > 0) {
    cur.setUTCDate(cur.getUTCDate() + step);
    const iso = fmtIsoDate(cur);
    const dow = cur.getUTCDay();
    const hol = getHol(cur.getUTCFullYear()).get(iso);
    if (dow === 0 || dow === 6 || hol) {
      if (hol) skipped.push(`${iso} (${hol})`);
      continue;
    }
    remaining--;
  }
  return { date: cur, skipped };
}

function rollBusinessDay(
  startDate: Date,
  direction: 'forward' | 'backward',
  holidayFn: (y: number) => Map<string, string>
): { date: Date; notes: string[] } {
  const cur = new Date(startDate.getTime());
  const step = direction === 'backward' ? -1 : 1;
  const notes: string[] = [];
  const holCache = new Map<number, Map<string, string>>();
  const getHol = (y: number) => {
    if (!holCache.has(y)) holCache.set(y, holidayFn(y));
    return holCache.get(y)!;
  };
  while (true) {
    const iso = fmtIsoDate(cur);
    const dow = cur.getUTCDay();
    const hol = getHol(cur.getUTCFullYear()).get(iso);
    if (dow === 0 || dow === 6 || hol) {
      notes.push(`Rolled past ${iso} (${hol || (dow === 6 ? 'Saturday' : 'Sunday')})`);
      cur.setUTCDate(cur.getUTCDate() + step);
    } else {
      break;
    }
  }
  return { date: cur, notes };
}

function calcStateCourtDeadline(params: Record<string, unknown>): LegalCalculatorResult {
  const stateCode = str(params.state_code || 'CA').toUpperCase();
  const triggerStr = str(params.trigger_date || params.service_date || params.hearing_date);
  const actionType = str(params.action_type || 'answer').toLowerCase();
  const serviceMethod = str(params.service_method || 'personal').toLowerCase();
  const customDays = num(params.days);
  const customDayType = str(params.day_type || '').toLowerCase();
  const direction = str(params.direction || (actionType.includes('motion') ? 'backward' : 'forward')).toLowerCase() === 'backward'
    ? 'backward'
    : 'forward';

  const triggerDate = parseIsoDate(triggerStr);
  if (!triggerDate) {
    return {
      calculator: 'state_court_deadline_calculator',
      name: 'State-Court Civil Procedure Deadline Calculator',
      score: 'INCOMPLETE',
      riskLevel: 'high',
      interpretation: 'Provide state_code (e.g., CA, TX, NY, FL, IL) and trigger_date (YYYY-MM-DD).',
      recommendedAction: 'Supply exact service or hearing date to compute the state-court deadline.',
      breakdown: ['Missing or invalid trigger_date (expected YYYY-MM-DD).'],
      disclaimer: CALC_DISCLAIMER,
      timestamp: new Date().toISOString()
    };
  }

  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const breakdown: string[] = [`Jurisdiction: ${stateCode} State Court | Trigger Date: ${triggerStr} | Service: ${serviceMethod}`];
  let computed: Date;
  let ruleCitation = '';

  if (stateCode === 'TX' && actionType === 'answer' && customDays === undefined) {
    // TRCP 99(b): 10:00 a.m. on the Monday next after the expiration of 20 days after service
    ruleCitation = 'Tex. R. Civ. P. 99(b) & 4';
    const base = new Date(triggerDate.getTime());
    base.setUTCDate(base.getUTCDate() + 20);
    breakdown.push(`20 calendar days after service (${triggerStr}): ${fmtIsoDate(base)}`);
    // Advance to the NEXT Monday after the 20th day (if day 20 itself is Monday, goes to following Monday!)
    const dow = base.getUTCDay();
    const daysToNextMon = dow === 1 ? 7 : (8 - dow) % 7 || 7;
    base.setUTCDate(base.getUTCDate() + daysToNextMon);
    breakdown.push(`Monday next after expiration of 20 days: ${fmtIsoDate(base)} at 10:00 AM`);
    const rolled = rollBusinessDay(base, 'forward', getFederalHolidaysForYear);
    computed = rolled.date;
    breakdown.push(...rolled.notes);
  } else if (stateCode === 'CA') {
    ruleCitation = 'Cal. Code Civ. Proc. §§ 12, 12a, 412.20, 1005, 1010.6, 1013';
    const isUd = actionType.includes('unlawful_detainer') || actionType.includes('ud_answer');
    const isMotionOpp = actionType.includes('opposition');
    const isMotionReply = actionType.includes('reply');
    const isMotionNotice =
      actionType.includes('motion_notice') ||
      (actionType.includes('motion') && !isMotionOpp && !isMotionReply) ||
      customDays === 16;
    const useCourtDays =
      customDayType === 'court' ||
      isUd ||
      isMotionNotice ||
      isMotionOpp ||
      isMotionReply;
    const baseDays =
      customDays ??
      (isUd
        ? 10
        : isMotionNotice
          ? 16
          : isMotionOpp
            ? 9
            : isMotionReply
              ? 5
              : 30);

    if (useCourtDays) {
      const res = addCourtDays(triggerDate, baseDays, direction, getCaliforniaStateHolidays);
      computed = res.date;
      breakdown.push(
        `Counted ${baseDays} California COURT days ${direction} (excluding weekends & CA judicial holidays) -> ${fmtIsoDate(computed)}`
      );
      if (res.skipped.length) breakdown.push(`Skipped CA holidays: ${res.skipped.join(', ')}`);
    } else {
      const raw = new Date(triggerDate.getTime());
      raw.setUTCDate(raw.getUTCDate() + (direction === 'backward' ? -baseDays : baseDays));
      breakdown.push(`Counted ${baseDays} calendar days ${direction} -> ${fmtIsoDate(raw)}`);
      computed = raw;
    }

    // Service extensions (CCP § 1013 / § 1010.6)
    if (serviceMethod === 'mail_out_of_state') {
      computed.setUTCDate(computed.getUTCDate() + (direction === 'backward' ? -10 : 10));
      breakdown.push(`+10 calendar days for out-of-state California mail service (CCP § 1013(a)) -> ${fmtIsoDate(computed)}`);
    } else if (serviceMethod === 'mail' || serviceMethod === 'mail_in_state') {
      computed.setUTCDate(computed.getUTCDate() + (direction === 'backward' ? -5 : 5));
      breakdown.push(`+5 calendar days for in-state California mail service (CCP § 1013(a)) -> ${fmtIsoDate(computed)}`);
    } else if (serviceMethod === 'electronic' || serviceMethod === 'eservice') {
      const ext = addCourtDays(computed, 2, direction, getCaliforniaStateHolidays);
      computed = ext.date;
      breakdown.push(`+2 California court days for electronic service (CCP § 1010.6(a)(3)(B)) -> ${fmtIsoDate(computed)}`);
    }
    const rolled = rollBusinessDay(computed, direction, getCaliforniaStateHolidays);
    computed = rolled.date;
    breakdown.push(...rolled.notes);
  } else {
    // NY, FL, IL, TX non-answer, or generic state
    const defaults: Record<string, { days: number; mailExtra: number; cite: string }> = {
      NY: {
        days: serviceMethod === 'personal' ? 20 : 30,
        mailExtra: 5,
        cite: 'N.Y. CPLR §§ 320, 2103(b)(2) & Gen. Constr. Law § 25-a'
      },
      FL: {
        days: 20,
        mailExtra: 5,
        cite: 'Fla. R. Civ. P. 1.140 & Fla. R. Gen. Prac. & Jud. Admin. 2.514'
      },
      IL: {
        days: 30,
        mailExtra: 4,
        cite: 'Ill. Sup. Ct. R. 181 & 5 ILCS 70/1.11'
      },
      TX: {
        days: 30,
        mailExtra: 3,
        cite: 'Tex. R. Civ. P. 4 & 21a(c)'
      }
    };
    const cfg = defaults[stateCode] ?? {
      days: 30,
      mailExtra: 3,
      cite: `${stateCode} Rules of Civil Procedure (verify local state rules & holidays)`
    };
    ruleCitation = cfg.cite;
    const baseDays = customDays ?? cfg.days;
    const extraMail = serviceMethod.includes('mail') ? cfg.mailExtra : 0;
    const total = baseDays + extraMail;
    const raw = new Date(triggerDate.getTime());
    raw.setUTCDate(raw.getUTCDate() + (direction === 'backward' ? -total : total));
    breakdown.push(
      `Base period: ${baseDays} calendar days${extraMail ? ` + ${extraMail} mail days` : ''} = ${total} days -> ${fmtIsoDate(raw)}`
    );
    const rolled = rollBusinessDay(raw, direction, getFederalHolidaysForYear);
    computed = rolled.date;
    breakdown.push(...rolled.notes);
    const st = getCachedStateLawByCode(stateCode);
    if (st) {
      breakdown.push(`State KB Reference (${st.stateName}): ${st.civilProcedure.standardAnswerDeadline}`);
    }
  }

  const finalIso = fmtIsoDate(computed);
  const finalLabel = `${finalIso} (${weekdayNames[computed.getUTCDay()]})`;
  const timeSuffix = stateCode === 'TX' && actionType === 'answer' ? ' at 10:00 AM' : '';

  return {
    calculator: 'state_court_deadline_calculator',
    name: `${stateCode} State-Court Deadline Calculator`,
    score: finalIso,
    riskLevel: 'high',
    interpretation: `Computed ${stateCode} state-court deadline is ${finalLabel}${timeSuffix} under ${ruleCitation}.`,
    recommendedAction:
      'Always verify county-specific local rules, state judicial holidays, and judge standing orders with counsel admitted in this state.',
    breakdown,
    disclaimer: CALC_DISCLAIMER,
    timestamp: new Date().toISOString()
  };
}

export const LEGAL_CALCULATOR_IDS: LegalCalculatorId[] = [
  'frcp_deadline_calculator',
  'state_court_deadline_calculator',
  'contract_risk_scorer',
  'diversity_jurisdiction_check',
  'damages_and_interest_calculator',
  'sol_tracker_calculator',
  'discovery_proportionality_scorer',
  'hearsay_triage_tree',
  'fair_use_four_factor_matrix',
  'worker_classification_check',
  'settlement_net_recovery_calculator'
];

export function runLegalCalculator(
  calculator: LegalCalculatorId,
  params: Record<string, unknown>
): LegalCalculatorResult {
  switch (calculator) {
    case 'frcp_deadline_calculator':
      return calcFrcpDeadline(params);
    case 'state_court_deadline_calculator':
      return calcStateCourtDeadline(params);
    case 'contract_risk_scorer':
      return calcContractRisk(params);
    case 'diversity_jurisdiction_check':
      return calcDiversityJurisdiction(params);
    case 'damages_and_interest_calculator':
      return calcDamagesAndInterest(params);
    case 'sol_tracker_calculator':
      return calcSolTracker(params);
    case 'discovery_proportionality_scorer':
      return calcDiscoveryProportionality(params);
    case 'hearsay_triage_tree':
      return calcHearsayTriage(params);
    case 'fair_use_four_factor_matrix':
      return calcFairUse(params);
    case 'worker_classification_check':
      return calcWorkerClassification(params);
    case 'settlement_net_recovery_calculator':
      return calcSettlementNetRecovery(params);
  }
}
