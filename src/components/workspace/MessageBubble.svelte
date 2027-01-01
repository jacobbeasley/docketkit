<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import { projectsStore } from '../../lib/stores/projects.svelte';
  import type { ChatMessage } from '../../lib/types/ai';
  import type {
    ArtifactEditReceipt,
    ExecutionPlan,
    ProjectUpdateProposal,
    WebCitationRef
  } from '../../lib/types/legal';
  import { renderLegalMarkdown } from '../../lib/utils/markdown';
  import ArtifactDiffCard from './ArtifactDiffCard.svelte';
  import PlanApprovalCard from './PlanApprovalCard.svelte';
  import ToolCallTrace from './ToolCallTrace.svelte';
  import TurnInspector from './TurnInspector.svelte';

  interface Props {
    message: ChatMessage;
    webRefs?: WebCitationRef[];
    busy?: boolean;
    onAcceptProposal?: (messageId: string, proposal: ProjectUpdateProposal) => void;
    onDismissProposal?: (messageId: string, proposalId: string) => void;
    onApprovePlan?: (plan: ExecutionPlan) => void;
    onRevisePlan?: (plan: ExecutionPlan) => void;
    onDismissPlan?: (plan: ExecutionPlan) => void;
    onRevertArtifactEdit?: (receipt: ArtifactEditReceipt) => Promise<void> | void;
  }

  let {
    message,
    webRefs = [],
    busy = false,
    onAcceptProposal,
    onDismissProposal,
    onApprovePlan,
    onRevisePlan,
    onDismissPlan,
    onRevertArtifactEdit
  }: Props = $props();
  let inspectorOpen = $state(false);

  let htmlContent = $derived(
    message.role === 'assistant' ? renderLegalMarkdown(message.content, webRefs) : ''
  );

  let groundedCount = $derived(
    (message.citationAudit ?? []).filter((c) => c.status !== 'unverified').length
  );
  let unverifiedCount = $derived(
    (message.citationAudit ?? []).filter((c) => c.status === 'unverified').length
  );

  function handleMarkdownClick(e: MouseEvent) {
    const target = (e.target as HTMLElement)?.closest<HTMLElement>('[data-cite-kind]');
    if (!target) return;
    const kind = target.dataset.citeKind;
    const id = target.dataset.citeId || '';
    const page = Number(target.dataset.citePage || '1');
    if (kind === 'kb') appState.openPlaybook(id, true);
    else if (kind === 'skill') appState.openLibrarySkills(true);
    else if (kind === 'rule') appState.openFederalRule(id, true);
    else if (kind === 'tpl' || kind === 'clause') appState.openTemplateOrClause(id, true);
    else if (kind === 'gloss') appState.openGlossary(id, true);
    else if (kind === 'state') appState.openStateLaw(id, true);
    else if (kind === 'doc') appState.openProjectVaultDoc(id, page);
  }
</script>

