<script lang="ts">
  import { runLegalAgentTurn } from '../../lib/ai/agentLoop';
  import { PROVIDER_META } from '../../lib/ai/providers';
  import { appState } from '../../lib/stores/appState.svelte';
  import { mcpStore } from '../../lib/stores/mcp.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import { createId } from '../../lib/stores/storage';
  import type { ChatAttachment, ChatMessage, ToolCallRecord } from '../../lib/types/ai';
  import type { ProjectUpdateProposal } from '../../lib/types/legal';
  import type { McpCallApprovalRequest } from '../../lib/types/mcp';
  import {
    createPastedTextAttachment,
    MAX_ATTACHMENTS_PER_MESSAGE,
    processUploadedFile,
    shouldConvertPasteToAttachment
  } from '../../lib/utils/attachments';
  import MatterWorkbenchPanel from './MatterWorkbenchPanel.svelte';
  import MessageBubble from './MessageBubble.svelte';
  import ProjectQuickModal from './ProjectQuickModal.svelte';
  import RiskAlertBanner from './RiskAlertBanner.svelte';
  import ScenarioStarters from './ScenarioStarters.svelte';

  let draft = $state('');
  let pendingAttachments = $state<ChatAttachment[]>([]);
  let saveUploadsToVault = $state(true);
  let parsingFiles = $state(false);
  let dragActive = $state(false);
  let sending = $state(false);
  let statusLine = $state('');
  let downloadProgress = $state<{ pct: number; text: string } | null>(null);
  let errorBanner = $state('');
  let activeAbort: AbortController | null = $state(null);
  let feedEl: HTMLDivElement | undefined = $state();
  let fileInputEl: HTMLInputElement | undefined = $state();
  let composerInputEl: HTMLTextAreaElement | undefined = $state();

  function populateDraftFromPreset(prompt: string) {
    draft = prompt;
    appState.announce('Prompt populated below. Edit details and click Send when ready.');
    requestAnimationFrame(() => {
      composerInputEl?.focus();
    });
  }

  // Interactive MCP Query Approval state
  let pendingMcpApproval = $state<{
    request: McpCallApprovalRequest;
    resolve: (approved: boolean) => void;
  } | null>(null);

  let session = $derived(sessionsStore.activeSession);
  let activeProject = $derived(projectsStore.getProjectById(session.projectId) ?? projectsStore.activeProject);
  let projectDocs = $derived(activeProject ? (projectsStore.documentSummaries[activeProject.id] ?? []) : []);
  let projectArtifacts = $derived(activeProject ? (projectsStore.artifactSummaries[activeProject.id] ?? []) : []);

  // Active main-pane view inside Legal Workspace ('chat' | 'files' | 'settings')
  let workspaceMode = $state<'chat' | 'files' | 'settings'>('chat');

  function toggleThreadsSidebar() {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      appState.mobileWorkbenchOpen = false;
      appState.mobileThreadsOpen = !appState.mobileThreadsOpen;
    } else {
      appState.threadsDocked = !appState.threadsDocked;
    }
  }

  // Automatically pick up prompts launched from State Law Library or Templates!
  $effect(() => {
    const queued = appState.pendingWorkspacePrompt;
    if (queued && !sending) {
      appState.pendingWorkspacePrompt = null;
      if (appState.hasValidConsent) {
        void submitPrompt(queued);
      } else {
        draft = queued;
      }
    }
  });

  async function addFiles(files: FileList | File[]) {
    errorBanner = '';
    const list = Array.from(files);
    if (list.length === 0) return;

    const remaining = MAX_ATTACHMENTS_PER_MESSAGE - pendingAttachments.length;
    if (remaining <= 0) {
      errorBanner = `Maximum ${MAX_ATTACHMENTS_PER_MESSAGE} attachments per turn.`;
      return;
    }

    parsingFiles = true;
    try {
      for (const file of list.slice(0, remaining)) {
        const parsed = await processUploadedFile(file);
        pendingAttachments = [...pendingAttachments, parsed];
        appState.announce(`Attached ${parsed.name}`);
      }
    } catch (err) {
      errorBanner = err instanceof Error ? err.message : 'Unable to parse file.';
    } finally {
      parsingFiles = false;
    }
  }

  function handlePaste(e: ClipboardEvent) {
    const pasted = e.clipboardData?.getData('text/plain') || '';
    if (pasted && shouldConvertPasteToAttachment(pasted)) {
      e.preventDefault();
      if (pendingAttachments.length >= MAX_ATTACHMENTS_PER_MESSAGE) {
        errorBanner = `Maximum ${MAX_ATTACHMENTS_PER_MESSAGE} attachments per turn.`;
        return;
      }
      pendingAttachments = [...pendingAttachments, createPastedTextAttachment(pasted)];
      appState.announce('Converted large pasted document into attachment');
    }
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;
    });
  }

  function handleAcceptProposal(messageId: string, prop: ProjectUpdateProposal) {
    const pid = prop.projectId || activeProject?.id;
    if (!pid) return;
    const sd = prop.structuredData ?? {};
    if (prop.target === 'party') {
      projectsStore.addParty(pid, {
        name: String(sd.name || prop.summary),
        role: String(sd.role || 'Party'),
        counsel: typeof sd.counsel === 'string' ? sd.counsel : undefined
      });
    } else if (prop.target === 'deadline') {
      projectsStore.addDeadline(pid, {
        label: String(sd.label || prop.summary),
        date: String(sd.date || new Date().toISOString().slice(0, 10)),
        type: (sd.type as 'filing') || 'filing',
        status: 'upcoming',
        ruleBasis: typeof sd.ruleBasis === 'string' ? sd.ruleBasis : undefined
      });
    } else if (prop.target === 'evidence_fact') {
      projectsStore.addFact(pid, {
        date: String(sd.date || new Date().toISOString().slice(0, 10)),
        event: String(sd.event || prop.summary),
        sourceDocId: typeof sd.sourceDocId === 'string' ? sd.sourceDocId : undefined,
        batesOrPage: typeof sd.batesOrPage === 'string' ? sd.batesOrPage : undefined,
        quote: typeof sd.quote === 'string' ? sd.quote : undefined,
        favorability:
          (sd.favorability as 'favorable' | 'adverse' | 'neutral' | 'disputed') || 'neutral',
        issueTags: Array.isArray(sd.issueTags) ? sd.issueTags.map(String) : [],
        verificationStatus: 'ai_extracted'
      });
    } else if (prop.target === 'privilege_entry') {
      projectsStore.addPrivilegeEntry(pid, {
        batesRange: String(sd.batesRange || 'TBD'),
        date: String(sd.date || new Date().toISOString().slice(0, 10)),
        author: String(sd.author || 'Unknown'),
        recipients: String(sd.recipients || 'Unknown'),
        documentDescription: String(sd.documentDescription || prop.summary),
        privilegeClaim: (sd.privilegeClaim as 'attorney_client') || 'attorney_client',
        basis: String(sd.basis || prop.reason)
      });
    } else {
      projectsStore.addNote(pid, {
        category: (sd.category as 'strategy') || 'research',
        note: String(sd.note || prop.summary),
        pinned: Boolean(sd.pinned),
        source: 'ai_confirmed'
      });
    }
    sessionsStore.updateProposalStatus(session.id, messageId, prop.id, 'accepted');
    appState.announce(`Saved ${prop.target} to project.`);
  }

  function handleDismissProposal(messageId: string, proposalId: string) {
    sessionsStore.updateProposalStatus(session.id, messageId, proposalId, 'dismissed');
  }

  async function handleApprovePlan(plan: import('../../lib/types/legal').ExecutionPlan) {
    if (sending) return;
    const approved: import('../../lib/types/legal').ExecutionPlan = {
      ...plan,
      status: 'approved',
      updatedAt: new Date().toISOString(),
      steps: plan.steps.map((s) => ({ ...s }))
    };
    sessionsStore.setWorkspaceMode(session.id, 'agent');
    sessionsStore.setActivePlan(session.id, approved);
    // Mark plan on the message that proposed it as approved too
    for (const msg of session.messages) {
      if (msg.executionPlan?.id === plan.id) {
        msg.executionPlan = approved;
      }
    }
    sessionsStore.persist();
    await submitPrompt(
      `Execute the approved plan ("${plan.title}") step-by-step and complete every step.`,
      approved
    );
  }

  function handleRevisePlan(plan: import('../../lib/types/legal').ExecutionPlan) {
    draft = `Please revise the "${plan.title}" plan: `;
    requestAnimationFrame(() => composerInputEl?.focus());
  }

  function handleDismissPlan(plan: import('../../lib/types/legal').ExecutionPlan) {
    const cancelled: import('../../lib/types/legal').ExecutionPlan = {
      ...plan,
      status: 'cancelled',
      updatedAt: new Date().toISOString()
    };
    for (const msg of session.messages) {
      if (msg.executionPlan?.id === plan.id) {
        msg.executionPlan = cancelled;
      }
    }
    if (session.activePlan?.id === plan.id) {
      sessionsStore.setActivePlan(session.id, null);
    }
    sessionsStore.persist();
  }

  async function handleRevertArtifactEdit(
    receipt: import('../../lib/types/legal').ArtifactEditReceipt
  ) {
    const targetProject =
      (session.includeProjectContext
        ? projectsStore.getProjectById(session.projectId) ?? projectsStore.activeProject
        : projectsStore.activeProject) ?? null;
    if (!targetProject || !receipt.fromVersion) return;
    const current = await projectsStore.getArtifactById(receipt.artifactId);
    if (!current) return;
    const targetRev =
      current.revisions.find((r) => r.versionNumber === receipt.fromVersion) ??
      current.revisions[current.revisions.length - 1];
    if (!targetRev) return;
    await projectsStore.restoreArtifactRevision(
      targetProject.id,
      receipt.artifactId,
      targetRev.id ?? current.revisions.indexOf(targetRev)
    );
  }

  async function submitPrompt(
    overrideText?: string,
    approvedPlanOverride?: import('../../lib/types/legal').ExecutionPlan | null
  ) {
    const rawText = (overrideText ?? draft).trim();
    const attachmentsToSend = overrideText ? [] : [...pendingAttachments];
    if ((!rawText && attachmentsToSend.length === 0) || sending || parsingFiles) return;

    if (!appState.hasValidConsent) {
      appState.consentModalOpen = true;
      return;
    }

    const sessionId = session.id;
    const boundProject = session.includeProjectContext
      ? projectsStore.getProjectById(session.projectId) ?? projectsStore.activeProject
      : null;

    // Optionally persist uploaded discovery/contract files directly into the Project IndexedDB Vault with Bates numbers!
    if (boundProject && saveUploadsToVault && attachmentsToSend.length > 0) {
      for (const att of attachmentsToSend) {
        if (!att.vaultDocumentId) {
          const savedDoc = await projectsStore.addAttachmentToVault(boundProject.id, att);
          if (savedDoc) {
            att.vaultDocumentId = savedDoc.id;
            att.batesRange = `${savedDoc.batesStart}..${savedDoc.batesEnd}`;
            sessionsStore.addCitation(sessionId, 'doc', savedDoc.id);
          }
        }
      }
    }

    const text =
      rawText ||
      `Please review my attached legal document(s) (${attachmentsToSend.map((a) => a.name).join(', ')}) and provide a structured risk & legal analysis.`;

    const priorMessages = [...session.messages];
    draft = '';
    pendingAttachments = [];
    errorBanner = '';
    downloadProgress = null;

    sessionsStore.addMessage(sessionId, {
      id: createId('msg'),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined
    });
    scrollToBottom();

    sending = true;
    statusLine = 'Running local ethics & legal risk pre-screen...';
    const controller = new AbortController();
    activeAbort = controller;

    let assistantMsgId: string | null = null;
    const ensureAssistantMsg = () => {
      if (assistantMsgId) return assistantMsgId;
      const pid = settingsStore.data.activeProvider;
      const msg: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        toolCalls: [],
        projectUpdateProposals: [],
        createdArtifactIds: [],
        providerLabel: `${PROVIDER_META[pid].shortLabel} · ${settingsStore.activeModel}`,
        modelLabel: settingsStore.activeModel,
        streaming: true
      };
      sessionsStore.addMessage(sessionId, msg);
      assistantMsgId = msg.id;
      return msg.id;
    };

    const getAssistantMsg = (): ChatMessage | undefined => {
      if (!assistantMsgId) return undefined;
      return sessionsStore.sessions
        .find((s) => s.id === sessionId)
        ?.messages.find((m) => m.id === assistantMsgId);
    };

    try {
      const providerId = settingsStore.data.activeProvider;
      const ready = settingsStore.isActiveProviderReady;
      const mcpTools = mcpStore.activeToolDefinitions;

      const result = await runLegalAgentTurn({
        userText: text,
        attachments: attachmentsToSend,
        priorMessages,
        providerId,
        model: settingsStore.activeModel,
        apiKey: settingsStore.activeApiKey,
        baseUrl: settingsStore.activeBaseUrl,
        isLocalProvider: settingsStore.isLocalProvider,
        reasoningDepth: settingsStore.data.reasoningDepth,
        workspaceMode: session.workspaceMode ?? 'agent',
        initialPlan: approvedPlanOverride ?? null,
        currentWorkbench: session.workbench,
        includeProjectContext: Boolean(boundProject),
        project: boundProject,
        serializeProject: (compact) =>
          projectsStore.serializeProjectForAI(boundProject?.id ?? null, compact),
        getProjectDocuments: () =>
          boundProject ? projectsStore.getProjectDocuments(boundProject.id) : Promise.resolve([]),
        getProjectDocumentById: (docId) => projectsStore.getDocumentById(docId),
        getWorkProductDraftById: (artId) => projectsStore.getArtifactById(artId),
        saveWorkProductDraft: async (input) => {
          const targetProject = boundProject ?? projectsStore.activeProject;
          if (!targetProject) return null;
          return projectsStore.saveArtifactDraft({
            projectId: targetProject.id,
            ...input,
            author: 'ai',
            sessionId
          });
        },
        mcpBridge:
          mcpTools.length > 0
            ? {
                toolDefinitions: mcpTools,
                resolveToolMeta: (name) => {
                  const r = mcpStore.resolveToolByNamespacedName(name);
                  return r ? { server: r.server, originalName: r.tool.originalName } : null;
                },
                executeTool: (name, args, opts) =>
                  mcpStore.executeNamespacedTool(name, args, opts)
              }
            : undefined,
        onMcpApprovalRequest: (req) =>
          new Promise<boolean>((resolve) => {
            pendingMcpApproval = { request: req, resolve };
            scrollToBottom();
          }),
        adapterOverride: ready
          ? undefined
          : {
              id: providerId,
              async runTurn() {
                throw new Error(
                  'No AI provider is configured yet. Open Settings to connect local Ollama (qwen3.5:9b), Chrome Built-in AI, WebLLM GPU, or a BYOK API key.'
                );
              }
            },
        signal: controller.signal,
        onPreScreenAlerts: (alerts) => sessionsStore.addRiskAlerts(sessionId, alerts),
        onStatus: (s) => (statusLine = s),
        onDownloadProgress: (pct, msgText) => {
          downloadProgress = { pct, text: msgText || `Downloading model (${pct}%)...` };
        },
        onToolCallStart: (record: ToolCallRecord) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) m.toolCalls = [...(m.toolCalls ?? []), { ...record }];
          scrollToBottom();
        },
        onToolCallFinish: (record: ToolCallRecord) => {
          const m = getAssistantMsg();
          if (m && m.toolCalls) {
            m.toolCalls = m.toolCalls.map((t) => (t.id === record.id ? { ...record } : t));
          }
          scrollToBottom();
        },
        onTextDelta: (fullSoFar) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) m.content = fullSoFar;
          scrollToBottom();
        },
        onCalculatorResult: (calcRes) => sessionsStore.addCalculatorResult(sessionId, calcRes),
        onWorkbenchPatch: (patch) => sessionsStore.patchWorkbench(sessionId, patch),
        onCitation: (kind, id) => sessionsStore.addCitation(sessionId, kind, id),
        onWebCitation: (ref) => sessionsStore.addWebCitation(sessionId, ref),
        onProjectUpdateProposal: (prop) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) m.projectUpdateProposals = [...(m.projectUpdateProposals ?? []), prop];
        },
        onDraftArtifactSaved: (art) => {
          sessionsStore.linkArtifact(sessionId, art.id);
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m && !(m.createdArtifactIds ?? []).includes(art.id)) {
            m.createdArtifactIds = [...(m.createdArtifactIds ?? []), art.id];
          }
        },
        onArtifactEditReceipt: (receipt) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) {
            const others = (m.artifactEdits ?? []).filter((r) => r.artifactId !== receipt.artifactId);
            m.artifactEdits = [...others, receipt];
          }
        },
        onPlanUpdate: (plan) => {
          sessionsStore.setActivePlan(sessionId, plan);
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) {
            m.executionPlan = { ...plan, steps: plan.steps.map((s) => ({ ...s })) };
          }
          scrollToBottom();
        },
        onTraceUpdate: (trace) => {
          if (assistantMsgId) sessionsStore.updateMessageTrace(sessionId, assistantMsgId, trace);
        }
      });

      if (result.blockedBySafety) {
        sessionsStore.addMessage(sessionId, {
          id: createId('msg'),
          role: 'system_safety',
          content: result.blockedBySafety.message,
          createdAt: new Date().toISOString(),
          safetyIntercept: result.blockedBySafety
        });
      } else if (result.redactedByWatchdog && result.watchdogIntercept) {
        const m = getAssistantMsg();
        if (m) {
          m.streaming = false;
          m.redactedByWatchdog = true;
          m.content = '';
          m.role = 'system_safety';
          m.safetyIntercept = result.watchdogIntercept;
        }
      } else {
        ensureAssistantMsg();
        const m = getAssistantMsg();
        if (m) {
          m.content = result.assistantText;
          m.streaming = false;
          m.aborted = result.aborted;
          m.citationAudit = result.citationAudit;
          if (result.trace) m.trace = result.trace;
        }
      }
      sessionsStore.persist();
    } catch (err) {
      errorBanner = err instanceof Error ? err.message : 'Unable to complete AI turn.';
      const m = getAssistantMsg();
      if (m) {
        m.streaming = false;
        if (!m.content) m.content = `⚠️ ${errorBanner}`;
      }
      sessionsStore.persist();
    } finally {
      pendingMcpApproval = null;
      sending = false;
      statusLine = '';
      downloadProgress = null;
      activeAbort = null;
      scrollToBottom();
    }
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && (appState.mobileThreadsOpen || appState.mobileWorkbenchOpen)) {
      appState.mobileThreadsOpen = false;
      appState.mobileWorkbenchOpen = false;
    }
  }}
