import type {
  ExecutionPlan,
  IracNotes,
  IssueMatrixItem,
  LegalCalculatorResult,
  LegalRiskAlert,
  MatterWorkbench,
  RiskTier,
  WebCitationRef,
  WorkflowPhase,
  WorkspaceMode
} from '../types/legal';
import type { ChatMessage, ChatSession, TurnIntrospectionTrace } from '../types/ai';
import { compactAttachmentsForStorage } from '../utils/attachments';
import { compactTraceForStorage } from '../utils/traceSanitizer';
import {
  createId,
  getLocalStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';

export const SESSIONS_SCHEMA_VERSION = 1;

interface PersistedSessionsState {
  schemaVersion: number;
  activeSessionId: string;
  sessions: ChatSession[];
}

export function createEmptyWorkbench(): MatterWorkbench {
  return {
    workflowPhase: 'intake',
    matterHeadline: '',
    jurisdictionDetected: '',
    riskTier: null,
    riskSummary: '',
    issuesMatrix: [],
    riskFlagsDetected: [],
    calculatorResults: [],
    actionItemsAndNextSteps: [],
    iracNotes: {},
    citedKbIds: [],
    citedRuleIds: [],
    citedTemplateIds: [],
    citedClauseIds: [],
    citedGlossaryIds: [],
    citedStateCodes: [],
    citedDocIds: [],
    citedWebRefs: [],
    linkedArtifactIds: [],
    updatedAt: new Date().toISOString()
  };
}

export function createNewSession(
  projectId: string | null = null,
  includeProjectContext = true,
  title = 'New Legal Session',
  workspaceMode: WorkspaceMode = 'agent'
): ChatSession {
  const now = new Date().toISOString();
  return {
    id: createId('chat'),
    projectId,
    includeProjectContext: projectId ? includeProjectContext : false,
    workspaceMode,
    activePlan: null,
    title,
    autoTitled: true,
    createdAt: now,
    updatedAt: now,
    messages: [],
    workbench: createEmptyWorkbench(),
    riskAlerts: []
  };
}

function migrateSession(raw: unknown): ChatSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<ChatSession>;
  if (typeof obj.id !== 'string') return null;
  const emptyWb = createEmptyWorkbench();
  const mode: WorkspaceMode =
    obj.workspaceMode === 'ask' || obj.workspaceMode === 'plan' || obj.workspaceMode === 'agent'
      ? obj.workspaceMode
      : 'agent';
  return {
    id: obj.id,
    projectId: typeof obj.projectId === 'string' ? obj.projectId : null,
    includeProjectContext: obj.includeProjectContext !== false && Boolean(obj.projectId),
    workspaceMode: mode,
    activePlan: obj.activePlan ?? null,
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title : 'Legal Session',
    autoTitled: obj.autoTitled !== false,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    messages: Array.isArray(obj.messages)
      ? obj.messages.map((m) => ({ ...m, streaming: false }))
      : [],
    workbench: {
      ...emptyWb,
      ...(obj.workbench ?? {}),
      iracNotes: { ...(obj.workbench?.iracNotes ?? {}) }
    },
    riskAlerts: Array.isArray(obj.riskAlerts) ? obj.riskAlerts : []
  };
}

function loadInitialSessions(): PersistedSessionsState {
  const raw = safeReadJSON<Partial<PersistedSessionsState> | null>(
    getLocalStorage(),
    STORAGE_KEYS.sessions,
    null
  );
  if (raw && Array.isArray(raw.sessions) && raw.sessions.length > 0) {
    const valid = raw.sessions
      .map(migrateSession)
      .filter((s): s is ChatSession => s !== null);
    if (valid.length > 0) {
      const activeId = valid.some((s) => s.id === raw.activeSessionId)
        ? String(raw.activeSessionId)
        : valid[0].id;
      return {
        schemaVersion: SESSIONS_SCHEMA_VERSION,
        activeSessionId: activeId,
        sessions: valid
      };
    }
  }
  const initial = createNewSession(null, false);
  return {
    schemaVersion: SESSIONS_SCHEMA_VERSION,
    activeSessionId: initial.id,
    sessions: [initial]
  };
}

