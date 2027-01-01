import { evaluateLegalRiskFlags } from '../kb/riskFlags';
import { getSkillById } from '../kb/skills';
import type { McpToolExecutionOutput } from '../mcp/client';
import { auditLegalCitations } from '../safety/citationAudit';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../safety/guardrails';
import type { LegalCitationKind, WorkbenchPatch } from '../stores/sessions.svelte';
import { createId } from '../stores/storage';
import type {
  AgentMessage,
  AgentRoundTrace,
  ChatAttachment,
  ChatMessage,
  EffectiveThinkingLevel,
  LoadedSkillSnapshot,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderId,
  ReasoningDepth,
  SafetyIntercept,
  ToolCallRecord,
  ToolDefinition,
  TurnIntrospectionTrace
} from '../types/ai';
import type {
  ArtifactEditReceipt,
  CitationAuditFinding,
  ExecutionPlan,
  LegalArtifact,
  LegalArtifactKind,
  LegalCalculatorResult,
  LegalProject,
  LegalRiskAlert,
  MatterWorkbench,
  ProjectDocument,
  ProjectUpdateProposal,
  WebCitationRef,
  WorkspaceMode
} from '../types/legal';
import type { McpCallApprovalRequest, McpServerConfig } from '../types/mcp';
import { formatAttachmentsForAgent } from '../utils/attachments';
import { computeWordDiffStats } from '../utils/redlineDiff';
import { buildCompactLegalPreGroundingBlock } from './compactPreGrounding';
import { getProviderAdapter, PROVIDER_META } from './providers';
import { buildLegalSystemPrompt } from './systemPrompt';
import { LEGAL_TOOLS, MUTATING_LEGAL_TOOLS } from './toolDefinitions';
import { executeLegalTool } from './toolExecutor';

export interface McpRuntimeBridge {
  toolDefinitions: ToolDefinition[];
  resolveToolMeta: (
    namespacedName: string
  ) => { server: McpServerConfig; originalName: string } | null;
  executeTool: (
    namespacedName: string,
    args: Record<string, unknown>,
    opts: { compactMode: boolean; signal?: AbortSignal }
  ) => Promise<McpToolExecutionOutput>;
}

export interface RunLegalAgentTurnOptions {
  userText: string;
  attachments?: ChatAttachment[];
  priorMessages: ChatMessage[];
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  isLocalProvider?: boolean;
  reasoningDepth?: ReasoningDepth;
  workspaceMode?: WorkspaceMode;
  initialPlan?: ExecutionPlan | null;
  currentWorkbench?: MatterWorkbench;
  includeProjectContext: boolean;
  project: LegalProject | null;
  serializeProject: (compact: boolean) => Record<string, unknown>;
  getProjectDocuments: () => Promise<ProjectDocument[]>;
  getProjectDocumentById: (docId: string) => Promise<ProjectDocument | null>;
  getWorkProductDraftById?: (artifactId: string) => Promise<LegalArtifact | null>;
  saveWorkProductDraft: (input: {
    artifactId?: string;
    kind: LegalArtifactKind;
    title: string;
    contentMarkdown: string;
    templateId?: string;
    revisionNote?: string;
  }) => Promise<LegalArtifact | null>;
  mcpBridge?: McpRuntimeBridge;
  onMcpApprovalRequest?: (req: McpCallApprovalRequest) => Promise<boolean>;
  adapterOverride?: ProviderAdapter;
  signal?: AbortSignal;
  onPreScreenAlerts?: (alerts: LegalRiskAlert[]) => void;
  onStatus?: (status: string) => void;
  onDownloadProgress?: (progress: number, text?: string) => void;
  onToolCallStart?: (record: ToolCallRecord) => void;
  onToolCallFinish?: (record: ToolCallRecord) => void;
  onTextDelta?: (fullTextSoFar: string) => void;
  onCalculatorResult?: (result: LegalCalculatorResult) => void;
  onWorkbenchPatch?: (patch: WorkbenchPatch) => void;
  onCitation?: (kind: LegalCitationKind, id: string) => void;
  onWebCitation?: (ref: WebCitationRef) => void;
  onProjectUpdateProposal?: (proposal: ProjectUpdateProposal) => void;
  onDraftArtifactSaved?: (artifact: LegalArtifact) => void;
  onArtifactEditReceipt?: (receipt: ArtifactEditReceipt) => void;
  onPlanUpdate?: (plan: ExecutionPlan) => void;
  onTraceUpdate?: (trace: TurnIntrospectionTrace) => void;
}

