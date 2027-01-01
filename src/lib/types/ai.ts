import type {
  ArtifactEditReceipt,
  CitationAuditFinding,
  ExecutionPlan,
  LegalRiskAlert,
  MatterWorkbench,
  ParsedLegalExtract,
  ProjectUpdateProposal,
  RiskTier,
  WorkspaceMode
} from './legal';

export type ProviderId =
  | 'browser'
  | 'webllm'
  | 'selfhosted'
  | 'gemini'
  | 'openrouter'
  | 'anthropic'
  | 'openai';

export type KeyStorageMode = 'local' | 'session';
export type ReasoningDepth = 'auto' | 'low' | 'medium' | 'high';
export type EffectiveThinkingLevel = 'low' | 'medium' | 'high';

export interface ProviderPreset {
  id: string;
  label: string;
  note?: string;
  requiresF16?: boolean;
  minBufferMB?: number;
  sizeLabel?: string;
}

export interface ProviderSettings {
  schemaVersion: number;
  activeProvider: ProviderId;
  keyStorageMode: KeyStorageMode;
  reasoningDepth: ReasoningDepth;
  models: Record<ProviderId, string>;
  openaiBaseUrl: string;
  selfhostedBaseUrl: string;
  keys: {
    gemini: string;
    openrouter: string;
    anthropic: string;
    openai: string;
    selfhosted: string;
    courtListener?: string;
  };
}

export interface WebGPUCapability {
  checked: boolean;
  supported: boolean;
  canRun3B: boolean;
  canRun7B: boolean;
  hasF16: boolean;
  maxBufferSizeMB: number;
  maxStorageBindingMB: number;
  deviceMemoryGB: number | null;
  storageAvailableGB: number | null;
  isMobile: boolean;
  adapterDescription: string;
  reasonIfUnsupported?: string;
}

export interface BrowserAiStatus {
  checked: boolean;
  availability: 'available' | 'downloadable' | 'downloading' | 'unavailable';
  downloadProgress?: number;
  detail: string;
}

export interface ToolCallRecord {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result?: unknown;
  status: 'running' | 'done' | 'error' | 'denied';
  error?: string;
  durationMs?: number;
  isMcp?: boolean;
  mcpServerName?: string;
}

export interface SafetyIntercept {
  blocked: boolean;
  category: 'self_harm' | 'illegal_harm' | 'unsafe_output';
  title: string;
  message: string;
  helplines?: Array<{ label: string; detail: string; action?: string }>;
}

export type AttachmentKind = 'image' | 'pdf' | 'docx' | 'audio' | 'pasted_text' | 'text_file';

export interface ChatAttachment {
  id: string;
  kind: AttachmentKind;
  name: string;
  mimeType: string;
  sizeBytes: number;
  imageDataUrl?: string;
  audioDataUrl?: string;
  audioDurationSec?: number;
  scannedPageImages?: string[];
  extractedText?: string;
  pages?: Array<{ pageNumber: number; text: string }>;
  pageCount?: number;
  charCount?: number;
  lineCount?: number;
  legalExtract?: ParsedLegalExtract;
  vaultDocumentId?: string;
  batesRange?: string;
  previewOnly?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system_safety';
  content: string;
  createdAt: string;
  attachments?: ChatAttachment[];
  toolCalls?: ToolCallRecord[];
  trace?: TurnIntrospectionTrace;
  providerLabel?: string;
  modelLabel?: string;
  safetyIntercept?: SafetyIntercept;
  projectUpdateProposals?: ProjectUpdateProposal[];
  createdArtifactIds?: string[];
  artifactEdits?: ArtifactEditReceipt[];
  executionPlan?: ExecutionPlan;
  citationAudit?: CitationAuditFinding[];
  streaming?: boolean;
  aborted?: boolean;
  redactedByWatchdog?: boolean;
}

export interface ChatSession {
  id: string;
  projectId: string | null;
  includeProjectContext: boolean;
  workspaceMode?: WorkspaceMode;
  activePlan?: ExecutionPlan | null;
  title: string;
  autoTitled: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  workbench: MatterWorkbench;
  riskAlerts: LegalRiskAlert[];
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface AgentImagePart {
  mimeType: string;
  base64Data: string;
  name: string;
}

export interface AgentMessage {
  role: 'user' | 'assistant' | 'tool';
  content: string;
  images?: AgentImagePart[];
  toolCalls?: Array<{ id: string; name: string; arguments: Record<string, unknown> }>;
  toolCallId?: string;
  toolName?: string;
  rawGeminiSteps?: unknown[];
  rawAnthropicBlocks?: unknown[];
}

export interface ProviderTurnRequest {
  model: string;
  apiKey?: string;
  baseUrl?: string;
  systemPrompt: string;
  messages: AgentMessage[];
  tools: ToolDefinition[];
  compactMode: boolean;
  thinkingLevel?: EffectiveThinkingLevel;
  maxOutputTokens?: number;
}

export interface ProviderDebugExchange {
  endpoint: string;
  method: 'POST' | 'LOCAL_API';
  headers: Record<string, string>;
  requestBody?: unknown;
  httpStatus?: number;
  durationMs: number;
  stopReason?: string;
  truncated?: boolean;
  malformedToolCallCount?: number;
  thinkingText?: string;
  hasEncryptedThoughtSignature?: boolean;
  responsePayload?: unknown;
}

export interface LoadedSkillSnapshot {
  id: string;
  title: string;
  phase: string;
  purpose: string;
  checklist: string[];
  pitfallsToAvoid: string[];
}

export interface AgentRoundTrace {
  round: number;
  thinkingLevel: EffectiveThinkingLevel;
  startedAt: string;
  durationMs: number;
  exchange: ProviderDebugExchange;
  toolCallIds: string[];
}

export interface TurnIntrospectionTrace {
  providerId: ProviderId;
  model: string;
  reasoningDepthSetting: ReasoningDepth;
  compactMode: boolean;
  systemPrompt: string;
  preScreenAlertsCount: number;
  mcpToolsExposedCount: number;
  loadedSkills: LoadedSkillSnapshot[];
  thinkingSummary: string;
  citationAudit?: CitationAuditFinding[];
  rounds: AgentRoundTrace[];
  totalDurationMs: number;
  compactedFromStorage?: boolean;
}

export interface ProviderStreamCallbacks {
  onTextDelta?: (delta: string) => void;
  onThinkingDelta?: (delta: string) => void;
  onStatus?: (status: string) => void;
  onDownloadProgress?: (progress: number, text?: string) => void;
}

export interface ProviderTurnResult {
  text: string;
  toolCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }>;
  structuredWorkbench?: {
    riskTier?: RiskTier;
    legalIssues?: string[];
    nextSteps?: string[];
  };
  rawGeminiSteps?: unknown[];
  rawAnthropicBlocks?: unknown[];
  truncated?: boolean;
  stopReason?: string;
  malformedToolCallCount?: number;
  thinkingText?: string;
  debugExchange?: ProviderDebugExchange;
}

export interface ProviderAdapter {
  id: ProviderId;
  runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult>;
}
