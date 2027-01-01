export type LegalCategory =
  | 'civil_litigation'
  | 'contracts_commercial'
  | 'evidence_procedure'
  | 'employment_labor'
  | 'corporate_ip'
  | 'real_estate_consumer'
  | 'torts_liability'
  | 'criminal_constitutional';

export type RiskTier = 1 | 2 | 3 | 4 | 5;

export type WorkflowPhase = 'intake' | 'research' | 'analyze' | 'draft' | 'verify';

export type MatterType =
  | 'litigation'
  | 'contract_review'
  | 'contract_drafting'
  | 'discovery_investigation'
  | 'employment'
  | 'corporate_ip'
  | 'real_estate_consumer'
  | 'research_memo'
  | 'other';

export interface PlaybookCounterpoint {
  label: string;
  distinction: string;
  playbookId?: string;
  critical?: boolean;
}

export interface EscalationCriteria {
  criticalImmediate: string[];
  highCounselUrgent: string[];
  moderateActiveMatter: string[];
  planningDrafting: string[];
  informationalReference?: string[];
}

export interface LegalPlaybook {
  id: string;
  title: string;
  category: LegalCategory;
  riskRange: string;
  defaultMaxTier: RiskTier;
  jurisdictionScope: string;
  aliases: string[];
  summary: string;
  elementsOrTest: string[];
  keyAuthorities: string[];
  affirmativeDefenses: string[];
  criticalDeadlinesAndTraps: string[];
  intakeQuestions: string[];
  discoveryChecklist: string[];
  draftingAndArgumentGuidance: string[];
  counterarguments: PlaybookCounterpoint[];
  escalationCriteria: EscalationCriteria;
  practiceNotes: string[];
  calculators?: LegalCalculatorId[];
  templateIds?: string[];
  relatedRuleIds?: string[];
  references: string[];
  relatedIds: string[];
}

export interface FederalRuleEntry {
  id: string;
  ruleSet: 'FRCP' | 'FRE' | 'FRAP' | 'USC' | 'CONSTITUTION' | 'UCC';
  ruleNumber: string;
  title: string;
  aliases: string[];
  summary: string;
  keyProvisions: string[];
  deadlineTriggers?: string[];
  officialUrl: string;
}

export interface FederalRulesDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  rules: FederalRuleEntry[];
}

export type TemplateAudience = 'personal' | 'business' | 'both';

export type StateContractHook =
  | 'governing_law'
  | 'residential_lease'
  | 'non_compete'
  | 'worker_classification'
  | 'auto_renewal'
  | 'privacy_recording'
  | 'community_property'
  | 'estate_witness_notary'
  | 'jury_waiver'
  | 'settlement_1542'
  | 'usury_promissory'
  | 'consumer_udap'
  | 'real_estate_deed_recording'
  | 'real_estate_disclosure_closing'
  | 'mechanics_lien_construction'
  | 'ip_publicity_privacy';

export interface LegalTemplateEntry {
  id: string;
  kind: 'template';
  audience?: TemplateAudience;
  title: string;
  category:
    | 'contract'
    | 'ip_media'
    | 'real_estate'
    | 'personal_finance'
    | 'family_estate'
    | 'litigation_brief'
    | 'discovery'
    | 'employment'
    | 'correspondence'
    | 'compliance';
  aliases: string[];
  summary: string;
  stateClauseHooks?: StateContractHook[];
  notarizationOrWitnessNote?: string;
  variables: Array<{
    key: string;
    label: string;
    placeholder: string;
    required?: boolean;
    helpText?: string;
  }>;
  jurisdictionNotes: string[];
  templateMarkdown: string;
}

