import type { ChatAttachment } from '../types/ai';
import type {
  CaseFact,
  LegalArtifact,
  LegalArtifactKind,
  LegalArtifactSummary,
  LegalProject,
  MatterType,
  PrivilegeLogEntry,
  ProjectDeadline,
  ProjectDocument,
  ProjectDocumentSummary,
  ProjectDocumentType,
  ProjectNote,
  ProjectParty
} from '../types/legal';
import { parseLegalDocumentText } from '../utils/legalDocumentParser';
import { computeWordDiffStats } from '../utils/redlineDiff';
import { splitTextIntoSyntheticPages } from '../utils/attachments';
import {
  createId,
  getLocalStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';
import {
  deleteProjectVaultData,
  deleteVaultArtifact,
  deleteVaultDocument,
  getVaultArtifact,
  getVaultDocument,
  listAllVaultArtifacts,
  listAllVaultDocuments,
  listVaultArtifactsByProject,
  listVaultDocumentsByProject,
  putVaultArtifact,
  putVaultDocument
} from './vaultDb';

export const PROJECTS_SCHEMA_VERSION = 1;

interface PersistedProjectsState {
  schemaVersion: number;
  activeProjectId: string;
  projects: LegalProject[];
}

export interface ProjectBundleExport {
  format: 'docketkit_project_bundle_v1';
  exportedAt: string;
  projects: LegalProject[];
  documents: ProjectDocument[];
  artifacts: LegalArtifact[];
}

function formatBates(prefix: string, num: number): string {
  const cleanPrefix = (prefix || 'DOC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'DOC';
  return `${cleanPrefix}-${String(num).padStart(5, '0')}`;
}

export function createEmptyProject(overrides?: Partial<LegalProject>): LegalProject {
  const now = new Date().toISOString();
  return {
    schemaVersion: PROJECTS_SCHEMA_VERSION,
    id: createId('proj'),
    name: overrides?.name?.trim() || 'Sample Matter — General Legal Analysis',
    matterType: overrides?.matterType ?? 'contract_review',
    jurisdiction: overrides?.jurisdiction ?? 'US Federal / General US',
    jurisdictionStateCode: overrides?.jurisdictionStateCode,
    governingLaw: overrides?.governingLaw ?? '',
    courtOrForum: overrides?.courtOrForum ?? '',
    docketNumber: overrides?.docketNumber ?? '',
    clientRole: overrides?.clientRole ?? 'Reviewing Party',
    summary: overrides?.summary ?? '',
    parties: overrides?.parties ?? [],
    deadlines: overrides?.deadlines ?? [],
    facts: overrides?.facts ?? [],
    privilegeLog: overrides?.privilegeLog ?? [],
    notes: overrides?.notes ?? [],
    batesPrefix: overrides?.batesPrefix ?? 'MATTER',
    nextBatesNumber: overrides?.nextBatesNumber ?? 1,
    createdAt: overrides?.createdAt ?? now,
    updatedAt: overrides?.updatedAt ?? now
  };
}

function migrateProject(raw: unknown): LegalProject | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<LegalProject>;
  if (typeof obj.id !== 'string' || !obj.id) return null;
  const base = createEmptyProject({ id: obj.id, name: obj.name });
  return {
    ...base,
    ...obj,
    id: obj.id,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : 'Untitled Matter',
    parties: Array.isArray(obj.parties) ? obj.parties : [],
    deadlines: Array.isArray(obj.deadlines) ? obj.deadlines : [],
    facts: Array.isArray(obj.facts) ? obj.facts : [],
    privilegeLog: Array.isArray(obj.privilegeLog) ? obj.privilegeLog : [],
    notes: Array.isArray(obj.notes) ? obj.notes : [],
    nextBatesNumber:
      typeof obj.nextBatesNumber === 'number' && obj.nextBatesNumber >= 1
        ? obj.nextBatesNumber
        : 1
  };
}

function loadInitialProjects(): PersistedProjectsState {
  const raw = safeReadJSON<Partial<PersistedProjectsState> | null>(
    getLocalStorage(),
    STORAGE_KEYS.projects,
    null
  );
  if (raw && Array.isArray(raw.projects) && raw.projects.length > 0) {
    const valid = raw.projects
      .map(migrateProject)
      .filter((p): p is LegalProject => p !== null);
    if (valid.length > 0) {
      const activeId = valid.some((p) => p.id === raw.activeProjectId)
        ? String(raw.activeProjectId)
        : valid[0].id;
      return {
        schemaVersion: PROJECTS_SCHEMA_VERSION,
        activeProjectId: activeId,
        projects: valid
      };
    }
  }
  const initial = createEmptyProject({
    name: 'My First Legal Matter',
    matterType: 'contract_review',
    jurisdiction: 'US Federal / General US',
    batesPrefix: 'MAT1'
  });
  return {
    schemaVersion: PROJECTS_SCHEMA_VERSION,
    activeProjectId: initial.id,
    projects: [initial]
  };
}

function summarizeDoc(doc: ProjectDocument): ProjectDocumentSummary {
  return {
    id: doc.id,
    projectId: doc.projectId,
    name: doc.name,
    docType: doc.docType,
    batesStart: doc.batesStart,
    batesEnd: doc.batesEnd,
    pageCount: doc.pageCount,
    sizeBytes: doc.sizeBytes,
    clauseCount: doc.legalExtract.detectedClauses.length,
    detectedClauses: doc.legalExtract.detectedClauses.slice(0, 6),
    hasPrivilegeOrPii:
      doc.legalExtract.privilegeIndicators.length > 0 ||
      doc.legalExtract.piiIndicators.length > 0,
    uploadedAt: doc.uploadedAt
  };
}

function summarizeArtifact(art: LegalArtifact): LegalArtifactSummary {
  return {
    id: art.id,
    projectId: art.projectId,
    kind: art.kind,
    title: art.title,
    status: art.status,
    revisionCount: art.revisions.length + 1,
    charCount: art.contentMarkdown.length,
    updatedAt: art.updatedAt
  };
}

class ProjectsStore {
  projects = $state<LegalProject[]>([]);
  activeProjectId = $state<string>('');
  documentSummaries = $state<Record<string, ProjectDocumentSummary[]>>({});
  artifactSummaries = $state<Record<string, LegalArtifactSummary[]>>({});
  vaultLoaded = $state<boolean>(false);

  constructor() {
    const loaded = loadInitialProjects();
    this.projects = loaded.projects;
    this.activeProjectId = loaded.activeProjectId;
  }

  get activeProject(): LegalProject {
    const found = this.projects.find((p) => p.id === this.activeProjectId);
    if (found) return found;
    if (this.projects.length === 0) {
      const fresh = createEmptyProject({ name: 'My First Legal Matter' });
      this.projects = [fresh];
      this.activeProjectId = fresh.id;
      return fresh;
    }
    this.activeProjectId = this.projects[0].id;
    return this.projects[0];
  }

  get activeDocuments(): ProjectDocumentSummary[] {
    return this.documentSummaries[this.activeProject.id] ?? [];
  }

  get activeArtifacts(): LegalArtifactSummary[] {
    return this.artifactSummaries[this.activeProject.id] ?? [];
  }

  get activeTotalBadgeCount(): number {
    const p = this.activeProject;
    return (
      this.activeDocuments.length +
      this.activeArtifacts.length +
      p.facts.length +
      p.deadlines.length
    );
  }

  async hydrateVault(): Promise<void> {
    const [docs, arts] = await Promise.all([listAllVaultDocuments(), listAllVaultArtifacts()]);
    const docMap: Record<string, ProjectDocumentSummary[]> = {};
    for (const d of docs) {
      if (!docMap[d.projectId]) docMap[d.projectId] = [];
      docMap[d.projectId].push(summarizeDoc(d));
    }
    for (const list of Object.values(docMap)) {
      list.sort((a, b) => a.batesStart.localeCompare(b.batesStart));
    }

    const artMap: Record<string, LegalArtifactSummary[]> = {};
    for (const a of arts) {
      if (!artMap[a.projectId]) artMap[a.projectId] = [];
      artMap[a.projectId].push(summarizeArtifact(a));
    }
    for (const list of Object.values(artMap)) {
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }

    this.documentSummaries = docMap;
    this.artifactSummaries = artMap;
    this.vaultLoaded = true;
  }

  persist(): void {
    const payload: PersistedProjectsState = {
      schemaVersion: PROJECTS_SCHEMA_VERSION,
      activeProjectId: this.activeProjectId,
      projects: this.projects
    };
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.projects, payload);
  }

  getProjectById(id: string | null | undefined): LegalProject | null {
    if (!id) return null;
    return this.projects.find((p) => p.id === id) ?? null;
  }

  createProject(input: {
    name: string;
    matterType?: MatterType;
    jurisdiction?: string;
    jurisdictionStateCode?: string;
    governingLaw?: string;
    courtOrForum?: string;
    docketNumber?: string;
    clientRole?: string;
    summary?: string;
    batesPrefix?: string;
  }): LegalProject {
    const cleanPrefix =
      input.batesPrefix ||
      input.name
        .replace(/[^A-Za-z0-9]/g, '')
        .toUpperCase()
        .slice(0, 6) ||
      'MATTER';
    const fresh = createEmptyProject({
      ...input,
      batesPrefix: cleanPrefix
    });
    this.projects.unshift(fresh);
    this.activeProjectId = fresh.id;
    this.persist();
    return fresh;
  }

  selectProject(id: string): void {
    if (this.projects.some((p) => p.id === id)) {
      this.activeProjectId = id;
      this.persist();
    }
  }

  updateProjectMeta(
    projectId: string,
    patch: Partial<
      Pick<
        LegalProject,
        | 'name'
        | 'matterType'
        | 'jurisdiction'
        | 'jurisdictionStateCode'
        | 'governingLaw'
        | 'courtOrForum'
        | 'docketNumber'
        | 'clientRole'
        | 'summary'
        | 'batesPrefix'
      >
    >
  ): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    Object.assign(p, patch);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  async deleteProject(projectId: string): Promise<void> {
    await deleteProjectVaultData(projectId);
    delete this.documentSummaries[projectId];
    delete this.artifactSummaries[projectId];
    this.projects = this.projects.filter((p) => p.id !== projectId);
    if (this.projects.length === 0) {
      const fresh = createEmptyProject({ name: 'My First Legal Matter' });
      this.projects = [fresh];
      this.activeProjectId = fresh.id;
    } else if (this.activeProjectId === projectId) {
      this.activeProjectId = this.projects[0].id;
    }
    this.persist();
  }

  // --- Parties, Deadlines, Facts, Privilege Log & Notes ---

  addParty(projectId: string, party: Omit<ProjectParty, 'id'>): ProjectParty | null {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p || !party.name.trim()) return null;
    const entry: ProjectParty = { id: createId('pty'), ...party, name: party.name.trim() };
    p.parties.push(entry);
    p.updatedAt = new Date().toISOString();
    this.persist();
    return entry;
  }

  removeParty(projectId: string, partyId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.parties = p.parties.filter((x) => x.id !== partyId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  addDeadline(projectId: string, deadline: Omit<ProjectDeadline, 'id'>): ProjectDeadline | null {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p || !deadline.label.trim()) return null;
    const entry: ProjectDeadline = { id: createId('dl'), ...deadline, label: deadline.label.trim() };
    p.deadlines.push(entry);
    p.deadlines.sort((a, b) => a.date.localeCompare(b.date));
    p.updatedAt = new Date().toISOString();
    this.persist();
    return entry;
  }

  toggleDeadlineStatus(projectId: string, deadlineId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    const dl = p?.deadlines.find((d) => d.id === deadlineId);
    if (!p || !dl) return;
    dl.status = dl.status === 'completed' ? 'upcoming' : 'completed';
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  removeDeadline(projectId: string, deadlineId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.deadlines = p.deadlines.filter((x) => x.id !== deadlineId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  addFact(projectId: string, fact: Omit<CaseFact, 'id' | 'createdAt'>): CaseFact | null {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p || !fact.event.trim()) return null;
    const entry: CaseFact = {
      id: createId('fact'),
      ...fact,
      event: fact.event.trim(),
      createdAt: new Date().toISOString()
    };
    p.facts.push(entry);
    p.facts.sort((a, b) => a.date.localeCompare(b.date));
    p.updatedAt = new Date().toISOString();
    this.persist();
    return entry;
  }

  verifyFact(projectId: string, factId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    const f = p?.facts.find((x) => x.id === factId);
    if (!p || !f) return;
    f.verificationStatus = f.verificationStatus === 'verified' ? 'ai_extracted' : 'verified';
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  removeFact(projectId: string, factId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.facts = p.facts.filter((x) => x.id !== factId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  addPrivilegeEntry(
    projectId: string,
    entry: Omit<PrivilegeLogEntry, 'id' | 'createdAt'>
  ): PrivilegeLogEntry | null {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p || !entry.documentDescription.trim()) return null;
    const created: PrivilegeLogEntry = {
      id: createId('priv'),
      ...entry,
      createdAt: new Date().toISOString()
    };
    p.privilegeLog.push(created);
    p.updatedAt = new Date().toISOString();
    this.persist();
    return created;
  }

  removePrivilegeEntry(projectId: string, entryId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.privilegeLog = p.privilegeLog.filter((x) => x.id !== entryId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  addNote(projectId: string, note: Omit<ProjectNote, 'id' | 'createdAt'>): ProjectNote | null {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p || !note.note.trim()) return null;
    const created: ProjectNote = {
      id: createId('note'),
      ...note,
      note: note.note.trim(),
      createdAt: new Date().toISOString()
    };
    p.notes.unshift(created);
    p.updatedAt = new Date().toISOString();
    this.persist();
    return created;
  }

  removeNote(projectId: string, noteId: string): void {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.notes = p.notes.filter((x) => x.id !== noteId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  // --- Discovery Vault Documents (IndexedDB) ---

  async addAttachmentToVault(
    projectId: string,
    att: ChatAttachment,
    docType: ProjectDocumentType = 'other'
  ): Promise<ProjectDocument | null> {
    const p = this.projects.find((x) => x.id === projectId);
    if (!p) return null;

    const rawText = att.extractedText ?? '';
    const rawPages =
      att.pages && att.pages.length > 0
        ? att.pages
        : rawText
          ? splitTextIntoSyntheticPages(rawText)
          : [{ pageNumber: 1, text: '[Image / Scanned Exhibit — No Selectable Text]' }];

    const startNum = p.nextBatesNumber;
    const pages = rawPages.map((pg, idx) => ({
      pageNumber: pg.pageNumber || idx + 1,
      batesNumber: formatBates(p.batesPrefix, startNum + idx),
      text: pg.text
    }));
    const endNum = startNum + Math.max(1, pages.length) - 1;
    p.nextBatesNumber = endNum + 1;

    const inferredType: ProjectDocumentType =
      docType !== 'other'
        ? docType
        : att.kind === 'audio'
          ? 'audio_transcript'
          : att.legalExtract && att.legalExtract.detectedClauses.length >= 2
            ? 'contract'
            : /complaint|motion|brief|order|summons/i.test(att.name)
              ? 'pleading'
              : /email|letter|memo|correspondence|\.eml$/i.test(att.name)
                ? 'correspondence'
                : /deposition|transcript|\.srt$|\.vtt$/i.test(att.name)
                  ? 'deposition'
                  : 'evidence_exhibit';

    const doc: ProjectDocument = {
      id: createId('doc'),
      projectId,
      name: att.name,
      docType: inferredType,
      batesStart: formatBates(p.batesPrefix, startNum),
      batesEnd: formatBates(p.batesPrefix, endNum),
      mimeType: att.mimeType,
      sizeBytes: att.sizeBytes,
      pageCount: pages.length,
      extractedText: rawText || pages.map((pg) => pg.text).join('\n\n'),
      pages,
      scannedPageImages: att.scannedPageImages,
      audioDataUrl: att.audioDataUrl,
      audioDurationSec: att.audioDurationSec,
      legalExtract: att.legalExtract ?? parseLegalDocumentText(rawText),
      uploadedAt: new Date().toISOString()
    };

    await putVaultDocument(doc);
    const list = [...(this.documentSummaries[projectId] ?? []), summarizeDoc(doc)];
    list.sort((a, b) => a.batesStart.localeCompare(b.batesStart));
    this.documentSummaries = { ...this.documentSummaries, [projectId]: list };
    p.updatedAt = new Date().toISOString();
    this.persist();
    return doc;
  }

  async getProjectDocuments(projectId: string): Promise<ProjectDocument[]> {
    return listVaultDocumentsByProject(projectId);
  }

  async getDocumentById(docId: string): Promise<ProjectDocument | null> {
    return getVaultDocument(docId);
  }

  async removeDocument(projectId: string, docId: string): Promise<void> {
    await deleteVaultDocument(docId);
    const list = (this.documentSummaries[projectId] ?? []).filter((d) => d.id !== docId);
    this.documentSummaries = { ...this.documentSummaries, [projectId]: list };
  }

  // --- Structured Work Product Drafts (IndexedDB) ---

  async saveArtifactDraft(input: {
    projectId: string;
    artifactId?: string;
    kind: LegalArtifactKind;
    title: string;
    contentMarkdown: string;
    templateId?: string;
    status?: LegalArtifact['status'];
    revisionNote?: string;
    author?: 'user' | 'ai' | 'restore';
    sessionId?: string;
  }): Promise<LegalArtifact> {
    const now = new Date().toISOString();
    const existing = input.artifactId ? await getVaultArtifact(input.artifactId) : null;

    let artifact: LegalArtifact;
    if (existing && existing.projectId === input.projectId) {
      const normalizedPrev = existing.revisions.map((r, idx) => ({
        id: r.id ?? `rev_${idx + 1}`,
        versionNumber: r.versionNumber ?? idx + 1,
        savedAt: r.savedAt,
        author: r.author ?? ('user' as const),
        note: r.note,
        contentMarkdown: r.contentMarkdown,
        ...(r.sessionId ? { sessionId: r.sessionId } : {}),
        ...(r.diffSummary ? { diffSummary: r.diffSummary } : {})
      }));
      const prevVersionNum = normalizedPrev.length + 1;
      const diffStats = computeWordDiffStats(existing.contentMarkdown, input.contentMarkdown);
      const revisions = [
        ...normalizedPrev.slice(-29),
        {
          id: createId('rev'),
          versionNumber: prevVersionNum,
          savedAt: existing.updatedAt,
          author: input.author ?? 'user',
          note:
            input.revisionNote ||
            (input.author === 'ai'
              ? `Before AI edit (v${prevVersionNum})`
              : input.author === 'restore'
                ? `Before restore (v${prevVersionNum})`
                : `Revision v${prevVersionNum}`),
          contentMarkdown: existing.contentMarkdown,
          ...(input.sessionId ? { sessionId: input.sessionId } : {}),
          diffSummary: diffStats
        }
      ];
      artifact = {
        ...existing,
        kind: input.kind || existing.kind,
        title: input.title.trim() || existing.title,
        contentMarkdown: input.contentMarkdown,
        status: input.status ?? existing.status,
        revisions,
        updatedAt: now
      };
    } else {
      artifact = {
        id: createId('art'),
        projectId: input.projectId,
        kind: input.kind,
        title: input.title.trim() || 'Untitled Legal Draft',
        contentMarkdown: input.contentMarkdown,
        templateId: input.templateId,
        status: input.status ?? 'ai_draft',
        revisions: [],
        createdAt: now,
        updatedAt: now
      };
    }

    await putVaultArtifact(artifact);
    const prev = (this.artifactSummaries[input.projectId] ?? []).filter(
      (a) => a.id !== artifact.id
    );
    const next = [summarizeArtifact(artifact), ...prev].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    this.artifactSummaries = { ...this.artifactSummaries, [input.projectId]: next };

    const p = this.projects.find((x) => x.id === input.projectId);
    if (p) {
      p.updatedAt = now;
      this.persist();
    }
    return artifact;
  }

  async restoreArtifactRevision(
    projectId: string,
    artifactId: string,
    revisionIndexOrId: number | string
  ): Promise<LegalArtifact | null> {
    const existing = await getVaultArtifact(artifactId);
    if (!existing || existing.projectId !== projectId) return null;
    const rev =
      typeof revisionIndexOrId === 'number'
        ? existing.revisions[revisionIndexOrId]
        : existing.revisions.find((r, idx) => (r.id ?? `rev_${idx + 1}`) === revisionIndexOrId);
    if (!rev) return null;
    const targetLabel = rev.versionNumber ? `v${rev.versionNumber}` : 'previous version';
    return this.saveArtifactDraft({
      projectId,
      artifactId,
      kind: existing.kind,
      title: existing.title,
      contentMarkdown: rev.contentMarkdown,
      status: existing.status,
      author: 'restore',
      revisionNote: `Restored ${targetLabel}`
    });
  }

  async getProjectArtifacts(projectId: string): Promise<LegalArtifact[]> {
    return listVaultArtifactsByProject(projectId);
  }

  async getArtifactById(artifactId: string): Promise<LegalArtifact | null> {
    return getVaultArtifact(artifactId);
  }

  async removeArtifact(projectId: string, artifactId: string): Promise<void> {
    await deleteVaultArtifact(artifactId);
    const list = (this.artifactSummaries[projectId] ?? []).filter((a) => a.id !== artifactId);
    this.artifactSummaries = { ...this.artifactSummaries, [projectId]: list };
  }

  // --- AI Context Serialization ---

  serializeProjectForAI(projectId: string | null, compact: boolean): Record<string, unknown> {
    const p = this.getProjectById(projectId);
    if (!p) {
      return {
        enabled: false,
        note: 'No active project attached (General Legal Q&A mode).'
      };
    }
    const docs = this.documentSummaries[p.id] ?? [];
    const arts = this.artifactSummaries[p.id] ?? [];
    return {
      projectId: p.id,
      name: p.name,
      matterType: p.matterType,
      jurisdiction: p.jurisdiction,
      jurisdictionStateCode: p.jurisdictionStateCode || undefined,
      governingLaw: p.governingLaw || undefined,
      courtOrForum: p.courtOrForum || undefined,
      docketNumber: p.docketNumber || undefined,
      clientRole: p.clientRole,
      summary: p.summary || undefined,
      parties: p.parties.slice(0, compact ? 6 : 20).map((pt) => ({
        name: pt.name,
        role: pt.role,
        counsel: pt.counsel || undefined
      })),
      upcomingDeadlines: p.deadlines
        .filter((d) => d.status !== 'completed')
        .slice(0, compact ? 5 : 15)
        .map((d) => ({ label: d.label, date: d.date, type: d.type, ruleBasis: d.ruleBasis })),
      vaultDocuments: docs.slice(0, compact ? 6 : 30).map((d) => ({
        docId: d.id,
        citationToken: `[[doc:${d.id}]]`,
        name: d.name,
        docType: d.docType,
        batesRange: `${d.batesStart}..${d.batesEnd}`,
        pageCount: d.pageCount,
        detectedClauses: d.detectedClauses
      })),
      existingDrafts: arts.slice(0, compact ? 4 : 15).map((a) => ({
        artifactId: a.id,
        title: a.title,
        kind: a.kind,
        status: a.status
      })),
      keyFactsCount: p.facts.length,
      recentFacts: p.facts.slice(0, compact ? 5 : 20).map((f) => ({
        date: f.date,
        event: f.event,
        batesOrPage: f.batesOrPage,
        favorability: f.favorability
      })),
      pinnedNotes: p.notes
        .filter((n) => n.pinned || !compact)
        .slice(0, compact ? 4 : 12)
        .map((n) => `[${n.category}] ${n.note}`),
      ...(p.housePlaybook?.length
        ? {
            houseContractPlaybook: p.housePlaybook.slice(0, compact ? 5 : 15).map((r) => ({
              topic: r.clauseTopic,
              preferred: r.preferredPosition,
              fallback: r.fallbackPosition,
              walkAway: r.walkAwayRedLine
            }))
          }
        : {}),
      ...(p.proofMatrix?.length
        ? {
            proofMatrixSummary: p.proofMatrix.slice(0, compact ? 5 : 15).map((el) => ({
              claim: el.claimOrDefense,
              element: el.elementName,
              status: el.status,
              batesRefs: el.batesRefs
            }))
          }
        : {})
    };
  }

  // --- House Contract Playbook Rules ---

  addHousePlaybookRule(
    projectId: string,
    rule: {
      clauseTopic: string;
      preferredPosition: string;
      fallbackPosition: string;
      walkAwayRedLine: string;
    }
  ): void {
    const p = this.getProjectById(projectId);
    if (!p || !rule.clauseTopic.trim()) return;
    if (!p.housePlaybook) p.housePlaybook = [];
    p.housePlaybook.push({
      id: createId('hpr'),
      clauseTopic: rule.clauseTopic.trim(),
      preferredPosition: rule.preferredPosition.trim(),
      fallbackPosition: rule.fallbackPosition.trim(),
      walkAwayRedLine: rule.walkAwayRedLine.trim()
    });
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  removeHousePlaybookRule(projectId: string, ruleId: string): void {
    const p = this.getProjectById(projectId);
    if (!p || !p.housePlaybook) return;
    p.housePlaybook = p.housePlaybook.filter((r) => r.id !== ruleId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  // --- Element-by-Element Case Proof Matrix ---

  addProofElement(
    projectId: string,
    el: {
      claimOrDefense: string;
      elementName: string;
      burdenOfProof?: string;
      supportingFacts?: string;
      adverseFacts?: string;
      batesRefs?: string[];
      gapNotes?: string;
      status?: 'proven' | 'contested' | 'gap' | 'adverse';
    }
  ): void {
    const p = this.getProjectById(projectId);
    if (!p || !el.elementName.trim()) return;
    if (!p.proofMatrix) p.proofMatrix = [];
    p.proofMatrix.push({
      id: createId('pm'),
      claimOrDefense: el.claimOrDefense.trim() || 'Primary Claim',
      elementName: el.elementName.trim(),
      burdenOfProof: el.burdenOfProof?.trim() || 'Preponderance of Evidence',
      supportingFacts: el.supportingFacts?.trim() || '',
      adverseFacts: el.adverseFacts?.trim() || '',
      batesRefs: el.batesRefs ?? [],
      gapNotes: el.gapNotes?.trim() || '',
      status: el.status ?? 'gap'
    });
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  updateProofElement(
    projectId: string,
    elementId: string,
    patch: Partial<{
      supportingFacts: string;
      adverseFacts: string;
      batesRefs: string[];
      gapNotes: string;
      status: 'proven' | 'contested' | 'gap' | 'adverse';
    }>
  ): void {
    const p = this.getProjectById(projectId);
    const target = p?.proofMatrix?.find((e) => e.id === elementId);
    if (!p || !target) return;
    Object.assign(target, patch);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  removeProofElement(projectId: string, elementId: string): void {
    const p = this.getProjectById(projectId);
    if (!p || !p.proofMatrix) return;
    p.proofMatrix = p.proofMatrix.filter((e) => e.id !== elementId);
    p.updatedAt = new Date().toISOString();
    this.persist();
  }

  seedProofMatrixTemplate(
    projectId: string,
    template: 'breach_of_contract' | 'negligence' | 'fraud_9b' | 'preliminary_injunction'
  ): void {
    const presets: Record<
      typeof template,
      Array<{ claimOrDefense: string; elementName: string; burdenOfProof: string }>
    > = {
      breach_of_contract: [
        { claimOrDefense: 'Breach of Contract', elementName: '1. Valid, Enforceable Contract (Offer, Acceptance, Consideration)', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Breach of Contract', elementName: '2. Plaintiff’s Performance or Excused Non-Performance', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Breach of Contract', elementName: '3. Defendant’s Material Breach of Express/Implied Term', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Breach of Contract', elementName: '4. Causation & Resulting Calculable Damages', burdenOfProof: 'Preponderance' }
      ],
      negligence: [
        { claimOrDefense: 'Negligence', elementName: '1. Legal Duty of Care Owed to Plaintiff', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Negligence', elementName: '2. Breach of Standard of Care', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Negligence', elementName: '3. Actual & Proximate Causation', burdenOfProof: 'Preponderance' },
        { claimOrDefense: 'Negligence', elementName: '4. Cognizable Damages (Check State Comparative Fault Bar)', burdenOfProof: 'Preponderance' }
      ],
      fraud_9b: [
        { claimOrDefense: 'Fraud (FRCP 9(b))', elementName: '1. Material Misrepresentation (Who, What, When, Where)', burdenOfProof: 'Clear & Convincing' },
        { claimOrDefense: 'Fraud (FRCP 9(b))', elementName: '2. Knowledge of Falsity (Scienter)', burdenOfProof: 'Clear & Convincing' },
        { claimOrDefense: 'Fraud (FRCP 9(b))', elementName: '3. Intent to Induce Reliance', burdenOfProof: 'Clear & Convincing' },
        { claimOrDefense: 'Fraud (FRCP 9(b))', elementName: '4. Justifiable Reliance & Pecuniary Damages', burdenOfProof: 'Clear & Convincing' }
      ],
      preliminary_injunction: [
        { claimOrDefense: 'FRCP 65 / Winter Factors', elementName: '1. Likelihood of Success on the Merits', burdenOfProof: 'Clear Showing' },
        { claimOrDefense: 'FRCP 65 / Winter Factors', elementName: '2. Likely Irreparable Harm Absent Relief (Money Inadequate)', burdenOfProof: 'Clear Showing' },
        { claimOrDefense: 'FRCP 65 / Winter Factors', elementName: '3. Balance of Equities Tips in Movant’s Favor', burdenOfProof: 'Clear Showing' },
        { claimOrDefense: 'FRCP 65 / Winter Factors', elementName: '4. Injunction Serves the Public Interest (+ Rule 65(c) Bond)', burdenOfProof: 'Clear Showing' }
      ]
    };
    for (const row of presets[template]) {
      this.addProofElement(projectId, row);
    }
  }

  /**
   * Saves OCR / Vision-AI extracted text back onto a scanned Discovery Vault page
   * so it immediately becomes full-text BM25 searchable across the project.
   */
  async updateDocumentPageText(
    docId: string,
    pageNumber: number,
    extractedPageText: string
  ): Promise<ProjectDocument | null> {
    const doc = await this.getDocumentById(docId);
    if (!doc) return null;
    const pg = doc.pages.find((p) => p.pageNumber === pageNumber);
    if (pg) {
      pg.text = extractedPageText.trim();
    } else {
      doc.pages.push({
        pageNumber,
        batesNumber: `${doc.batesStart.replace(/\d+$/, '')}${String(pageNumber).padStart(4, '0')}`,
        text: extractedPageText.trim()
      });
    }
    doc.extractedText = doc.pages.map((p) => `--- Page ${p.pageNumber} (${p.batesNumber}) ---\n${p.text}`).join('\n\n');
    doc.legalExtract = parseLegalDocumentText(doc.extractedText);
    await putVaultDocument(doc);
    await this.hydrateVault();
    return doc;
  }

  // --- Portable Backup Export / Import ---

  async exportBundle(projectIds?: string[], includeVaultDocs = true): Promise<ProjectBundleExport> {
    const selected = projectIds?.length
      ? this.projects.filter((p) => projectIds.includes(p.id))
      : this.projects;
    const idSet = new Set(selected.map((p) => p.id));

    const [allDocs, allArts] = await Promise.all([
      includeVaultDocs ? listAllVaultDocuments() : Promise.resolve([]),
      listAllVaultArtifacts()
    ]);

    return {
      format: 'docketkit_project_bundle_v1',
      exportedAt: new Date().toISOString(),
      projects: selected,
      documents: allDocs.filter((d) => idSet.has(d.projectId)),
      artifacts: allArts.filter((a) => idSet.has(a.projectId))
    };
  }

  async importBundle(bundle: ProjectBundleExport, mode: 'merge' | 'replace'): Promise<number> {
    if (!bundle || bundle.format !== 'docketkit_project_bundle_v1' || !Array.isArray(bundle.projects)) {
      throw new Error('Invalid DocketKit project bundle file.');
    }
    const validProjects = bundle.projects
      .map(migrateProject)
      .filter((p): p is LegalProject => p !== null);
    if (validProjects.length === 0) {
      throw new Error('Bundle contains no valid legal projects.');
    }

    if (mode === 'replace') {
      for (const existing of this.projects) {
        await deleteProjectVaultData(existing.id);
      }
      this.projects = validProjects;
      this.activeProjectId = validProjects[0].id;
    } else {
      for (const incoming of validProjects) {
        const idx = this.projects.findIndex((p) => p.id === incoming.id);
        if (idx >= 0) {
          this.projects[idx] = incoming;
        } else {
          this.projects.push(incoming);
        }
      }
    }

    if (Array.isArray(bundle.documents)) {
      for (const doc of bundle.documents) {
        await putVaultDocument(doc);
      }
    }
    if (Array.isArray(bundle.artifacts)) {
      for (const art of bundle.artifacts) {
        await putVaultArtifact(art);
      }
    }

    this.persist();
    await this.hydrateVault();
    return validProjects.length;
  }

  reloadFromStorage(): void {
    const loaded = loadInitialProjects();
    this.projects = loaded.projects;
    this.activeProjectId = loaded.activeProjectId;
  }
}

export const projectsStore = new ProjectsStore();