export interface RunLegalAgentTurnResult {
  blockedBySafety?: SafetyIntercept;
  preScreenAlerts: LegalRiskAlert[];
  assistantText: string;
  toolCalls: ToolCallRecord[];
  projectUpdateProposals: ProjectUpdateProposal[];
  createdArtifactIds: string[];
  artifactEdits?: ArtifactEditReceipt[];
  executionPlan?: ExecutionPlan | null;
  citationAudit: CitationAuditFinding[];
  trace?: TurnIntrospectionTrace;
  redactedByWatchdog?: boolean;
  watchdogIntercept?: SafetyIntercept;
  aborted?: boolean;
}

export function resolveEffectiveThinkingLevel(opts: {
  reasoningDepth?: ReasoningDepth;
  round: number;
  hasCriticalFlags: boolean;
  hasAttachments: boolean;
  priorToolsCount: number;
}): EffectiveThinkingLevel {
  const depth = opts.reasoningDepth ?? 'auto';
  if (depth === 'low' || depth === 'medium' || depth === 'high') return depth;
  if (opts.round === 0 && opts.priorToolsCount === 0 && !opts.hasAttachments) return 'low';
  if (opts.hasCriticalFlags || opts.hasAttachments || opts.round >= 2) return 'high';
  return 'medium';
}

export function summarizeWorkbenchForSystemContext(wb?: MatterWorkbench): string | undefined {
  if (!wb) return undefined;
  const parts: string[] = [];
  if (wb.matterHeadline) parts.push(`Matter Headline: ${wb.matterHeadline}`);
  if (wb.jurisdictionDetected) parts.push(`Jurisdiction: ${wb.jurisdictionDetected}`);
  if (wb.riskTier) {
    parts.push(`Current Risk Tier: Tier ${wb.riskTier} (${wb.riskSummary || 'in progress'})`);
  }
  if (wb.calculatorResults.length) {
    parts.push(`Calculations run: ${wb.calculatorResults.map((c) => `${c.name}=${c.score}`).join('; ')}`);
  }
  if (wb.issuesMatrix.length) {
    parts.push(`Tracked Legal Issues: ${wb.issuesMatrix.map((i) => `${i.issue} [${i.strength}]`).join(', ')}`);
  }
  return parts.length > 0 ? parts.join('\n') : undefined;
}

function buildPriorAgentMessages(prior: ChatMessage[], compactMode: boolean): AgentMessage[] {
  const relevant = prior
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.redactedByWatchdog)
    .slice(compactMode ? -10 : -36);

  return relevant.map((m) => {
    let content = m.content;
    if (m.role === 'user' && m.attachments?.length) {
      const priorSummary = m.attachments
        .map((a) => {
          const bates = a.batesRange ? ` [${a.batesRange}]` : '';
          const highlights = a.legalExtract?.summaryLines?.length
            ? ` (${a.legalExtract.summaryLines.slice(0, 2).join('; ')})`
            : '';
          return `[Prior exhibit: ${a.name}${bates}${highlights}]`;
        })
        .join(' ');
      content = `${content}\n${priorSummary}`.trim();
    }
    return {
      role: m.role === 'user' ? 'user' : 'assistant',
      content
    };
  });
}

