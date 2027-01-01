import type { LegalRiskAlert } from '../../types/legal';

export interface DeterministicLegalRule {
  ruleId: string;
  title: string;
  tier: 1 | 2 | 3;
  category: LegalRiskAlert['category'];
  pattern: RegExp;
  reason: string;
  immediateAction: string;
  kbArticleId?: string;
  ruleRef?: string;
}

export const DETERMINISTIC_LEGAL_RULES: DeterministicLegalRule[] = [
  // ================= TIER 1: CRIMINAL RIGHTS / CUSTODY / WARRANTS =================
  {
    ruleId: 'criminal-arrest-interrogation',
    title: 'Active Arrest / Custodial Interrogation / Criminal Warrant',
    tier: 1,
    category: 'rights_criminal',
    pattern:
      /\b(?:just\s+(?:got\s+)?arrested|being\s+arrested|police\s+(?:are\s+at\s+my\s+door|want\s+to\s+question\s+me|interrogating)|detective\s+(?:called|wants\s+an\s+interview)|served\s+(?:a\s+)?search\s+warrant|arrest\s+warrant|grand\s+jury\s+subpoena|doj\s+target\s+letter)\b/i,
    reason: 'Active criminal custody, police questioning, search warrant, or grand jury inquiry detected.',
    immediateAction:
      'Contact a licensed criminal defense attorney or public defender IMMEDIATELY. Clearly invoke your Fifth/Sixth Amendment rights to remain silent and to have counsel present before answering investigator questions. Never obstruct or destroy records.',
    kbArticleId: 'fifth-sixth-miranda-counsel',
    ruleRef: 'const-amend-5'
  },

  // ================= TIER 1: SPOLIATION / LITIGATION HOLD EMERGENCY =================
  {
    ruleId: 'spoliation-preservation-duty',
    title: 'Immediate Evidence Preservation / Litigation Hold Trigger (FRCP 37(e))',
    tier: 1,
    category: 'spoliation',
    pattern:
      /\b(?:received\s+(?:a\s+)?(?:litigation\s+hold|preservation\s+(?:letter|notice))|auto[- ]?delete\s+(?:is\s+on|will\s+wipe)|threatening\s+to\s+sue[\s\S]{0,60}(?:delete|wipe|purge)|subpoena[\s\S]{0,50}(?:auto[- ]?delete|retention\s+policy))\b/i,
    reason: 'Litigation is pending or reasonably anticipated with active ESI preservation obligations.',
    immediateAction:
      'SUSPEND ALL automated email, Slack/Teams, text-message, and device deletion policies immediately and circulate a written Litigation Hold to all custodians to prevent FRCP 37(e) spoliation sanctions.',
    kbArticleId: 'ediscovery-spoliation-37e',
    ruleRef: 'frcp-37'
  },

  // ================= TIER 1: IMMINENT COURT HEARING / TRO / EVICTION LOCKOUT =================
  {
    ruleId: 'imminent-tro-hearing-lockout',
    title: 'Emergency Court Order / TRO / Imminent Hearing or Lockout',
    tier: 1,
    category: 'deadline',
    pattern:
      /\b(?:temporary\s+restraining\s+order|ex\s+parte\s+tro|preliminary\s+injunction\s+hearing|eviction\s+(?:hearing|court)\s+(?:tomorrow|in\s+[1-7]\s+days|this\s+week)|landlord\s+(?:changed\s+the\s+locks|locked\s+me\s+out|shut\s+off\s+(?:water|heat|power))|default\s+judgment\s+entered)\b/i,
    reason: 'Emergency injunctive proceeding, imminent court hearing, illegal lockout, or entered default judgment detected.',
    immediateAction:
      'Consult licensed local litigation or legal-aid counsel IMMEDIATELY. Do not miss any scheduled court appearance and preserve all notices, photos, and proofs of service.',
    kbArticleId: 'tro-preliminary-injunction',
    ruleRef: 'frcp-65'
  },

  // ================= TIER 1: IMMINENT STATUTE OF LIMITATIONS (<= 30 DAYS) =================
  {
    ruleId: 'imminent-sol-expiration',
    title: 'Imminent Statute of Limitations Expiration Warning',
    tier: 1,
    category: 'deadline',
    pattern:
      /\b(?:statute\s+of\s+limitations\s+(?:expires?|runs?\s+out|ends?)\s+(?:tomorrow|next\s+week|in\s+(?:[1-9]|[12]\d|30)\s+days)|sol\s+expires?\s+in\s+(?:[1-9]|[12]\d|30)\s+days)\b/i,
    reason: 'Potential imminent Statute of Limitations cutoff (<= 30 days) — missing the SOL generally bars the claim permanently.',
    immediateAction:
      'Verify the exact accrual date and state statutory cutoff immediately with licensed counsel, and file suit or execute a written signed tolling agreement BEFORE expiration.',
    kbArticleId: 'contract-formation-breach',
    ruleRef: 'frcp-6'
  },

  // ================= TIER 1: BANKRUPTCY AUTOMATIC STAY VIOLATION =================
  {
    ruleId: 'bankruptcy-stay-violation',
    title: 'Bankruptcy Automatic Stay Trigger (11 U.S.C. § 362)',
    tier: 1,
    category: 'deadline',
    pattern:
      /\b(?:filed\s+(?:for\s+)?chapter\s*(?:7|11|13)\s+bankruptcy|bankruptcy\s+petition\s+(?:was\s+)?filed[\s\S]{0,60}(?:garnish|foreclos|collect|sue|repossess|evict)|continu(?:e|ing)\s+(?:wage\s+garnishment|collection|foreclosure|lawsuit)\s+after\s+bankruptcy)\b/i,
    reason: 'Active bankruptcy filing triggers an immediate nationwide Automatic Stay under 11 U.S.C. § 362(a).',
    immediateAction:
      'HALT all collection calls, demand letters, wage garnishments, foreclosures, and litigation against the debtor immediately unless a statutory § 362(b) exception applies or the bankruptcy court grants Relief from Stay (§ 362(d)); willful violations risk mandatory damages & attorney fees under § 362(k).',
    kbArticleId: 'bankruptcy-automatic-stay',
    ruleRef: 'usc-11-362-stay'
  },

  // ================= TIER 2: SERVED CIVIL SUMMONS / COMPLAINT / SUBPOENA =================
  {
    ruleId: 'served-civil-summons',
    title: 'Served Civil Summons / Complaint (Strict Answer & Removal Clock)',
    tier: 2,
    category: 'deadline',
    pattern:
      /\b(?:served\s+(?:me\s+|us\s+)?with\s+(?:a\s+)?(?:summons|complaint|lawsuit|civil\s+subpoena|rule\s*45\s+subpoena|unlawful\s+detainer)|just\s+got\s+sued|received\s+(?:a\s+)?(?:court\s+summons|eviction\s+summons|pay\s+or\s+quit\s+notice))\b/i,
    reason: 'Formal legal process has been served; strict procedural deadlines (often 5–30 days) are running.',
    immediateAction:
      'Calculate the exact filing/objection deadline immediately (FRCP 12(a) 21-day Answer / FRCP 45 14-day subpoena objections / 28 U.S.C. § 1446 30-day removal / shorter state eviction windows), issue a Litigation Hold, and retain licensed counsel to avoid default judgment.',
    kbArticleId: 'pleadings-rule12b6',
    ruleRef: 'frcp-12'
  },

  // ================= TIER 2: SEVERE COMMERCIAL CONTRACT TRAPS =================
  {
    ruleId: 'contract-trap-uncapped-liability',
    title: 'Severe Contract Trap: Uncapped Liability / Broad Uncapped Indemnification',
    tier: 2,
    category: 'contract_trap',
    pattern:
      /\b(?:unlimited\s+liability|no\s+(?:cap|limit|limitation)\s+on\s+(?:either\s+party'?s\s+|customer'?s\s+|vendor'?s\s+)?liability|indemnify[\s\S]{0,80}(?:without\s+limit|uncapped|any\s+breach\s+of\s+this\s+agreement)|liability\s+shall\s+not\s+be\s+limited)\b/i,
    reason: 'Agreement language indicates uncapped financial liability or broad uncapped indemnification exposure.',
    immediateAction:
      'Redline to insert a mutual aggregate Liability Cap (typically 12 months of fees), a mutual Consequential Damages Waiver, and narrow indemnification strictly to third-party IP/gross-negligence/bodily-injury claims (or a negotiated 2x–3x super-cap).',
    kbArticleId: 'indemnification-liability-caps'
  },
  {
    ruleId: 'contract-trap-cognovit-personal-guarantee',
    title: 'Severe Contract Trap: Confession of Judgment (Cognovit) or Personal Guarantee',
    tier: 2,
    category: 'contract_trap',
    pattern:
      /\b(?:confession\s+of\s+judgment|cognovit\s+(?:clause|note)|warrant\s+of\s+attorney\s+to\s+confess\s+judgment|unconditional\s+personal\s+guarant(?:ee|y)|personally\s+guarant(?:ee|ies)\s+all\s+obligations)\b/i,
    reason: 'Confession-of-judgment clauses waive notice/hearing rights, and unconditional personal guarantees expose individual personal assets.',
    immediateAction:
      'Do NOT execute without licensed commercial counsel review; strike cognovit language and negotiate removal, a dollar cap, or a burn-off / "Good Guy" limit on any personal guarantee.',
    kbArticleId: 'indemnification-liability-caps'
  },
  {
    ruleId: 'contract-trap-background-ip-seizure',
    title: 'High Contract Risk: Assignment of Pre-Existing / Background IP',
    tier: 2,
    category: 'contract_trap',
    pattern:
      /\b(?:assigns?\s+all\s+(?:pre[- ]?existing|prior|background)\s+(?:intellectual\s+property|ip)|hereby\s+assigns?\s+all\s+ip[\s\S]{0,60}(?:previously\s+developed|whether\s+before\s+or\s+after))\b/i,
    reason: 'Broad IP assignment clause sweeps in pre-existing / Background IP owned prior to the engagement.',
    immediateAction:
      'Carve out Background IP explicitly so each party retains pre-existing tools/code, granting only a narrow embedded license as incorporated into paid custom Deliverables.',
    kbArticleId: 'ip-assignment-work-for-hire'
  }
];