/>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={['workspace-shell', dragActive && 'drag-active']}
  ondragover={(e) => { e.preventDefault(); dragActive = true; }}
  ondragleave={(e) => { if (e.currentTarget === e.target) dragActive = false; }}
  ondrop={async (e) => { e.preventDefault(); dragActive = false; if (e.dataTransfer?.files?.length) await addFiles(e.dataTransfer.files); }}
>
  {#if appState.mobileThreadsOpen || appState.mobileWorkbenchOpen}
    <button
      type="button"
      class="mobile-drawer-backdrop no-print"
      aria-label="Close drawer"
      onclick={() => {
        appState.mobileThreadsOpen = false;
        appState.mobileWorkbenchOpen = false;
      }}
    ></button>
  {/if}
  <!-- LEFT STICKY DOCKED SIDEBAR (Underneath Top Nav — ChatGPT / Gemini style) -->
  <aside class={['pane conversations-pane no-print', !appState.threadsDocked && 'desktop-undocked', appState.mobileThreadsOpen && 'mobile-open']}>
    <div class="pane-head">
      <strong>Threads ({sessionsStore.sessions.length})</strong>
      <div class="pane-head-actions">
        <button type="button" class="btn btn-sm btn-primary" onclick={() => { sessionsStore.createSession(projectsStore.activeProject.id, true); workspaceMode = 'chat'; }}>
          + New
        </button>
        <button
          type="button"
          class="btn-close desktop-undock-btn"
          aria-label="Undock Threads sidebar"
          title="Collapse Threads sidebar"
          onclick={() => (appState.threadsDocked = false)}
        >
          «
        </button>
        <button
          type="button"
          class="btn-close mobile-close-btn"
          aria-label="Close Threads drawer"
          onclick={() => (appState.mobileThreadsOpen = false)}
        >
          ✕
        </button>
      </div>
    </div>

    <div class="threads-list">
      {#each sessionsStore.sessions as s (s.id)}
        <div class={['thread-item', workspaceMode === 'chat' && s.id === session.id && 'active']}>
          <button
            type="button"
            class="thread-btn"
            onclick={() => {
              sessionsStore.selectSession(s.id);
              workspaceMode = 'chat';
              appState.mobileThreadsOpen = false;
            }}
          >
            <span class="thread-title">{s.title}</span>
            <span class="thread-meta">{s.messages.length} msgs</span>
          </button>
          {#if sessionsStore.sessions.length > 1}
            <button
              type="button"
              class="btn-del"
              aria-label="Delete thread"
              onclick={() => sessionsStore.deleteSession(s.id)}
            >
              ✕
            </button>
          {/if}
        </div>
      {/each}
    </div>
  </aside>

  <!-- RIGHT MAIN AREA: Workspace Top Bar + Chat Stream + Matter Workbench -->
  <div class="workspace-main">
    <div class="workspace-topbar no-print" role="toolbar" aria-label="Workspace toolbar">
      <div class="topbar-left">
        <div class="toolbar-seg-group">
          <button
            type="button"
            class={['tb-btn topbar-threads-btn', appState.threadsDocked && 'tb-active']}
            onclick={toggleThreadsSidebar}
            aria-pressed={appState.threadsDocked}
            title={appState.threadsDocked ? 'Collapse Threads sidebar' : 'Dock Threads sidebar on left'}
          >
            <span aria-hidden="true">☰</span>
            <span class="threads-label">Threads</span>
          </button>
          <button
            type="button"
            class="tb-btn tb-icon mobile-wb-btn"
            aria-label="Toggle Matter Workbench"
            title="Matter Workbench"
            onclick={() => {
              appState.mobileThreadsOpen = false;
              appState.mobileWorkbenchOpen = !appState.mobileWorkbenchOpen;
            }}
          >
            ⚖️
          </button>
        </div>
      </div>

      <div class="topbar-right">
        <select
          class="field-select top-proj-sel"
          aria-label="Select active legal project"
          title="Active Legal Project"
          value={projectsStore.activeProjectId}
          onchange={(e) => {
            const nextId = (e.target as HTMLSelectElement).value;
            projectsStore.selectProject(nextId);
            sessionsStore.assignSessionProject(session.id, nextId);
          }}
        >
          {#each projectsStore.projects as p}
            <option value={p.id}>{p.name} ({p.jurisdictionStateCode || p.jurisdiction.slice(0, 14)})</option>
          {/each}
        </select>

        <div class="toolbar-seg-group">
          <button
            type="button"
            class={['tb-btn tb-icon', session.includeProjectContext && 'tb-ctx-on']}
            onclick={() => sessionsStore.toggleIncludeProjectContext(session.id)}
            aria-pressed={session.includeProjectContext}
            aria-label={session.includeProjectContext
              ? 'Project context included in AI prompts (click to disable)'
              : 'Project context excluded from AI prompts (click to enable)'}
            title={session.includeProjectContext
              ? 'Project Context & Vault: ON (click to turn off)'
              : 'Project Context & Vault: OFF (click to turn on)'}
          >
            🔗
          </button>

          <button
            type="button"
            class={['tb-btn tb-icon', workspaceMode === 'files' && 'tb-active']}
            onclick={() => (workspaceMode = workspaceMode === 'files' ? 'chat' : 'files')}
            aria-pressed={workspaceMode === 'files'}
            aria-label={`Matter Files & Drafts (${projectDocs.length + projectArtifacts.length})`}
            title={`Matter Files & Drafts (${projectDocs.length + projectArtifacts.length})`}
          >
            📁
          </button>

          <button
            type="button"
            class={['tb-btn tb-icon', workspaceMode === 'settings' && 'tb-active']}
            onclick={() => (workspaceMode = workspaceMode === 'settings' ? 'chat' : 'settings')}
            aria-pressed={workspaceMode === 'settings'}
            aria-label="Project Settings"
            title="Project Settings"
          >
            ⚙️
          </button>
        </div>
      </div>
    </div>

    {#if (workspaceMode === 'files' || workspaceMode === 'settings') && activeProject}
      <ProjectQuickModal
        project={activeProject}
        mode={workspaceMode}
        onSwitchMode={(m) => (workspaceMode = m)}
        onBackToThread={() => (workspaceMode = 'chat')}
      />
    {:else}
    <div class="workspace-grid">

  <!-- CENTER PANE: Legal AI Chat & Discovery Composer -->
  <section class="pane chat-stream-pane">
    <div class="chat-feed" bind:this={feedEl}>
      <RiskAlertBanner alerts={session.riskAlerts} />

      {#if session.messages.length === 0}
        <ScenarioStarters
          stateCode={activeProject?.jurisdictionStateCode}
          onSelect={(prompt) => populateDraftFromPreset(prompt)}
        />
      {:else}
        {#each session.messages as msg (msg.id)}
          <MessageBubble
            message={msg}
            webRefs={session.workbench.citedWebRefs}
            busy={sending}
            onAcceptProposal={handleAcceptProposal}
            onDismissProposal={handleDismissProposal}
            onApprovePlan={handleApprovePlan}
            onRevisePlan={handleRevisePlan}
            onDismissPlan={handleDismissPlan}
            onRevertArtifactEdit={handleRevertArtifactEdit}
          />
        {/each}
      {/if}

      <!-- Interactive MCP Query Approval Card -->
      {#if pendingMcpApproval}
        <div class="mcp-approval-card" role="alertdialog" aria-label="Approve external MCP query">
          <div class="appr-title">🔌 Approve External MCP Search Query?</div>
          <p class="appr-sub">
            <strong>{pendingMcpApproval.request.serverName}</strong> →
            <code>{pendingMcpApproval.request.toolName}</code>
          </p>
          <pre class="appr-args">{JSON.stringify(pendingMcpApproval.request.arguments, null, 2)}</pre>
          <div class="appr-btns">
            <button
              type="button"
              class="btn btn-sm btn-primary"
              onclick={() => {
                const fn = pendingMcpApproval?.resolve;
                pendingMcpApproval = null;
                fn?.(true);
              }}
            >
              ✓ Approve &amp; Run Search
            </button>
            <button
              type="button"
              class="btn btn-sm btn-danger"
              onclick={() => {
                const fn = pendingMcpApproval?.resolve;
                pendingMcpApproval = null;
                fn?.(false);
              }}
            >
              ✕ Decline (Use Offline KB Only)
            </button>
          </div>
        </div>
      {/if}

      {#if statusLine}
        <div class="status-line">
          <span>⏳ {statusLine}</span>
          {#if downloadProgress}
            <span> ({downloadProgress.pct}%)</span>
          {/if}
        </div>
      {/if}

      {#if errorBanner}
        <div class="err-banner">{errorBanner}</div>
      {/if}
    </div>

    <!-- Composer Footer -->
    <div class="composer-wrap no-print">
      {#if pendingAttachments.length > 0}
        <div class="pending-atts">
          {#each pendingAttachments as att (att.id)}
            <span class="badge badge-gold">
              📎 {att.name} ({att.pageCount ?? 1}p)
              <button
                type="button"
                class="att-x"
                aria-label="Remove attachment"
                onclick={() => (pendingAttachments = pendingAttachments.filter((x) => x.id !== att.id))}
              >
                ✕
              </button>
            </span>
          {/each}
          <label class="vault-save-chk">
            <input type="checkbox" bind:checked={saveUploadsToVault} />
            <span>Save to Project Vault (auto-Bates)</span>
          </label>
        </div>
      {/if}

      <div class="composer-row">
        <input
          bind:this={fileInputEl}
          type="file"
          multiple
          hidden
          accept=".pdf,.docx,.txt,.md,.csv,.json,.eml,.rtf,image/*"
          onchange={(e) => {
            const files = (e.target as HTMLInputElement).files;
            if (files) void addFiles(files);
            (e.target as HTMLInputElement).value = '';
          }}
        />
        <div class="composer-left-col">
          <div
            class={['mode-select-wrap', sending && 'disabled']}
            title={(session.workspaceMode ?? 'agent') === 'ask'
              ? 'Ask Mode: Read-only Q&A & research (click to switch)'
              : (session.workspaceMode ?? 'agent') === 'plan'
                ? 'Plan Mode: Drafts execution plan for approval (click to switch)'
                : 'Agent Mode: Multi-step autonomous execution (click to switch)'}
          >
            <span class="mode-icon-face" aria-hidden="true">
              {(session.workspaceMode ?? 'agent') === 'ask'
                ? '💬'
                : (session.workspaceMode ?? 'agent') === 'plan'
                  ? '📋'
                  : '⚡'}<span class="mode-caret">▾</span>
            </span>
            <select
              class="mode-select-native"
              aria-label="AI Workspace Mode"
              disabled={sending}
              value={session.workspaceMode ?? 'agent'}
              onchange={(e) =>
                sessionsStore.setWorkspaceMode(
                  session.id,
                  (e.target as HTMLSelectElement).value as 'ask' | 'agent' | 'plan'
                )}
            >
              <option value="agent">⚡ Agent — Autonomous multi-step</option>
              <option value="ask">💬 Ask — Read-only Q&amp;A</option>
              <option value="plan">📋 Plan — Approval before edits</option>
            </select>
          </div>
          <button
            type="button"
            class="btn btn-sm attach-btn"
            aria-label="Attach legal document or image"
            title="Attach PDF, Word .docx, email, text, or exhibit image"
            disabled={parsingFiles || sending}
            onclick={() => fileInputEl?.click()}
          >
            {parsingFiles ? '⏳' : '📎'}
          </button>
        </div>

        <textarea
          bind:this={composerInputEl}
          class="field-textarea composer-input"
          rows="3"
          placeholder={(session.workspaceMode ?? 'agent') === 'ask'
            ? 'Ask a read-only legal question, run a deadline/fault calculation, or search statutes — click Send...'
            : (session.workspaceMode ?? 'agent') === 'plan'
              ? 'Describe a multi-step legal task to draft an execution plan for your approval — click Send...'
              : 'Ask a legal question, paste a contract clause, or request a multi-step brief/redline — click Send...'}
          bind:value={draft}
          onpaste={handlePaste}
        ></textarea>

        {#if sending}
          <button type="button" class="btn btn-danger send-btn" onclick={() => activeAbort?.abort()}>
            Stop
          </button>
        {:else}
          <button
            type="button"
            class="btn btn-primary send-btn"
            disabled={(!draft.trim() && pendingAttachments.length === 0) || parsingFiles}
            onclick={() => void submitPrompt()}
          >
            Send
          </button>
        {/if}
      </div>
    </div>
  </section>

  <!-- RIGHT PANE: Live Matter Workbench -->
  <aside class={['pane workbench-pane', appState.mobileWorkbenchOpen && 'mobile-open']}>
    <MatterWorkbenchPanel
      {session}
      onMobileClose={() => (appState.mobileWorkbenchOpen = false)}
    />
  </aside>
    </div>
    {/if}
  </div>
</div>

<style>
  .workspace-shell {
    position: relative;
    display: flex;
    align-items: stretch;
    flex: 1;
    min-height: 0;
    height: 100%;
    width: 100%;
    overflow: hidden;
  }

  .workspace-shell.drag-active {
    outline: 3px dashed var(--brand);
    outline-offset: -4px;
  }

  .composer-left-col {
    display: flex;
    flex-direction: column;
    gap: 5px;
    flex-shrink: 0;
    width: 46px;
  }

  .mode-select-wrap {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 34px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-primary);
  }

  .mode-select-wrap:focus-within {
    border-color: var(--brand);
    box-shadow: 0 0 0 2px var(--brand-soft);
  }

  .mode-select-wrap.disabled {
    opacity: 0.55;
  }

  .mode-icon-face {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 0.92rem;
    line-height: 1;
    pointer-events: none;
  }

  .mode-caret {
    font-size: 0.65rem;
    color: var(--text-muted);
  }

  .mode-select-native {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    font-size: 16px;
  }

  .mode-select-native:disabled {
    cursor: not-allowed;
  }

  .composer-left-col .attach-btn {
    flex: 1;
    width: 46px;
    min-width: 46px;
    min-height: 35px;
    justify-content: center;
    padding: 0;
    font-size: 0.95rem;
  }

  .send-btn {
    align-self: stretch;
    min-height: 74px;
    padding: 0 16px;
  }

  .conversations-pane {
    width: 256px;
    flex-shrink: 0;
    height: 100%;
    background: var(--bg-page);
    border-right: 1px solid var(--border-subtle);
    z-index: 15;
  }

  .conversations-pane.desktop-undocked {
    display: none;
  }

  .workspace-main {
    flex: 1;
    min-width: 0;
    min-height: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .workspace-topbar {
    --tb-h: 34px;
    flex-shrink: 0;
    z-index: 20;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 10px;
    background: var(--bg-subtle);
    border-bottom: 1px solid var(--border-subtle);
  }

  .topbar-left {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    flex-shrink: 0;
  }

  .topbar-right {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    flex: 1;
    min-width: 0;
  }

  .toolbar-seg-group {
    display: inline-flex;
    align-items: center;
    height: var(--tb-h);
    border-radius: 7px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    overflow: hidden;
    flex-shrink: 0;
  }

  .tb-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 100%;
    min-height: 0;
    padding: 0 10px;
    border: none;
    border-right: 1px solid var(--border-subtle);
    background: transparent;
    color: var(--text-primary);
    font-size: 0.8rem;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease, color 0.14s ease;
  }

  .tb-btn:last-child {
    border-right: none;
  }

  .tb-btn:hover {
    background: var(--bg-subtle);
  }

  .tb-btn.tb-icon {
    width: 34px;
    padding: 0;
    font-size: 0.9rem;
  }

  .tb-btn.tb-active {
    background: var(--brand);
    color: var(--brand-text, #fff);
  }

  .tb-btn.tb-ctx-on {
    background: var(--brand-soft);
    color: var(--brand);
  }

  .top-proj-sel {
    font-size: 0.82rem;
    font-weight: 600;
    height: var(--tb-h);
    min-height: var(--tb-h);
    max-height: var(--tb-h);
    flex: 0 1 230px;
    width: 100%;
    min-width: 0;
    max-width: 230px;
    padding: 0 8px;
    border-radius: 7px;
    background: var(--bg-surface);
    text-overflow: ellipsis;
    box-sizing: border-box;
  }

  .mobile-wb-btn {
    display: none;
  }

  .workspace-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 336px;
    gap: 0;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .pane {
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }

  .chat-stream-pane {
    background: var(--bg-surface);
    padding: 0;
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .workbench-pane {
    background: var(--bg-page);
    border-left: 1px solid var(--border-subtle);
    overflow-y: auto;
    height: 100%;
    min-height: 0;
  }

  .pane-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .threads-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .thread-item {
    display: flex;
    align-items: center;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: var(--bg-subtle);
  }

  .thread-item.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .thread-btn {
    flex: 1;
    border: none;
    background: transparent;
    padding: 8px;
    text-align: left;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .thread-title {
    font-size: 0.8rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .thread-meta {
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .btn-del {
    border: none;
    background: transparent;
    padding: 6px 8px;
    cursor: pointer;
    color: var(--text-muted);
  }

  .chat-stream-pane {
    padding: 0;
  }

  .chat-feed {
    flex: 1;
    overflow-y: auto;
    padding: 14px;
  }

  .mcp-approval-card {
    margin: 10px 0;
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1.5px solid var(--accent-gold-border);
    background: var(--accent-gold-bg);
    font-size: 0.84rem;
  }

  .appr-title {
    font-weight: 800;
    margin-bottom: 4px;
  }

  .appr-sub {
    margin: 0 0 6px;
  }

  .appr-args {
    margin: 0 0 8px;
    padding: 7px;
    border-radius: 6px;
    background: var(--bg-surface);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    overflow-x: auto;
  }

  .appr-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .status-line {
    font-size: 0.8rem;
    color: var(--text-muted);
    padding: 6px 4px;
  }

  .err-banner {
    padding: 9px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--tier1-border);
    background: var(--tier1-bg);
    color: var(--tier1-text);
    font-size: 0.83rem;
    margin-top: 8px;
  }

  .composer-wrap {
    flex-shrink: 0;
    border-top: 1px solid var(--border-subtle);
    padding: 8px 12px max(8px, env(safe-area-inset-bottom));
    background: var(--bg-surface);
  }

  .pending-atts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .att-x {
    border: none;
    background: transparent;
    cursor: pointer;
    padding: 0 2px;
    font-weight: 800;
  }

  .vault-save-chk {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.76rem;
    color: var(--text-muted);
  }

  .composer-row {
    display: flex;
    align-items: stretch;
    gap: 8px;
  }

  .composer-input {
    flex: 1;
    resize: vertical;
    min-height: 74px;
    max-height: 170px;
    font-size: 16px;
    line-height: 1.4;
    padding: 8px 11px;
  }

  .composer-input:focus,
  .composer-input:focus-visible {
    outline: none;
    border-color: var(--brand);
    box-shadow: 0 0 0 2px var(--brand-soft);
  }

  .pane-head-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .mobile-close-btn,
  .mobile-drawer-backdrop {
    display: none;
  }

  @media (max-width: 1120px) {
    .mobile-wb-btn {
      display: inline-flex;
    }

    .top-proj-sel {
      max-width: 190px;
    }

    .workspace-grid {
      grid-template-columns: 1fr;
    }

    .workbench-pane {
      display: none;
    }

    .workbench-pane.mobile-open {
      display: flex;
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: auto;
      width: min(360px, 92vw);
      height: 100%;
      z-index: 35;
      box-shadow: var(--shadow-lg);
      overflow-y: auto;
    }

    .mobile-drawer-backdrop {
      display: block;
      position: absolute;
      inset: 0;
      z-index: 30;
      background: rgba(12, 24, 42, 0.36);
      border: none;
      padding: 0;
      cursor: pointer;
    }
  }

  @media (max-width: 768px) {
    .workspace-topbar {
      --tb-h: 36px;
      padding: 5px 8px;
      gap: 6px;
    }

    .top-proj-sel {
      flex: 1;
      max-width: none;
    }

    .desktop-undock-btn {
      display: none;
    }

    .composer-input {
      resize: none;
      max-height: 110px;
    }

    .attach-btn {
      min-width: 40px;
      padding: 6px;
    }

    .mobile-close-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 38px;
      min-height: 38px;
    }

    .conversations-pane {
      display: none;
    }

    .conversations-pane.mobile-open {
      display: flex;
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: min(290px, 84vw);
      height: 100%;
      z-index: 35;
      box-shadow: var(--shadow-lg);
      overflow-y: auto;
    }
  }
</style>