export interface WorkbenchPatch {
  workflowPhase?: WorkflowPhase;
  matterHeadline?: string;
  jurisdictionDetected?: string;
  riskTier?: RiskTier;
  riskSummary?: string;
  issuesMatrix?: IssueMatrixItem[];
  actionItemsAndNextSteps?: string[];
  iracNotes?: IracNotes;
}

export type LegalCitationKind =
  | 'kb'
  | 'rule'
  | 'tpl'
  | 'clause'
  | 'gloss'
  | 'state'
  | 'doc';

class SessionsStore {
  sessions = $state<ChatSession[]>([]);
  activeSessionId = $state<string>('');

  constructor() {
    const loaded = loadInitialSessions();
    this.sessions = loaded.sessions;
    this.activeSessionId = loaded.activeSessionId;
  }

  get activeSession(): ChatSession {
    const found = this.sessions.find((s) => s.id === this.activeSessionId);
    if (found) return found;
    if (this.sessions.length === 0) {
      const fresh = createNewSession(null, false);
      this.sessions = [fresh];
      this.activeSessionId = fresh.id;
      return fresh;
    }
    this.activeSessionId = this.sessions[0].id;
    return this.sessions[0];
  }

  sessionsForProject(projectId: string | null): ChatSession[] {
    if (!projectId) return this.sessions;
    return this.sessions.filter((s) => s.projectId === projectId || s.projectId === null);
  }