export interface CommercialClauseEntry {
  id: string;
  kind: 'clause';
  title: string;
  pillar:
    | 'liability_cap'
    | 'indemnification'
    | 'ip_ownership'
    | 'confidentiality'
    | 'termination_renewal'
    | 'governing_law_disputes'
    | 'warranties'
    | 'data_privacy'
    | 'non_compete_solicit'
    | 'payment_force_majeure';
  aliases: string[];
  summary: string;
  riskSignals: string[];
  standardBalanced: string;
  proCustomerFallback: string;
  proVendorPosition: string;
  negotiationTips: string[];
}

export interface TemplatesClausesDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  templateCount: number;
  clauseCount: number;
  templates: LegalTemplateEntry[];
  clauses: CommercialClauseEntry[];
}

export type ContractPracticeDomain =
  | 'commercial_tech'
  | 'ip_creator_media'
  | 'corporate_ma'
  | 'employment_hr'
  | 'residential_leasing'
  | 'commercial_real_estate'
  | 'real_estate_sales_deeds'
  | 'family_estate'
  | 'personal_finance_waivers'
  | 'litigation_discovery';

export interface StatePracticeStatuteRef {
  citation: string;
  rule: string;
}

export interface StatePracticeCaseRef {
  caseName: string;
  citation: string;
  holding: string;
}

export interface StatePracticeNoteEntry {
  summary: string;
  keyStatutes: StatePracticeStatuteRef[];
  landmarkCases: StatePracticeCaseRef[];
  draftingTraps: string[];
}

export interface StateContractNotesDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  domainCount: number;
  stateCount: number;
  templateDomainMap: Record<string, ContractPracticeDomain>;
  domainStateNotes: Record<ContractPracticeDomain, Record<string, StatePracticeNoteEntry>>;
  templateSpotlights: Record<string, Record<string, Partial<StatePracticeNoteEntry>>>;
}

export interface StatePracticeAppendix {
  domain: ContractPracticeDomain;
  domainLabel: string;
  stateCode: string;
  stateName: string;
  summary: string;
  templateSpotlight?: Partial<StatePracticeNoteEntry>;
  keyStatutes: StatePracticeStatuteRef[];
  landmarkCases: StatePracticeCaseRef[];
  draftingTraps: string[];
  excludedFromContractNotice: string;
}

export interface LegalGlossaryEntry {
  id: string;
  term: string;
  aliases: string[];
  category: 'procedure' | 'evidence' | 'contracts' | 'litigation' | 'citation_rule' | 'doctrine';
  definition: string;
  exampleOrFormat?: string;
  relatedTerms?: string[];
  sourceUrl?: string;
}

export interface LegalGlossaryDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  entries: LegalGlossaryEntry[];
}

export type ComparativeFaultRule =
  | 'pure_comparative'
  | 'modified_50'
  | 'modified_51'
  | 'contributory';

export interface StateRealEstateQuirks {
  deedExecution: {
    witnessCount: number;
    notaryRequired: boolean;
    spousalOrHomesteadRule: string;
    transferTaxNote: string;
    recordingOffice: string;
    closingCustom: 'attorney_state' | 'title_escrow_state' | 'hybrid';
  };
  landlordTenantQuirks: {
    noticeOfEntryHours: string;
    rentControlOrJustCause: string;
    depositTrustOrInterestRule: string;
    shortTermRentalNote: string;
  };
  salesAndFinancingQuirks: {
    securityInstrument: 'deed_of_trust' | 'mortgage' | 'both';
    foreclosureType: 'judicial' | 'non_judicial' | 'both';
    sellerDisclosureStatute: string;
    attorneyReviewPeriod?: string;
    landContractProtectionNote: string;
  };
  constructionAndLiens: {
    preliminaryNoticeRule: string;
    statutoryLienWaiverForms: boolean;
    statutoryLienCitation: string;
    contractorLicenseAndDepositRule: string;
  };
}