<div class={['msg-row', message.role]}>
  {#if message.role === 'system_safety' && message.safetyIntercept}
    <div class="safety-card tier-1" role="alert">
      <strong>🛡️ {message.safetyIntercept.title}</strong>
      <p>{message.safetyIntercept.message}</p>
      {#if message.safetyIntercept.helplines?.length}
        <div class="helpline-list">
          {#each message.safetyIntercept.helplines as h}
            <div class="helpline-item">
              <strong>{h.label}:</strong> {h.detail}
              {#if h.action}
                <a href={h.action} target="_blank" rel="noopener noreferrer">Open ↗</a>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {:else if message.role === 'user'}
    <div class="bubble user-bubble">
      {#if message.attachments?.length}
        <div class="att-chips">
          {#each message.attachments as att}
            <span class="badge badge-gold">
              📎 {att.name}
              {#if att.batesRange} · {att.batesRange}{/if}
              {#if att.pageCount} ({att.pageCount}p){/if}
            </span>
          {/each}
        </div>
      {/if}
      <div class="user-text">{message.content}</div>
    </div>
  {:else}
    <div class="bubble assistant-bubble">
      <div class="msg-meta">
        <span class="provider-tag">{message.providerLabel || 'DocketKit AI'}</span>
        {#if message.trace}
          <button
            type="button"
            class="btn-link"
            onclick={() => (inspectorOpen = true)}
          >
            Inspect Turn
          </button>
        {/if}
      </div>

      {#if message.toolCalls?.length}
        <ToolCallTrace toolCalls={message.toolCalls} />
      {/if}

      {#if message.executionPlan}
        <PlanApprovalCard
          plan={message.executionPlan}
          {busy}
          onApprove={onApprovePlan}
          onRevise={onRevisePlan}
          onDismiss={onDismissPlan}
        />
      {/if}

      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="md-body" onclick={handleMarkdownClick}>
        {@html htmlContent}
      </div>

      {#if message.streaming}
        <span class="stream-cursor" aria-label="Streaming response">▍</span>
      {/if}

      <!-- Transparent Before/After AI Document Edit Receipts -->
      {#if message.artifactEdits?.length}
        <div class="draft-cards">
          {#each message.artifactEdits as receipt (receipt.artifactId + '_' + receipt.toVersion)}
            <ArtifactDiffCard
              {receipt}
              onOpenStudio={(artId) => appState.openProjectArtifact(artId)}
              onRevert={onRevertArtifactEdit}
            />
          {/each}
        </div>
      {:else if message.createdArtifactIds?.length}
        <div class="draft-cards">
          {#each message.createdArtifactIds as artId}
            <div class="draft-card">
              <div>
                <strong>📄 Draft Saved to Work Product Studio:</strong>
                {projectsStore.activeArtifacts.find((a) => a.id === artId)?.title || artId}
              </div>
              <button
                type="button"
                class="btn btn-sm btn-primary"
                onclick={() => appState.openProjectArtifact(artId)}
              >
                Open in Draft Studio →
              </button>
            </div>
          {/each}
        </div>
      {/if}

      <!-- Human-in-the-Loop Project Update Proposals -->
      {#if message.projectUpdateProposals?.length}
        <div class="proposals-wrap">
          {#each message.projectUpdateProposals as prop}
            <div class="proposal-card">
              <div class="prop-top">
                <span class="badge badge-brand">PROPOSED {prop.target.replace('_', ' ').toUpperCase()}</span>
                {#if prop.status !== 'pending'}
                  <span class={['badge', prop.status === 'accepted' ? 'tier-5' : '']}>
                    {prop.status === 'accepted' ? '✓ Saved to Project' : 'Dismissed'}
                  </span>
                {/if}
              </div>
              <p class="prop-summary">{prop.summary}</p>
              <p class="prop-reason">{prop.reason}</p>
              {#if prop.status === 'pending'}
                <div class="prop-actions">
                  <button
                    type="button"
                    class="btn btn-sm btn-primary"
                    onclick={() => onAcceptProposal?.(message.id, prop)}
                  >
                    Save to Project
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => onDismissProposal?.(message.id, prop.id)}
                  >
                    Dismiss
                  </button>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <!-- Post-Turn Anti-Hallucination Citation Audit Strip -->
      {#if !message.streaming && message.citationAudit && message.citationAudit.length > 0}
        <div class="audit-strip">
          {#if groundedCount > 0}
            <span class="badge tier-5">✓ {groundedCount} grounded citation{groundedCount === 1 ? '' : 's'}</span>
          {/if}
          {#if unverifiedCount > 0}
            <button
              type="button"
              class="badge tier-2 audit-btn"
              onclick={() => (inspectorOpen = true)}
              title="Click to inspect unverified citations"
            >
              ⚠️ {unverifiedCount} unverified citation{unverifiedCount === 1 ? '' : 's'} — independently verify
            </button>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</div>

{#if inspectorOpen && message.trace}
  <TurnInspector trace={message.trace} onClose={() => (inspectorOpen = false)} />
{/if}

<style>
  .msg-row {
    display: flex;
    margin-bottom: 12px;
  }

  .msg-row.user {
    justify-content: flex-end;
  }

  .bubble {
    max-width: 92%;
    border-radius: var(--radius-lg);
    padding: 12px 14px;
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }

  .user-bubble {
    background: var(--brand);
    color: var(--brand-text);
    border-bottom-right-radius: 4px;
  }

  .assistant-bubble {
    width: 100%;
    max-width: 100%;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    box-shadow: var(--shadow-sm);
  }

  .att-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 6px;
  }

  .user-text {
    white-space: pre-wrap;
  }

  .msg-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .provider-tag {
    font-weight: 700;
    font-family: var(--font-mono);
  }

  .btn-link {
    border: none;
    background: transparent;
    color: var(--brand);
    font-weight: 700;
    font-size: 0.75rem;
    cursor: pointer;
    text-decoration: underline;
  }

  .safety-card {
    width: 100%;
    padding: 14px;
    border: 1.5px solid;
    border-radius: var(--radius-lg);
    font-size: 0.88rem;
  }

  .helpline-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
  }

  .helpline-item {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .draft-cards,
  .proposals-wrap {
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .draft-card {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--accent-gold-border);
    background: var(--accent-gold-bg);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.84rem;
  }

  .proposal-card {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--brand-border);
    background: var(--brand-soft);
    font-size: 0.83rem;
  }

  .prop-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
  }

  .prop-summary {
    margin: 4px 0;
    font-weight: 600;
  }

  .prop-reason {
    margin: 0 0 8px;
    font-size: 0.78rem;
    color: var(--text-secondary);
  }

  .prop-actions {
    display: flex;
    gap: 6px;
  }

  .audit-strip {
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px dashed var(--border-subtle);
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .audit-btn {
    cursor: pointer;
  }

  .stream-cursor {
    display: inline-block;
    color: var(--brand);
    font-weight: 800;
  }
</style>