  persist(): void {
    const compactedSessions = this.sessions.map((s) => ({
      ...s,
      messages: s.messages.map((m) => {
        const next: ChatMessage = { ...m };
        if (m.attachments?.length) {
          next.attachments = compactAttachmentsForStorage(m.attachments);
        }
        if (m.trace) {
          next.trace = compactTraceForStorage(m.trace);
        }
        return next;
      })
    }));
    const payload: PersistedSessionsState = {
      schemaVersion: SESSIONS_SCHEMA_VERSION,
      activeSessionId: this.activeSessionId,
      sessions: compactedSessions
    };
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.sessions, payload);
  }

  createSession(projectId: string | null = null, includeProjectContext = true): ChatSession {
    const fresh = createNewSession(projectId, includeProjectContext);
    this.sessions.unshift(fresh);
    this.activeSessionId = fresh.id;
    this.persist();
    return fresh;
  }

  selectSession(id: string): void {
    if (this.sessions.some((s) => s.id === id)) {
      this.activeSessionId = id;
      this.persist();
    }
  }

  assignSessionProject(sessionId: string, projectId: string | null): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    session.projectId = projectId;
    session.includeProjectContext = Boolean(projectId);
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  toggleIncludeProjectContext(id: string, value?: boolean): void {
    const session = this.sessions.find((s) => s.id === id);
    if (!session) return;
    session.includeProjectContext = value !== undefined ? value : !session.includeProjectContext;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  renameSession(id: string, title: string): void {
    const session = this.sessions.find((s) => s.id === id);
    if (!session || !title.trim()) return;
    session.title = title.trim().slice(0, 80);
    session.autoTitled = false;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  deleteSession(id: string): void {
    this.sessions = this.sessions.filter((s) => s.id !== id);
    if (this.sessions.length === 0) {
      const fresh = createNewSession(null, false);
      this.sessions = [fresh];
      this.activeSessionId = fresh.id;
    } else if (this.activeSessionId === id) {
      this.activeSessionId = this.sessions[0].id;
    }
    this.persist();
  }

  clearAllSessions(defaultProjectId: string | null = null): void {
    const fresh = createNewSession(defaultProjectId, Boolean(defaultProjectId));
    this.sessions = [fresh];
    this.activeSessionId = fresh.id;
    this.persist();
  }

  addMessage(sessionId: string, message: ChatMessage): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    session.messages.push(message);
    if (message.role === 'user' && session.autoTitled && session.messages.length <= 2) {
      const clean = message.content.replace(/\s+/g, ' ').trim();
      session.title = clean.length > 48 ? `${clean.slice(0, 48)}…` : clean || 'Legal Session';
    }
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  updateMessageTrace(sessionId: string, messageId: string, trace: TurnIntrospectionTrace): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    const msg = session?.messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.trace = trace;
  }

  addRiskAlerts(sessionId: string, alerts: LegalRiskAlert[]): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session || alerts.length === 0) return;

    for (const alert of alerts) {
      if (!session.riskAlerts.some((e) => e.ruleId === alert.ruleId)) {
        session.riskAlerts.push(alert);
      }
      if (!session.workbench.riskFlagsDetected.some((e) => e.ruleId === alert.ruleId)) {
        session.workbench.riskFlagsDetected.push(alert);
      }
      if (
        alert.category !== 'privilege_pii' &&
        (session.workbench.riskTier === null || alert.tier < session.workbench.riskTier)
      ) {
        session.workbench.riskTier = alert.tier;
        if (!session.workbench.riskSummary) {
          session.workbench.riskSummary = alert.immediateAction;
        }
      }
    }
    session.workbench.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  addCalculatorResult(sessionId: string, result: LegalCalculatorResult): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    const idx = session.workbench.calculatorResults.findIndex(
      (c) => c.calculator === result.calculator
    );
    if (idx >= 0) {
      session.workbench.calculatorResults[idx] = result;
    } else {
      session.workbench.calculatorResults.push(result);
    }
    session.workbench.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  addCitation(sessionId: string, kind: LegalCitationKind, id: string): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session || !id) return;
    const wb = session.workbench;
    const map: Record<LegalCitationKind, string[]> = {
      kb: wb.citedKbIds,
      rule: wb.citedRuleIds,
      tpl: wb.citedTemplateIds,
      clause: wb.citedClauseIds,
      gloss: wb.citedGlossaryIds,
      state: wb.citedStateCodes,
      doc: wb.citedDocIds
    };
    const arr = map[kind];
    if (!arr.includes(id)) {
      arr.push(id);
      this.persist();
    }
  }

  addWebCitation(sessionId: string, ref: WebCitationRef): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    if (!session.workbench.citedWebRefs.some((w) => w.id === ref.id || w.url === ref.url)) {
      session.workbench.citedWebRefs.push(ref);
      this.persist();
    }
  }

  linkArtifact(sessionId: string, artifactId: string): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    if (!session.workbench.linkedArtifactIds.includes(artifactId)) {
      session.workbench.linkedArtifactIds.unshift(artifactId);
      this.persist();
    }
  }

  patchWorkbench(sessionId: string, patch: WorkbenchPatch): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    const wb = session.workbench;

    if (patch.workflowPhase) wb.workflowPhase = patch.workflowPhase;
    if (patch.matterHeadline) {
      wb.matterHeadline = patch.matterHeadline;
      if (session.autoTitled) {
        session.title = patch.matterHeadline.slice(0, 56);
      }
    }
    if (patch.jurisdictionDetected) wb.jurisdictionDetected = patch.jurisdictionDetected;
    if (patch.riskTier !== undefined) {
      const hasDetTier1 = session.riskAlerts.some(
        (a) => a.source === 'deterministic_prescreen' && a.tier === 1 && a.category !== 'privilege_pii'
      );
      wb.riskTier = hasDetTier1 ? 1 : patch.riskTier;
    }
    if (patch.riskSummary) wb.riskSummary = patch.riskSummary;
    if (patch.issuesMatrix) wb.issuesMatrix = patch.issuesMatrix;
    if (patch.actionItemsAndNextSteps) {
      wb.actionItemsAndNextSteps = Array.from(
        new Set([...wb.actionItemsAndNextSteps, ...patch.actionItemsAndNextSteps])
      );
    }
    if (patch.iracNotes) wb.iracNotes = { ...wb.iracNotes, ...patch.iracNotes };

    wb.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  updateProposalStatus(
    sessionId: string,
    messageId: string,
    proposalId: string,
    status: 'accepted' | 'dismissed'
  ): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    const msg = session?.messages.find((m) => m.id === messageId);
    const prop = msg?.projectUpdateProposals?.find((p) => p.id === proposalId);
    if (!prop) return;
    prop.status = status;
    this.persist();
  }

  setWorkspaceMode(sessionId: string, mode: WorkspaceMode): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    session.workspaceMode = mode;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  setActivePlan(sessionId: string, plan: ExecutionPlan | null): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    session.activePlan = plan ? { ...plan, steps: plan.steps.map((s) => ({ ...s })) } : null;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  reloadFromStorage(): void {
    const loaded = loadInitialSessions();
    this.sessions = loaded.sessions;
    this.activeSessionId = loaded.activeSessionId;
  }
}

export const sessionsStore = new SessionsStore();