export interface StateLawProfile {
  id: string;
  stateCode: string;
  stateName: string;
  federalCircuit: string;
  courtSystem: {
    trialCourt: string;
    intermediateAppellate?: string;
    highestCourt: string;
    smallClaimsLimit: string;
    smallClaimsCitation?: string;
  };
  statutesOfLimitations: {
    writtenContract: string;
    oralContract: string;
    personalInjury: string;
    propertyDamage: string;
    fraud: string;
    employmentWage?: string;
    citations: string[];
  };
  civilProcedure: {
    proceduralCode: string;
    standardAnswerDeadline: string;
    comparativeFaultRule: ComparativeFaultRule;
    comparativeFaultSummary: string;
    antiSlappStrength: 'strong' | 'moderate' | 'narrow' | 'none';
    antiSlappSummary: string;
  };
  contractsAndEmployment: {
    nonCompeteStatus: 'banned' | 'heavily_restricted' | 'restricted' | 'enforceable_reasonable';
    nonCompeteSummary: string;
    workerClassificationStandard: 'abc_test' | 'modified_abc' | 'economic_realities_common_law';
    workerClassificationSummary: string;
    atWillExceptions: string[];
    autoRenewalLawSummary?: string;
  };
  realEstateAndLandlordTenant: {
    securityDepositCap: string;
    securityDepositReturnDays: string;
    habitabilitySummary: string;
    evictionNoticeNonPayment: string;
  };
  realEstateQuirks?: StateRealEstateQuirks;
  privacyEvidenceAndConsumer: {
    recordingConsent: 'one_party' | 'all_party' | 'mixed';
    recordingConsentSummary: string;
    comprehensivePrivacyLaw: string;
    udapStatute: string;
  };
  officialDomains: string[];
  officialResources: Array<{ label: string; url: string }>;
  caveats: string[];
  lastVerifiedDate: string;
}

export interface StateLawDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  states: StateLawProfile[];
}

export type LegalSkillId =
  | 'matter-intake-and-conflict-screen'
  | 'discovery-evidence-extraction'
  | 'external-research-and-citation-verification'
  | 'irac-creac-legal-analysis'
  | 'statutory-and-regulatory-interpretation'
  | 'contract-review-and-redlining'
  | 'brief-and-motion-writing'
  | 'contract-and-template-drafting'
  | 'contract-template-assembly-by-state'
  | 'deposition-and-discovery-requests'
  | 'legal-ethics-and-anti-hallucination-audit';

export interface LegalSkill {
  id: LegalSkillId;
  title: string;
  phase: WorkflowPhase;
  standardRef: string;
  whenToLoad: string;
  summary: string;
  checklist: string[];
  keyQuestions: string[];
  pitfallsToAvoid: string[];
  exitCriteria: string;
}

export type LegalCalculatorId =
  | 'frcp_deadline_calculator'
  | 'state_court_deadline_calculator'
  | 'contract_risk_scorer'
  | 'diversity_jurisdiction_check'
  | 'damages_and_interest_calculator'
  | 'sol_tracker_calculator'
  | 'discovery_proportionality_scorer'
  | 'hearsay_triage_tree'
  | 'fair_use_four_factor_matrix'
  | 'worker_classification_check'
  | 'settlement_net_recovery_calculator';

export interface LegalCalculatorResult {
  calculator: LegalCalculatorId;
  name: string;
  score: number | string;
  maxScore?: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
  interpretation: string;
  recommendedAction: string;
  breakdown: string[];
  disclaimer: string;
  timestamp: string;
}

export type LegalRiskCategory =
  | 'deadline'
  | 'rights_criminal'
  | 'spoliation'
  | 'contract_trap'
  | 'privilege_pii';

export interface LegalRiskAlert {
  ruleId: string;
  title: string;
  tier: 1 | 2 | 3;
  category: LegalRiskCategory;
  reason: string;
  immediateAction: string;
  kbArticleId?: string;
  ruleRef?: string;
  source: 'deterministic_prescreen' | 'ai_tool';
}

