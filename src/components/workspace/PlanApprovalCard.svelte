<script lang="ts">
  import type { ExecutionPlan, PlanStepStatus } from '../../lib/types/legal';

  interface Props {
    plan: ExecutionPlan;
    busy?: boolean;
    onApprove?: (plan: ExecutionPlan) => void;
    onRevise?: (plan: ExecutionPlan) => void;
    onDismiss?: (plan: ExecutionPlan) => void;
  }

  let { plan, busy = false, onApprove, onRevise, onDismiss }: Props = $props();

  let doneCount = $derived(
    plan.steps.filter((s) => s.status === 'done' || s.status === 'skipped').length
  );
  let pct = $derived(
    plan.steps.length > 0 ? Math.round((doneCount / plan.steps.length) * 100) : 0
  );

  function iconFor(status: PlanStepStatus): string {
    if (status === 'done') return '✓';
    if (status === 'in_progress') return '◐';
    if (status === 'skipped') return '⊘';
    if (status === 'blocked') return '⚠';
    return '○';
  }

  function badgeLabel(status: ExecutionPlan['status']): string {
    if (status === 'awaiting_approval') return 'Awaiting Approval';
    if (status === 'approved' || status === 'in_progress') return 'Executing';
    if (status === 'completed') return 'Completed';
    return 'Dismissed';
  }
</script>

<div class={['plan-card', plan.status === 'awaiting_approval' && 'awaiting', plan.status === 'completed' && 'done']}>
  <div class="plan-head">
    <div class="plan-title-wrap">
      <span class="plan-icon" aria-hidden="true">📋</span>
      <div>
        <div class="plan-title">{plan.title}</div>
        {#if plan.goal}
          <div class="plan-goal">{plan.goal}</div>
        {/if}
      </div>
    </div>
    <span class="plan-badge status-{plan.status}">{badgeLabel(plan.status)}</span>
  </div>

  <div class="plan-progress-row">
    <div class="plan-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div class="plan-bar-fill" style="width: {pct}%"></div>
    </div>
    <span class="plan-count">{doneCount}/{plan.steps.length} steps</span>
  </div>

  <ol class="plan-steps">
    {#each plan.steps as step (step.id)}
      <li class="plan-step step-{step.status}">
        <span class="step-glyph" aria-hidden="true">{iconFor(step.status)}</span>
        <div class="step-body">
          <span class="step-title">{step.title}</span>
          {#if step.detail}
            <span class="step-detail">{step.detail}</span>
          {/if}
          {#if step.outputNote}
            <span class="step-output">→ {step.outputNote}</span>
          {/if}
        </div>
      </li>
    {/each}
  </ol>

  {#if plan.status === 'awaiting_approval' && onApprove}
    <div class="plan-actions">
      <button
        type="button"
        class="btn btn-primary btn-sm"
        disabled={busy}
        onclick={() => onApprove?.(plan)}
      >
        ✅ Approve &amp; Run in Agent Mode
      </button>
      {#if onRevise}
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          disabled={busy}
          onclick={() => onRevise?.(plan)}
        >
          ✏️ Revise Plan
        </button>
      {/if}
      {#if onDismiss}
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          disabled={busy}
          onclick={() => onDismiss?.(plan)}
        >
          Dismiss
        </button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .plan-card {
    margin: 0.65rem 0;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
  }
  .plan-card.awaiting {
    border-color: var(--brand);
    background: color-mix(in srgb, var(--brand) 6%, var(--bg-surface));
  }
  .plan-card.done {
    border-color: #16a34a66;
  }
  .plan-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.55rem;
  }
  .plan-title-wrap {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    min-width: 0;
  }
  .plan-icon {
    font-size: 1rem;
    line-height: 1.3;
  }
  .plan-title {
    font-weight: 700;
    font-size: 0.92rem;
    color: var(--text);
  }
  .plan-goal {
    font-size: 0.8rem;
    color: var(--text-muted);
    margin-top: 0.1rem;
  }
  .plan-badge {
    flex-shrink: 0;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.18rem 0.55rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-muted);
  }
  .plan-badge.status-awaiting_approval {
    background: var(--brand);
    color: var(--brand-text, #fff);
    border-color: var(--brand);
  }
  .plan-badge.status-in_progress,
  .plan-badge.status-approved {
    color: var(--brand);
    border-color: var(--brand);
  }
  .plan-badge.status-completed {
    color: #15803d;
    border-color: #16a34a66;
    background: #16a34a14;
  }
  .plan-progress-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 0.6rem;
  }
  .plan-bar {
    flex: 1;
    height: 6px;
    border-radius: 999px;
    background: var(--border);
    overflow: hidden;
  }
  .plan-bar-fill {
    height: 100%;
    background: var(--brand);
    transition: width 0.25s ease;
  }
  .plan-count {
    font-size: 0.74rem;
    color: var(--text-muted);
    font-weight: 600;
    white-space: nowrap;
  }
  .plan-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .plan-step {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.84rem;
    line-height: 1.35;
  }
  .step-glyph {
    width: 1.1rem;
    text-align: center;
    font-weight: 700;
    flex-shrink: 0;
    color: var(--text-muted);
  }
  .step-done .step-glyph {
    color: #16a34a;
  }
  .step-in_progress .step-glyph {
    color: var(--brand);
  }
  .step-blocked .step-glyph {
    color: #dc2626;
  }
  .step-body {
    display: flex;
    flex-direction: column;
    gap: 0.08rem;
  }
  .step-title {
    color: var(--text);
    font-weight: 500;
  }
  .step-done .step-title {
    color: var(--text-muted);
  }
  .step-detail,
  .step-output {
    font-size: 0.76rem;
    color: var(--text-muted);
  }
  .step-output {
    color: var(--brand);
  }
  .plan-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border);
  }
</style>