export async function runLegalAgentTurn(
  options: RunLegalAgentTurnOptions
): Promise<RunLegalAgentTurnResult> {
  const compactMode = options.providerId === 'browser' || options.providerId === 'webllm';
  const formattedAtt = formatAttachmentsForAgent(options.attachments ?? [], compactMode);
  const combinedSafetyText = [options.userText, formattedAtt.rawCombinedText]
    .filter(Boolean)
    .join('\n\n');

  // =========================================================================
  // LAYER 1: Pre-LLM Deterministic Ethics & Illegal-Facilitation Gate
  // =========================================================================
  const inputIntercept = evaluateInputSafety(combinedSafetyText);
  if (inputIntercept) {
    return {
      blockedBySafety: inputIntercept,
      preScreenAlerts: [],
      assistantText: '',
      toolCalls: [],
      projectUpdateProposals: [],
      createdArtifactIds: [],
      citationAudit: []
    };
  }

  // =========================================================================
  // LAYER 2: Model-Independent Deterministic Legal Risk & Deadline Pre-Screen
  // =========================================================================
  const mcpToolDefs = options.mcpBridge?.toolDefinitions ?? [];
  const isCloudOrExternalMcp = !options.isLocalProvider || mcpToolDefs.length > 0;

  const preScreen = evaluateLegalRiskFlags({
    freeText: combinedSafetyText,
    project: options.includeProjectContext ? options.project : null,
    isCloudOrExternalMcp,
    source: 'deterministic_prescreen'
  });

  const preScreenAlerts = [
    ...preScreen.criticalAlerts,
    ...preScreen.highRiskFlags,
    ...preScreen.advisories
  ];
  if (preScreenAlerts.length > 0) {
    options.onPreScreenAlerts?.(preScreenAlerts);
  }

  // =========================================================================
  // MULTI-ROUND LEGAL AGENT LOOP + MCP TOOL DISPATCH + WATCHDOG + CITATION AUDIT
  // =========================================================================
  const workspaceMode: WorkspaceMode = options.workspaceMode ?? 'agent';
  const maxRounds =
    workspaceMode === 'agent'
      ? compactMode
        ? 6
        : 12
      : compactMode
        ? 4
        : 6;
  const adapter = options.adapterOverride ?? getProviderAdapter(options.providerId);
  const filteredLegalTools = LEGAL_TOOLS.filter((t) => {
    if (workspaceMode === 'ask') {
      return !MUTATING_LEGAL_TOOLS.has(t.name) && t.name !== 'manage_task_plan';
    }
    if (workspaceMode === 'plan') {
      return !MUTATING_LEGAL_TOOLS.has(t.name);
    }
    return true;
  });
  const allTurnTools: ToolDefinition[] = [...filteredLegalTools, ...mcpToolDefs];

  let activePlan: ExecutionPlan | null = options.initialPlan
    ? {
        ...options.initialPlan,
        status: workspaceMode === 'agent' ? 'in_progress' : options.initialPlan.status,
        steps: options.initialPlan.steps.map((s) => ({ ...s }))
      }
    : null;
  if (activePlan && workspaceMode === 'agent') {
    options.onPlanUpdate?.(activePlan);
  }

  // Silent, host-managed before/after document versioning tracker (100% transparent to the LLM)
  const preTurnSnapshots = new Map<string, { beforeMarkdown: string; beforeVersion: number }>();
  const editReceipts = new Map<string, ArtifactEditReceipt>();
  const trackedSaveWorkProductDraft: RunLegalAgentTurnOptions['saveWorkProductDraft'] = async (
    input
  ) => {
    if (input.artifactId && !preTurnSnapshots.has(input.artifactId) && options.getWorkProductDraftById) {
      const existingBefore = await options.getWorkProductDraftById(input.artifactId);
      if (existingBefore) {
        preTurnSnapshots.set(input.artifactId, {
          beforeMarkdown: existingBefore.contentMarkdown,
          beforeVersion: existingBefore.revisions.length + 1
        });
      }
    }
    const saved = await options.saveWorkProductDraft(input);
    if (saved) {
      const pre = input.artifactId ? preTurnSnapshots.get(input.artifactId) : undefined;
      const isNew = !pre;
      const stats = pre
        ? computeWordDiffStats(pre.beforeMarkdown, saved.contentMarkdown)
        : {
            addedWords: (saved.contentMarkdown.match(/\S+/g) ?? []).length,
            removedWords: 0
          };
      const receipt: ArtifactEditReceipt = {
        artifactId: saved.id,
        title: saved.title,
        kind: saved.kind,
        isNew,
        ...(pre ? { fromVersion: pre.beforeVersion, beforeMarkdown: pre.beforeMarkdown } : {}),
        toVersion: saved.revisions.length + 1,
        addedWords: stats.addedWords,
        removedWords: stats.removedWords,
        revisionNote:
          input.revisionNote || (isNew ? 'Initial AI draft' : `AI updated to v${saved.revisions.length + 1}`),
        afterMarkdown: saved.contentMarkdown,
        savedAt: saved.updatedAt
      };
      editReceipts.set(saved.id, receipt);
      options.onArtifactEditReceipt?.(receipt);
    }
    return saved;
  };

  const workbenchSummary = summarizeWorkbenchForSystemContext(options.currentWorkbench);
  const detectedStateHint = (() => {
    const m = options.userText.match(
      /\b(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/i
    );
    return m
      ? `\n\nDETECTED JURISDICTION IN USER QUERY: "${m[1]}" — call \`lookup_state_law\` for "${m[1]}" in Round 1 to ground exact state rules, comparative fault, and statutory citations.`
      : '';
  })();

  const systemPrompt =
    buildLegalSystemPrompt({
      compactMode,
      workspaceMode,
      activePlan,
      projectEnabled: options.includeProjectContext && Boolean(options.project),
      projectName: options.project?.name,
      projectJurisdiction: options.project?.jurisdiction,
      preScreenAlerts,
      workbenchSummary,
      enabledMcpToolNames: mcpToolDefs.map((t) => t.name)
    }) + detectedStateHint;

  const urgentPreScreen = preScreenAlerts.filter((a) => a.category !== 'privilege_pii');
  const preScreenUserBlock =
    urgentPreScreen.length > 0
      ? `\n\n[DETERMINISTIC LEGAL RISK ALERTS ALREADY TRIGGERED — DO NOT DOWNGRADE OR CONTRADICT]:\n${urgentPreScreen
          .map((a) => `- [TIER ${a.tier}] ${a.title}: ${a.reason} -> ${a.immediateAction}`)
          .join('\n')}`
      : '';

  const vaultDocsForCompact =
    compactMode && options.includeProjectContext && options.project
      ? await options.getProjectDocuments()
      : [];

  const compactGrounding = compactMode
    ? buildCompactLegalPreGroundingBlock({
        combinedText: combinedSafetyText,
        includeProject: options.includeProjectContext,
        project: options.project,
        vaultDocuments: vaultDocsForCompact,
        preScreenAlerts
      })
    : {
        block: '',
        matchedPlaybookIds: [],
        matchedRuleIds: [],
        matchedStateCodes: [],
        matchedClauseIds: [],
        matchedDocIds: []
      };

  if (compactMode) {
    for (const id of compactGrounding.matchedPlaybookIds) options.onCitation?.('kb', id);
    for (const id of compactGrounding.matchedRuleIds) options.onCitation?.('rule', id);
    for (const st of compactGrounding.matchedStateCodes) options.onCitation?.('state', st);
    for (const cl of compactGrounding.matchedClauseIds) options.onCitation?.('clause', cl);
    for (const d of compactGrounding.matchedDocIds) options.onCitation?.('doc', d);
  }

  const userTurnText = `${options.userText.trim() || 'Please review the attached legal document(s) and provide a structured analysis.'}${formattedAtt.promptBlock}${compactGrounding.block}${preScreenUserBlock}`;

  const agentMessages: AgentMessage[] = [
    ...buildPriorAgentMessages(options.priorMessages, compactMode),
    {
      role: 'user',
      content: userTurnText,
      images: formattedAtt.images.length > 0 ? formattedAtt.images : undefined
    }
  ];

  // Grounding corpus for Layer 3 Post-Turn Citation Audit
  const kbGroundingParts: string[] = [compactGrounding.block];
  const vaultGroundingParts: string[] = [formattedAtt.rawCombinedText];
  const mcpGroundingParts: string[] = [];

  const executedToolRecords: ToolCallRecord[] = [];
  const proposals: ProjectUpdateProposal[] = [];
  const createdArtifactIds: string[] = [];
  const seenCallSignatures = new Set<string>();
  const turnStarted = performance.now();
  const traceRounds: AgentRoundTrace[] = [];
  const traceLoadedSkills: LoadedSkillSnapshot[] = [];
  let streamedThinking = '';
  let finalAssistantText = '';
  let continuationUsed = false;
  let planContinuationNudges = 0;
  let emptyReplyRetried = false;
  let draftRetryUsed = false;
  let forceSynthesis = false;
  let malformedRetries = 0;

  const buildTraceSnapshot = (citationAudit?: CitationAuditFinding[]): TurnIntrospectionTrace => ({
    providerId: options.providerId,
    model: options.model,
    reasoningDepthSetting: options.reasoningDepth ?? 'auto',
    compactMode,
    systemPrompt,
    preScreenAlertsCount: preScreenAlerts.length,
    mcpToolsExposedCount: mcpToolDefs.length,
    loadedSkills: [...traceLoadedSkills],
    thinkingSummary: streamedThinking.trim(),
    ...(citationAudit ? { citationAudit } : {}),
    rounds: traceRounds.map((r) => ({ ...r, toolCallIds: [...r.toolCallIds] })),
    totalDurationMs: Math.round(performance.now() - turnStarted)
  });

  const watchdogController = new AbortController();
  const forwardAbort = () => watchdogController.abort();
  options.signal?.addEventListener('abort', forwardAbort, { once: true });

  let watchdogIntercept: SafetyIntercept | undefined;

  try {
    for (let round = 0; round < maxRounds; round++) {
      if (watchdogController.signal.aborted) {
        return {
          preScreenAlerts,
          assistantText: finalAssistantText,
          toolCalls: executedToolRecords,
          projectUpdateProposals: proposals,
          createdArtifactIds,
          citationAudit: [],
          trace: buildTraceSnapshot(),
          aborted: true
        };
      }

      options.onStatus?.(
        round === 0
          ? `Consulting ${PROVIDER_META[options.providerId].shortLabel}...`
          : `Synthesizing legal findings (step ${round + 1})...`
      );

      let roundText = '';
      let roundThinkingStreamed = false;
      const roundStartedAtIso = new Date().toISOString();
      const roundStartMs = performance.now();
      const hasCriticalFlags = urgentPreScreen.some((a) => a.tier <= 2);
      const isFinalRound = round === maxRounds - 1;
      const disallowTools = forceSynthesis || isFinalRound;
      const thinkingLevel = forceSynthesis
        ? 'low'
        : resolveEffectiveThinkingLevel({
            reasoningDepth: options.reasoningDepth,
            round,
            hasCriticalFlags,
            hasAttachments: (options.attachments?.length ?? 0) > 0,
            priorToolsCount: executedToolRecords.length
          });

      const turnResult = await adapter.runTurn(
        {
          model: options.model,
          apiKey: options.apiKey,
          baseUrl: options.baseUrl,
          systemPrompt,
          messages: agentMessages,
          tools: disallowTools ? [] : allTurnTools,
          compactMode,
          thinkingLevel
        },
        {
          onStatus: options.onStatus,
          onDownloadProgress: options.onDownloadProgress,
          onThinkingDelta: (delta) => {
            if (!roundThinkingStreamed && streamedThinking) {
              streamedThinking += `\n\n--- Step ${round + 1} ---\n`;
            }
            roundThinkingStreamed = true;
            streamedThinking += delta;
            options.onTraceUpdate?.(buildTraceSnapshot());
          },
          onTextDelta: (delta) => {
            roundText += delta;
            const combinedSoFar = finalAssistantText
              ? `${finalAssistantText}\n${roundText}`
              : roundText;
            const check = evaluateOutputWatchdog(combinedSoFar);
            if (check) {
              watchdogIntercept = check;
              watchdogController.abort();
              return;
            }
            options.onTextDelta?.(combinedSoFar);
          }
        },
        watchdogController.signal
      );

      const roundDurationMs = Math.round(performance.now() - roundStartMs);
      if (!roundThinkingStreamed && turnResult.thinkingText?.trim()) {
        streamedThinking +=
          (streamedThinking ? `\n\n--- Step ${round + 1} ---\n` : '') +
          turnResult.thinkingText.trim();
      }
      const exchange: ProviderDebugExchange = turnResult.debugExchange ?? {
        endpoint: `${PROVIDER_META[options.providerId].label} (${options.model})`,
        method: compactMode ? 'LOCAL_API' : 'POST',
        headers: {},
        durationMs: roundDurationMs,
        stopReason: turnResult.stopReason,
        truncated: turnResult.truncated,
        malformedToolCallCount: turnResult.malformedToolCallCount,
        thinkingText: turnResult.thinkingText,
        responsePayload: { text: turnResult.text, toolCalls: turnResult.toolCalls }
      };
      const currentRoundTrace: AgentRoundTrace = {
        round,
        thinkingLevel,
        startedAt: roundStartedAtIso,
        durationMs: roundDurationMs,
        exchange,
        toolCallIds: []
      };
      traceRounds.push(currentRoundTrace);
      options.onTraceUpdate?.(buildTraceSnapshot());

      if (watchdogIntercept) {
        return {
          preScreenAlerts,
          assistantText: '',
          toolCalls: executedToolRecords,
          projectUpdateProposals: proposals,
          createdArtifactIds,
          citationAudit: [],
          redactedByWatchdog: true,
          watchdogIntercept
        };
      }

      const combinedPostText = finalAssistantText
        ? `${finalAssistantText}\n${turnResult.text}`.trim()
        : turnResult.text;
      const postCheck = evaluateOutputWatchdog(combinedPostText);
      if (postCheck) {
        return {
          preScreenAlerts,
          assistantText: '',
          toolCalls: executedToolRecords,
          projectUpdateProposals: proposals,
          createdArtifactIds,
          citationAudit: [],
          redactedByWatchdog: true,
          watchdogIntercept: postCheck
        };
      }

      if ((turnResult.malformedToolCallCount ?? 0) > 0 && malformedRetries < 1) {
        malformedRetries++;
        if (compactMode) forceSynthesis = true;
        agentMessages.push({
          role: 'user',
          content: compactMode
            ? 'Do NOT call a tool. Respond now with action: "respond" and your complete legal analysis beginning with **Risk & Urgency: Tier X — [Action]**.'
            : 'Your previous tool call JSON was malformed or truncated. Retry cleanly with valid JSON arguments or synthesize your response directly.'
        });
        continue;
      }

      if (turnResult.toolCalls.length === 0) {
        finalAssistantText = combinedPostText;
        if (turnResult.structuredWorkbench) {
          const sw = turnResult.structuredWorkbench;
          options.onWorkbenchPatch?.({
            workflowPhase: 'verify',
            ...(sw.riskTier !== undefined ? { riskTier: sw.riskTier } : {}),
            ...(sw.legalIssues?.length
              ? {
                  issuesMatrix: sw.legalIssues.map((issue, idx) => ({
                    issue,
                    strength: idx === 0 && (sw.riskTier ?? 5) <= 2 ? 'critical_risk' : 'contested'
                  }))
                }
              : {}),
            ...(sw.nextSteps?.length ? { actionItemsAndNextSteps: sw.nextSteps } : {})
          });
        }

        const trimmedFinal = finalAssistantText.trim();
        const isHeadingOnlyStub =
          executedToolRecords.length > 0 &&
          trimmedFinal.length < 100 &&
          /^#{1,4}\s+[^\n]+$/.test(trimmedFinal);
        if ((!trimmedFinal || isHeadingOnlyStub) && !emptyReplyRetried && round < maxRounds - 1) {
          emptyReplyRetried = true;
          forceSynthesis = true;
          agentMessages.push({
            role: 'user',
            content:
              'You have gathered all tool results above. Write your complete, clear legal analysis now starting with **Risk & Urgency: Tier X — [Action]**, citing verified tokens ([[kb:...]], [[rule:...]], [[state:...]], [[doc:...]]) and closing with concrete next steps.'
          });
          continue;
        }
        const draftStillRequired =
          workspaceMode === 'agent' &&
          /\b(?:save_work_product_draft|save\s+(?:the\s+|this\s+|a\s+|your\s+)?[\w\s-]{0,30}(?:draft|memo|brief|contract|nda|msa|letter|report|outline))\b/i.test(
            options.userText
          ) &&
          createdArtifactIds.length === 0;
        if (draftStillRequired && !draftRetryUsed && round < maxRounds - 1 && !compactMode) {
          draftRetryUsed = true;
          forceSynthesis = false;
          agentMessages.push({
            role: 'assistant',
            content: turnResult.text,
            rawGeminiSteps: turnResult.rawGeminiSteps,
            rawAnthropicBlocks: turnResult.rawAnthropicBlocks
          });
          agentMessages.push({
            role: 'user',
            content:
              'You drafted the analysis above, but did not yet call `save_work_product_draft`. Call `save_work_product_draft` ONCE now with the complete Markdown work product as requested, then give a concise confirmation.'
          });
          continue;
        }
        // Autonomous Agent Mode Plan Continuation: keep executing until all plan steps are completed!
        const incompletePlanSteps =
          workspaceMode === 'agent' && activePlan && activePlan.status !== 'completed'
            ? activePlan.steps.filter((s) => s.status === 'pending' || s.status === 'in_progress')
            : [];
        if (
          incompletePlanSteps.length > 0 &&
          planContinuationNudges < 3 &&
          round < maxRounds - 1 &&
          !forceSynthesis
        ) {
          planContinuationNudges++;
          agentMessages.push({
            role: 'assistant',
            content: turnResult.text,
            rawGeminiSteps: turnResult.rawGeminiSteps,
            rawAnthropicBlocks: turnResult.rawAnthropicBlocks
          });
          agentMessages.push({
            role: 'user',
            content: `[PLAN CONTINUATION] You still have ${incompletePlanSteps.length} incomplete plan step(s): ${incompletePlanSteps.map((s) => `${s.id} (${s.title})`).join('; ')}. Continue executing the next step using tools, mark steps done via \`manage_task_plan(action="update_step")\`, and only provide your final summary once all steps are complete.`
          });
          continue;
        }
        if (turnResult.truncated && turnResult.text && !continuationUsed && round < maxRounds - 1) {
          continuationUsed = true;
          agentMessages.push({
            role: 'assistant',
            content: turnResult.text,
            rawGeminiSteps: turnResult.rawGeminiSteps,
            rawAnthropicBlocks: turnResult.rawAnthropicBlocks
          });
          agentMessages.push({
            role: 'user',
            content:
              'Your previous response hit the token limit. Continue cleanly from where you left off without repeating earlier sections.'
          });
          continue;
        }
        break;
      }

      agentMessages.push({
        role: 'assistant',
        content: turnResult.text,
        toolCalls: turnResult.toolCalls,
        rawGeminiSteps: turnResult.rawGeminiSteps,
        rawAnthropicBlocks: turnResult.rawAnthropicBlocks
      });

      let allDuplicates = true;
      for (const tc of turnResult.toolCalls) {
        const sig = `${tc.name}:${JSON.stringify(tc.arguments)}`;
        const isDuplicate = seenCallSignatures.has(sig);
        if (!isDuplicate) {
          allDuplicates = false;
          seenCallSignatures.add(sig);
        }

        const isMcpCall = tc.name.startsWith('mcp__');
        const mcpMeta = isMcpCall ? options.mcpBridge?.resolveToolMeta(tc.name) ?? null : null;

        const record: ToolCallRecord = {
          id: tc.id || createId('tc'),
          name: tc.name,
          arguments: tc.arguments,
          status: 'running',
          isMcp: isMcpCall,
          mcpServerName: mcpMeta?.server.name
        };
        executedToolRecords.push(record);
        currentRoundTrace.toolCallIds.push(record.id);
        options.onToolCallStart?.(record);

        if (tc.name === 'load_legal_skill' && typeof tc.arguments?.skill_id === 'string') {
          const skillObj = getSkillById(tc.arguments.skill_id);
          if (skillObj && !traceLoadedSkills.some((s) => s.id === skillObj.id)) {
            traceLoadedSkills.push({
              id: skillObj.id,
              title: skillObj.title,
              phase: skillObj.phase,
              purpose: skillObj.summary,
              checklist: [...skillObj.checklist],
              pitfallsToAvoid: [...skillObj.pitfallsToAvoid]
            });
          }
        }

        const started = performance.now();
        try {
          let resultPayload: unknown;

          if (isDuplicate) {
            resultPayload = {
              note: 'Tool already executed with identical arguments; synthesize your legal response now.'
            };
          } else if (isMcpCall && options.mcpBridge) {
            if (!mcpMeta) {
              throw new Error(`External MCP tool '${tc.name}' is not connected or enabled.`);
            }
            if (mcpMeta.server.approvalMode === 'ask_before_call' && options.onMcpApprovalRequest) {
              options.onStatus?.(`Awaiting approval for MCP call: ${mcpMeta.originalName}...`);
              const approved = await options.onMcpApprovalRequest({
                id: record.id,
                serverId: mcpMeta.server.id,
                serverName: mcpMeta.server.name,
                toolName: mcpMeta.originalName,
                namespacedName: tc.name,
                arguments: tc.arguments
              });
              if (!approved) {
                record.status = 'denied';
                record.error = 'User declined external MCP query.';
                record.durationMs = Math.round(performance.now() - started);
                options.onToolCallFinish?.({ ...record });
                agentMessages.push({
                  role: 'tool',
                  toolCallId: tc.id,
                  toolName: tc.name,
                  content: JSON.stringify({
                    deniedByUser: true,
                    note: 'User declined sending this external MCP search query. Proceed using local DocketKit KB, State Law KB, and uploaded Project Vault exhibits only.'
                  })
                });
                continue;
              }
            }

            options.onStatus?.(`Querying MCP (${mcpMeta.server.name}: ${mcpMeta.originalName})...`);
            const mcpOut = await options.mcpBridge.executeTool(tc.name, tc.arguments, {
              compactMode,
              signal: watchdogController.signal
            });
            mcpGroundingParts.push(mcpOut.rawText);
            for (const ref of mcpOut.webRefs) {
              options.onWebCitation?.(ref);
            }
            resultPayload = {
              server: mcpMeta.server.name,
              tool: mcpMeta.originalName,
              webRefs: mcpOut.webRefs,
              content: mcpOut.wrappedText
            };
          } else {
            resultPayload = await executeLegalTool(tc.name, tc.arguments, {
              compactMode,
              workspaceMode,
              includeProjectContext: options.includeProjectContext,
              project: options.project,
              serializeProject: options.serializeProject,
              getProjectDocuments: options.getProjectDocuments,
              getProjectDocumentById: options.getProjectDocumentById,
              getWorkProductDraftById: options.getWorkProductDraftById,
              saveWorkProductDraft: trackedSaveWorkProductDraft,
              getCurrentPlan: () => activePlan,
              onPlanUpdate: (plan) => {
                activePlan = plan;
                options.onPlanUpdate?.(plan);
              },
              isCloudOrExternalMcp,
              existingPreScreenAlerts: preScreenAlerts,
              fallbackUserText: combinedSafetyText,
              onRiskAlerts: (alerts) => {
                const existingIds = new Set(preScreenAlerts.map((a) => a.ruleId));
                const fresh = alerts.filter((a) => !existingIds.has(a.ruleId));
                if (fresh.length > 0) {
                  preScreenAlerts.push(...fresh);
                  options.onPreScreenAlerts?.(fresh);
                }
              },
              onCalculatorResult: options.onCalculatorResult,
              onWorkbenchPatch: options.onWorkbenchPatch,
              onCitation: options.onCitation,
              onWebCitation: options.onWebCitation,
              onProjectUpdateProposal: (prop) => {
                proposals.push(prop);
                options.onProjectUpdateProposal?.(prop);
              },
              onDraftArtifactSaved: (art) => {
                if (!createdArtifactIds.includes(art.id)) createdArtifactIds.push(art.id);
                options.onDraftArtifactSaved?.(art);
              }
            });

            const serializedRes = JSON.stringify(resultPayload);
            if (tc.name === 'search_project_documents' || tc.name === 'read_project_document') {
              vaultGroundingParts.push(serializedRes);
            } else {
              kbGroundingParts.push(serializedRes);
            }
          }

          record.status = 'done';
          record.result = resultPayload;
          record.durationMs = Math.round(performance.now() - started);
          options.onToolCallFinish?.({ ...record });

          agentMessages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: JSON.stringify(resultPayload)
          });
        } catch (toolErr) {
          const msg = toolErr instanceof Error ? toolErr.message : String(toolErr);
          record.status = 'error';
          record.error = msg;
          record.durationMs = Math.round(performance.now() - started);
          options.onToolCallFinish?.({ ...record });

          agentMessages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: JSON.stringify({ error: msg })
          });
        }
      }

      options.onTraceUpdate?.(buildTraceSnapshot());

      const workbenchCallsSoFar = executedToolRecords.filter(
        (r) => r.name === 'update_matter_workbench'
      ).length;
      const searchToolCounts = new Map<string, number>();
      for (const r of executedToolRecords) {
        if (
          r.name === 'search_legal_kb' ||
          r.name === 'search_federal_rules' ||
          r.name === 'search_templates_and_clauses' ||
          r.name === 'lookup_legal_glossary'
        ) {
          searchToolCounts.set(r.name, (searchToolCounts.get(r.name) ?? 0) + 1);
        }
      }
      const searchThrashing = Array.from(searchToolCounts.values()).some((c) => c >= 3);
      const hasIncompletePlan =
        workspaceMode === 'agent' &&
        Boolean(activePlan?.steps.some((s) => s.status === 'pending' || s.status === 'in_progress'));
      const planAwaitingApproval =
        workspaceMode === 'plan' && activePlan?.status === 'awaiting_approval';
      const draftRequestedNotSaved =
        workspaceMode === 'agent' &&
        /\b(?:save_work_product_draft|save\s+(?:the\s+|this\s+|a\s+|your\s+)?[\w\s-]{0,30}(?:draft|memo|brief|contract|nda|msa|letter|report|outline))\b/i.test(
          options.userText
        ) &&
        createdArtifactIds.length === 0;
      const overToolBudget =
        !draftRequestedNotSaved &&
        !hasIncompletePlan &&
        executedToolRecords.length >= 5 &&
        !turnResult.toolCalls.some((tc) => tc.name === 'search_project_documents');

      if (
        planAwaitingApproval ||
        allDuplicates ||
        workbenchCallsSoFar >= 2 ||
        (searchThrashing && !draftRequestedNotSaved && !hasIncompletePlan) ||
        overToolBudget
      ) {
        forceSynthesis = true;
        agentMessages.push({
          role: 'user',
          content: planAwaitingApproval
            ? 'The execution plan is now staged for user approval. Present a concise summary of the plan and ask the user to click Approve & Run or request revisions.'
            : 'You have sufficient grounded authorities above. Provide your complete, structured legal analysis now without calling additional tools.'
        });
      }
    }

    const finalText =
      finalAssistantText ||
      'I gathered the legal authorities and project context above. Could you clarify the governing state or specific outcome you are looking for?';

    // Auto-sync Risk & Urgency Tier from final answer into Matter Workbench when model omitted update_matter_workbench
    const didUpdateWorkbench = executedToolRecords.some((r) => r.name === 'update_matter_workbench');
    if (!didUpdateWorkbench && finalText) {
      const tierMatch = finalText.match(/Risk\s*(?:&|and)\s*Urgency:\s*Tier\s*([1-5])\b(?:\s*[—–-]\s*([^\n*]+))?/i);
      if (tierMatch) {
        const parsedTier = Number(tierMatch[1]) as 1 | 2 | 3 | 4 | 5;
        const summaryHint = tierMatch[2]?.trim().replace(/\*+$/, '').slice(0, 140);
        options.onWorkbenchPatch?.({
          workflowPhase: 'verify',
          riskTier: parsedTier,
          ...(summaryHint ? { riskSummary: summaryHint } : {})
        });
      }
    }

    const citationAudit = auditLegalCitations(finalText, {
      kbText: kbGroundingParts.join('\n'),
      vaultText: vaultGroundingParts.join('\n'),
      mcpText: mcpGroundingParts.join('\n')
    });

    const finalTrace = buildTraceSnapshot(citationAudit);
    options.onTraceUpdate?.(finalTrace);
    const artifactEdits = Array.from(editReceipts.values());
    return {
      preScreenAlerts,
      assistantText: finalText,
      toolCalls: executedToolRecords,
      projectUpdateProposals: proposals,
      createdArtifactIds,
      ...(artifactEdits.length > 0 ? { artifactEdits } : {}),
      ...(activePlan ? { executionPlan: activePlan } : {}),
      citationAudit,
      trace: finalTrace
    };
  } catch (err) {
    if (watchdogIntercept) {
      return {
        preScreenAlerts,
        assistantText: '',
        toolCalls: executedToolRecords,
        projectUpdateProposals: proposals,
        createdArtifactIds,
        citationAudit: [],
        trace: buildTraceSnapshot(),
        redactedByWatchdog: true,
        watchdogIntercept
      };
    }
    if (
      options.signal?.aborted ||
      (err instanceof DOMException && err.name === 'AbortError')
    ) {
      return {
        preScreenAlerts,
        assistantText: finalAssistantText,
        toolCalls: executedToolRecords,
        projectUpdateProposals: proposals,
        createdArtifactIds,
        citationAudit: [],
        trace: buildTraceSnapshot(),
        aborted: true
      };
    }
    throw err;
  } finally {
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