export interface ParsedLegalExtract {
  detectedDates: string[];
  monetaryAmounts: string[];
  sectionHeadings: string[];
  definedTerms: string[];
  detectedClauses: string[];
  detectedCitations: string[];
  privilegeIndicators: string[];
  piiIndicators: string[];
  summaryLines: string[];
}

export interface ProjectParty {
  id: string;
  name: string;
  role: string;
  aliases?: string[];
  counsel?: string;
  notes?: string;
}

export interface ProjectDeadline {
  id: string;
  label: string;
  date: string;
  type: 'sol' | 'filing' | 'discovery_cutoff' | 'hearing' | 'renewal_notice' | 'other';
  status: 'upcoming' | 'completed' | 'missed_risk';
  ruleBasis?: string;
  notes?: string;
}

export interface CaseFact {
  id: string;
  date: string;
  event: string;
  sourceDocId?: string;
  batesOrPage?: string;
  quote?: string;
  issueTags: string[];
  favorability: 'favorable' | 'adverse' | 'neutral' | 'disputed';
  verificationStatus: 'verified' | 'ai_extracted';
  createdAt: string;
}

export interface PrivilegeLogEntry {
  id: string;
  batesRange: string;
  date: string;
  author: string;
  recipients: string;
  documentDescription: string;
  privilegeClaim: 'attorney_client' | 'work_product' | 'common_interest' | 'other';
  basis: string;
  createdAt: string;
}

export interface ProjectNote {
  id: string;
  category: 'strategy' | 'research' | 'fact_gap' | 'client_instruction' | 'jurisdiction';
  note: string;
  pinned: boolean;
  source: 'user' | 'ai_confirmed';
  createdAt: string;
}

export interface HousePlaybookRule {
  id: string;
  clauseTopic: string;
  preferredPosition: string;
  fallbackPosition: string;
  walkAwayRedLine: string;
}

export interface ProofMatrixElement {
  id: string;
  claimOrDefense: string;
  elementName: string;
  burdenOfProof: string;
  supportingFacts: string;
  adverseFacts: string;
  batesRefs: string[];
  gapNotes: string;
  status: 'proven' | 'contested' | 'gap' | 'adverse';
}

export interface LegalProject {
  schemaVersion: number;
  id: string;
  name: string;
  matterType: MatterType;
  jurisdiction: string;
  jurisdictionStateCode?: string;
  governingLaw?: string;
  courtOrForum?: string;
  docketNumber?: string;
  clientRole: string;
  summary: string;
  parties: ProjectParty[];
  deadlines: ProjectDeadline[];
  facts: CaseFact[];
  privilegeLog: PrivilegeLogEntry[];
  notes: ProjectNote[];
  housePlaybook?: HousePlaybookRule[];
  proofMatrix?: ProofMatrixElement[];
  batesPrefix: string;
  nextBatesNumber: number;
  createdAt: string;
  updatedAt: string;
}

export type ProjectDocumentType =
  | 'contract'
  | 'pleading'
  | 'correspondence'
  | 'evidence_exhibit'
  | 'deposition'
  | 'audio_transcript'
  | 'statute_case'
  | 'other';

export interface ProjectDocumentPage {
  pageNumber: number;
  batesNumber: string;
  text: string;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  name: string;
  docType: ProjectDocumentType;
  batesStart: string;
  batesEnd: string;
  mimeType: string;
  sizeBytes: number;
  pageCount: number;
  extractedText: string;
  pages: ProjectDocumentPage[];
  scannedPageImages?: string[];
  audioDataUrl?: string;
  audioDurationSec?: number;
  legalExtract: ParsedLegalExtract;
  uploadedAt: string;
}

export interface ProjectDocumentSummary {
  id: string;
  projectId: string;
  name: string;
  docType: ProjectDocumentType;
  batesStart: string;
  batesEnd: string;
  pageCount: number;
  sizeBytes: number;
  clauseCount: number;
  detectedClauses: string[];
  hasPrivilegeOrPii: boolean;
  uploadedAt: string;
}

