import { getLocalStorage, safeReadJSON, safeWriteJSON, STORAGE_KEYS } from './storage';

export type AppTab = 'workspace' | 'projects' | 'library';
export type LibrarySubView =
  | 'research'
  | 'playbooks'
  | 'states'
  | 'rules'
  | 'templates'
  | 'glossary'
  | 'skills'
  | 'calculators';
export type ProjectSubView = 'overview' | 'tools' | 'vault' | 'matrix' | 'chronology' | 'drafts';
export type SettingsModalTab = 'providers' | 'mcp';
export type ThemeMode = 'light' | 'dark';

export const CONSENT_VERSION = '1.0';

export interface ConsentRecord {
  version: string;
  acceptedAt: string;
  checkboxes: {
    notLegalAdvice: boolean;
    verifyCitationsAndDeadlines: boolean;
    byokAndMcpNonLiability: boolean;
    confidentialityAndPrivilege: boolean;
  };
}

function detectInitialTheme(): ThemeMode {
  const saved = safeReadJSON<{ mode?: ThemeMode } | null>(
    getLocalStorage(),
    STORAGE_KEYS.theme,
    null
  );
  if (saved?.mode === 'light' || saved?.mode === 'dark') {
    return saved.mode;
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function loadConsentRecord(): ConsentRecord | null {
  const rec = safeReadJSON<ConsentRecord | null>(getLocalStorage(), STORAGE_KEYS.consent, null);
  if (
    rec &&
    rec.version === CONSENT_VERSION &&
    rec.checkboxes?.notLegalAdvice &&
    rec.checkboxes?.verifyCitationsAndDeadlines &&
    rec.checkboxes?.byokAndMcpNonLiability &&
    rec.checkboxes?.confidentialityAndPrivilege
  ) {
    return rec;
  }
  return null;
}

function loadOnboardingDismissed(): boolean {
  const rec = safeReadJSON<{ dismissed?: boolean } | null>(
    getLocalStorage(),
    STORAGE_KEYS.onboarding,
    null
  );
  return Boolean(rec?.dismissed);
}

class AppStateStore {
  activeTab = $state<AppTab>('workspace');
  projectSubView = $state<ProjectSubView>('overview');
  selectedVaultDocId = $state<string | null>(null);
  selectedVaultDocPage = $state<number>(1);
  selectedArtifactId = $state<string | null>(null);

  librarySubView = $state<LibrarySubView>('playbooks');
  selectedPlaybookId = $state<string>('contract-formation-breach');
  selectedStateCode = $state<string>('CA');
  selectedRuleId = $state<string | null>(null);
  selectedTemplateId = $state<string | null>(null);
  selectedGlossaryId = $state<string | null>(null);
  selectedCalculatorId = $state<string>('frcp_deadline_calculator');
  cameFromWorkspace = $state<boolean>(false);

  pendingWorkspacePrompt = $state<string | null>(null);

  theme = $state<ThemeMode>(detectInitialTheme());
  consent = $state<ConsentRecord | null>(loadConsentRecord());

  settingsModalOpen = $state<boolean>(false);
  settingsModalTab = $state<SettingsModalTab>('providers');
  consentModalOpen = $state<boolean>(false);
  quickStartOpen = $state<boolean>(false);
  onboardingDismissed = $state<boolean>(loadOnboardingDismissed());
  mobileThreadsOpen = $state<boolean>(false);
  mobileWorkbenchOpen = $state<boolean>(false);

  statusAnnouncement = $state<string>('');

  get hasValidConsent(): boolean {
    return this.consent !== null && this.consent.version === CONSENT_VERSION;
  }

  constructor() {
    this.applyThemeToDom(this.theme);
    if (typeof window !== 'undefined') {
      this.syncFromHash();
      window.addEventListener('hashchange', () => this.syncFromHash());
    }
  }

  private applyThemeToDom(mode: ThemeMode): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
    }
  }

  announce(message: string): void {
    this.statusAnnouncement = '';
    setTimeout(() => {
      this.statusAnnouncement = message;
    }, 20);
  }

  toggleTheme(): void {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.applyThemeToDom(this.theme);
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.theme, { mode: this.theme });
  }

  openSettings(tab: SettingsModalTab = 'providers'): void {
    this.settingsModalTab = tab;
    this.settingsModalOpen = true;
  }

  openQuickStart(): void {
    this.quickStartOpen = true;
  }

  dismissQuickStart(permanent = false): void {
    this.quickStartOpen = false;
    if (permanent) {
      this.onboardingDismissed = true;
      safeWriteJSON(getLocalStorage(), STORAGE_KEYS.onboarding, { dismissed: true });
    }
  }

  acceptConsent(): void {
    const rec: ConsentRecord = {
      version: CONSENT_VERSION,
      acceptedAt: new Date().toISOString(),
      checkboxes: {
        notLegalAdvice: true,
        verifyCitationsAndDeadlines: true,
        byokAndMcpNonLiability: true,
        confidentialityAndPrivilege: true
      }
    };
    this.consent = rec;
    this.consentModalOpen = false;
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.consent, rec);
    if (!this.onboardingDismissed) {
      this.quickStartOpen = true;
    }
    this.announce('Legal disclaimer acknowledged. DocketKit Workspace unlocked.');
  }

  revokeConsent(): void {
    this.consent = null;
    getLocalStorage()?.removeItem(STORAGE_KEYS.consent);
    this.consentModalOpen = false;
    this.announce('Acknowledgment cleared. Workspace locked until re-confirmed.');
  }

  reloadFromStorage(): void {
    this.consent = loadConsentRecord();
    this.theme = detectInitialTheme();
    this.applyThemeToDom(this.theme);
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  private pushHash(hash: string): void {
    if (typeof window !== 'undefined' && window.location.hash !== hash) {
      window.history.replaceState(null, '', hash);
    }
  }

  setTab(tab: AppTab, updateHash = true): void {
    const changed = this.activeTab !== tab;
    this.activeTab = tab;
    this.mobileThreadsOpen = false;
    this.mobileWorkbenchOpen = false;
    if (tab !== 'library') {
      this.cameFromWorkspace = false;
    }
    if (updateHash) {
      if (tab === 'library') {
        const target =
          this.librarySubView === 'playbooks'
            ? `#/library/${this.selectedPlaybookId}`
            : `#/library/${this.librarySubView}`;
        this.pushHash(target);
      } else if (tab === 'projects') {
        this.pushHash(`#/projects/${this.projectSubView}`);
      } else {
        this.pushHash('#/workspace');
      }
    }
    if (changed) this.scrollToTop();
  }

  launchWorkspacePrompt(prompt: string): void {
    this.pendingWorkspacePrompt = prompt;
    this.setTab('workspace');
  }

  openProjectVaultDoc(docId: string, page = 1): void {
    this.selectedVaultDocId = docId;
    this.selectedVaultDocPage = Math.max(1, page);
    this.projectSubView = 'vault';
    this.activeTab = 'projects';
    this.pushHash(`#/projects/vault/${docId}`);
    this.scrollToTop();
  }

  openProjectArtifact(artifactId: string): void {
    this.selectedArtifactId = artifactId;
    this.projectSubView = 'drafts';
    this.activeTab = 'projects';
    this.pushHash(`#/projects/drafts/${artifactId}`);
    this.scrollToTop();
  }

  openUnifiedResearch(fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    this.librarySubView = 'research';
    this.activeTab = 'library';
    this.pushHash('#/library/research');
    this.scrollToTop();
  }

  openPlaybook(playbookId: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    this.selectedPlaybookId = playbookId;
    this.librarySubView = 'playbooks';
    this.activeTab = 'library';
    this.pushHash(`#/library/${playbookId}`);
    this.scrollToTop();
  }

  openStateLaw(stateCode: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    this.selectedStateCode = stateCode.toUpperCase();
    this.librarySubView = 'states';
    this.activeTab = 'library';
    this.pushHash(`#/library/states/${this.selectedStateCode}`);
    this.scrollToTop();
  }

  openFederalRule(ruleId?: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    if (ruleId) this.selectedRuleId = ruleId;
    this.librarySubView = 'rules';
    this.activeTab = 'library';
    this.pushHash(ruleId ? `#/library/rules/${ruleId}` : '#/library/rules');
    this.scrollToTop();
  }

  openTemplateOrClause(id?: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    if (id) this.selectedTemplateId = id;
    this.librarySubView = 'templates';
    this.activeTab = 'library';
    this.pushHash(id ? `#/library/templates/${id}` : '#/library/templates');
    this.scrollToTop();
  }

  openGlossary(id?: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    if (id) this.selectedGlossaryId = id;
    this.librarySubView = 'glossary';
    this.activeTab = 'library';
    this.pushHash(id ? `#/library/glossary/${id}` : '#/library/glossary');
    this.scrollToTop();
  }

  openLibrarySkills(fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    this.librarySubView = 'skills';
    this.activeTab = 'library';
    this.pushHash('#/library/skills');
    this.scrollToTop();
  }

  openCalculator(calcId?: string, fromWorkspace = false): void {
    this.cameFromWorkspace = fromWorkspace;
    if (calcId) this.selectedCalculatorId = calcId;
    this.librarySubView = 'calculators';
    this.activeTab = 'library';
    this.pushHash('#/library/calculators');
    this.scrollToTop();
  }

  syncFromHash(): void {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (!hash || hash === 'workspace' || hash === 'chat') {
      this.activeTab = 'workspace';
      return;
    }
    if (hash.startsWith('projects')) {
      this.activeTab = 'projects';
      const parts = hash.split('/').filter(Boolean);
      const sub = parts[1];
      if (
        sub === 'tools' ||
        sub === 'vault' ||
        sub === 'matrix' ||
        sub === 'chronology' ||
        sub === 'drafts' ||
        sub === 'overview'
      ) {
        this.projectSubView = sub;
        if (sub === 'vault' && parts[2]) this.selectedVaultDocId = parts[2];
        if (sub === 'drafts' && parts[2]) this.selectedArtifactId = parts[2];
      }
      return;
    }
    if (hash.startsWith('library') || hash.startsWith('wiki')) {
      this.activeTab = 'library';
      const parts = hash.split('/').filter(Boolean);
      const sub = parts[1];
      if (sub === 'research') {
        this.librarySubView = 'research';
      } else if (sub === 'states') {
        this.librarySubView = 'states';
        if (parts[2]) this.selectedStateCode = parts[2].toUpperCase();
      } else if (sub === 'rules') {
        this.librarySubView = 'rules';
        if (parts[2]) this.selectedRuleId = parts[2];
      } else if (sub === 'templates') {
        this.librarySubView = 'templates';
        if (parts[2]) this.selectedTemplateId = parts[2];
      } else if (sub === 'glossary') {
        this.librarySubView = 'glossary';
        if (parts[2]) this.selectedGlossaryId = parts[2];
      } else if (sub === 'skills') {
        this.librarySubView = 'skills';
      } else if (sub === 'calculators') {
        this.librarySubView = 'calculators';
      } else if (sub && sub !== 'playbooks') {
        this.librarySubView = 'playbooks';
        this.selectedPlaybookId = sub;
      } else {
        this.librarySubView = 'playbooks';
      }
    }
  }
}

export const appState = new AppStateStore();