export type LegalArtifactKind =
  | 'brief_motion'
  | 'research_memo'
  | 'contract_draft'
  | 'contract_redline_report'
  | 'discovery_requests'
  | 'demand_letter'
  | 'litigation_hold'
  | 'chronology'
  | 'privilege_log'
  | 'other';

export interface ArtifactRevision {
  id?: string;
  versionNumber?: number;
  savedAt: string;
  author?: 'user' | 'ai' | 'restore';
  note: string;
  contentMarkdown: string;
  sessionId?: string;
  diffSummary?: { addedWords: number; removedWords: number };
}

export interface ArtifactEditReceipt {
  artifactId: string;
  title: string;
  kind: LegalArtifactKind;
  isNew: boolean;
  fromVersion?: number;
  toVersion: number;
  addedWords: number;
  removedWords: number;
  revisionNote: string;
  beforeMarkdown?: string;
  afterMarkdown: string;
  savedAt: string;
}

export type WorkspaceMode = 'ask' | 'agent' | 'plan';

export type PlanStepStatus = 'pending' | 'in_progress' | 'done' | 'skipped' | 'blocked';

export interface TaskPlanStep {
  id: string;
  title: string;
  detail?: string;
  status: PlanStepStatus;
  outputNote?: string;
}

export interface ExecutionPlan {
  id: string;
  title: string;
  goal: string;
  status: 'awaiting_approval' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
  steps: TaskPlanStep[];
  createdAt: string;
  updatedAt: string;
}

export interface LegalArtifact {
  id: string;
  projectId: string;
  kind: LegalArtifactKind;
  title: string;
  contentMarkdown: string;
  templateId?: string;
  status: 'ai_draft' | 'in_review' | 'final_for_counsel';
  revisions: ArtifactRevision[];
  createdAt: string;
  updatedAt: string;
}

export interface LegalArtifactSummary {
  id: string;
  projectId: string;
  kind: LegalArtifactKind;
  title: string;
  status: LegalArtifact['status'];
  revisionCount: number;
  charCount: number;
  updatedAt: string;
}

export interface IssueMatrixItem {
  issue: string;
  strength: 'critical_risk' | 'strong' | 'contested' | 'weak_or_gap';
  playbookId?: string;
  ruleRef?: string;
  note?: string;
}

export interface IracNotes {
  issue?: string;
  rule?: string;
  application?: string;
  conclusion?: string;
}

export interface WebCitationRef {
  id: string;
  title: string;
  url: string;
  snippet?: string;
  sourceTool?: string;
}

export interface MatterWorkbench {
  workflowPhase: WorkflowPhase;
  matterHeadline: string;
  jurisdictionDetected: string;
  riskTier: RiskTier | null;
  riskSummary: string;
  issuesMatrix: IssueMatrixItem[];
  riskFlagsDetected: LegalRiskAlert[];
  calculatorResults: LegalCalculatorResult[];
  actionItemsAndNextSteps: string[];
  iracNotes: IracNotes;
  citedKbIds: string[];
  citedRuleIds: string[];
  citedTemplateIds: string[];
  citedClauseIds: string[];
  citedGlossaryIds: string[];
  citedStateCodes: string[];
  citedDocIds: string[];
  citedWebRefs: WebCitationRef[];
  linkedArtifactIds: string[];
  updatedAt: string;
}

export interface ProjectUpdateProposal {
  id: string;
  projectId: string | null;
  target: 'party' | 'deadline' | 'evidence_fact' | 'privilege_entry' | 'project_note';
  summary: string;
  structuredData?: Record<string, unknown>;
  reason: string;
  status: 'pending' | 'accepted' | 'dismissed';
  createdAt: string;
}

export interface CitationAuditFinding {
  citation: string;
  kind: 'case' | 'statute' | 'rule';
  status: 'grounded_kb' | 'grounded_vault' | 'grounded_mcp' | 'unverified';
  detail?: string;
}
