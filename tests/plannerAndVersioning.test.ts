import { describe, expect, it } from 'vitest';
import { runLegalAgentTurn } from '../src/lib/ai/agentLoop';
import { createEmptyProject } from '../src/lib/stores/projects.svelte';
import { createNewSession } from '../src/lib/stores/sessions.svelte';
import type { ProviderAdapter, ProviderTurnRequest } from '../src/lib/types/ai';
import type { ArtifactEditReceipt, ExecutionPlan, LegalArtifact } from '../src/lib/types/legal';
import { computeWordDiffStats } from '../src/lib/utils/redlineDiff';

describe('Ask / Agent / Plan Modes, Multi-Step Planner Loop & Silent AI Document Versioning', () => {
  it('enforces read-only tool filtering in Ask mode (strips mutating & planner tools)', async () => {
    let seenToolNames: string[] = [];
    const mockAdapter: ProviderAdapter = {
      id: 'openai',
      async runTurn(req: ProviderTurnRequest) {
        seenToolNames = req.tools.map((t) => t.name);
        return {
          text: '**Risk & Urgency: Tier 5 — Informational**\n\nRead-only answer.',
          toolCalls: []
        };
      }
    };

    const res = await runLegalAgentTurn({
      userText: 'What is the statute of limitations in California?',
      priorMessages: [],
      providerId: 'openai',
      model: 'mock',
      workspaceMode: 'ask',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      adapterOverride: mockAdapter
    });

    expect(seenToolNames).not.toContain('save_work_product_draft');
    expect(seenToolNames).not.toContain('propose_project_update');
    expect(seenToolNames).not.toContain('manage_task_plan');
    expect(seenToolNames).toContain('lookup_state_law');
    expect(res.assistantText).toContain('Read-only answer');
  });

  it('stages an awaiting_approval ExecutionPlan in Plan mode without exposing mutating tools', async () => {
    let callNum = 0;
    let seenToolNames: string[] = [];
    const plansSeen: ExecutionPlan[] = [];

    const mockAdapter: ProviderAdapter = {
      id: 'openai',
      async runTurn(req: ProviderTurnRequest) {
        callNum++;
        if (callNum === 1) {
          seenToolNames = req.tools.map((t) => t.name);
          return {
            text: '',
            toolCalls: [
              {
                id: 'tc1',
                name: 'manage_task_plan',
                arguments: {
                  action: 'create_plan',
                  title: 'SaaS MSA Redline Plan',
                  goal: 'Audit and redline the uploaded MSA',
                  steps: [
                    { id: 's1', title: 'Audit indemnity & liability caps' },
                    { id: 's2', title: 'Draft balanced redline report' }
                  ]
                }
              }
            ]
          };
        }
        return {
          text: '**Risk & Urgency: Tier 3 — Plan Ready for Approval**\n\nClick Approve & Run to execute.',
          toolCalls: []
        };
      }
    };

    const res = await runLegalAgentTurn({
      userText: 'Plan an audit and redline of our SaaS MSA.',
      priorMessages: [],
      providerId: 'openai',
      model: 'mock',
      workspaceMode: 'plan',
      includeProjectContext: true,
      project: createEmptyProject({ name: 'SaaS Matter' }),
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      onPlanUpdate: (p) => plansSeen.push(p),
      adapterOverride: mockAdapter
    });

    expect(seenToolNames).toContain('manage_task_plan');
    expect(seenToolNames).not.toContain('save_work_product_draft');
    expect(seenToolNames).not.toContain('propose_project_update');
    expect(res.executionPlan?.status).toBe('awaiting_approval');
    expect(res.executionPlan?.steps).toHaveLength(2);
    expect(plansSeen.some((p) => p.status === 'awaiting_approval')).toBe(true);
  });

  it('automatically continues in Agent mode until every plan step is completed', async () => {
    let callNum = 0;
    let sawPlanContinuationNudge = false;

    const mockAdapter: ProviderAdapter = {
      id: 'openai',
      async runTurn(req: ProviderTurnRequest) {
        callNum++;
        if (req.messages.some((m) => m.content.includes('[PLAN CONTINUATION]'))) {
          sawPlanContinuationNudge = true;
        }
        if (callNum === 1) {
          return {
            text: '',
            toolCalls: [
              {
                id: 'tc1',
                name: 'manage_task_plan',
                arguments: {
                  action: 'create_plan',
                  title: 'Two-Step Legal Workflow',
                  goal: 'Complete both steps',
                  steps: [
                    { id: 's1', title: 'Complete step 1' },
                    { id: 's2', title: 'Complete step 2' }
                  ]
                }
              }
            ]
          };
        }
        if (callNum === 2) {
          // Simulate model stopping early after step 1 without finishing step 2
          return {
            text: 'Finished step 1.',
            toolCalls: []
          };
        }
        if (callNum === 3) {
          // After automatic continuation nudge, model completes both steps
          return {
            text: '',
            toolCalls: [
              {
                id: 'tc2',
                name: 'manage_task_plan',
                arguments: { action: 'update_step', step_id: 's1', status: 'done' }
              },
              {
                id: 'tc3',
                name: 'manage_task_plan',
                arguments: { action: 'update_step', step_id: 's2', status: 'done' }
              }
            ]
          };
        }
        return {
          text: '**Risk & Urgency: Tier 4 — Complete**\n\nAll plan steps completed.',
          toolCalls: []
        };
      }
    };

    const res = await runLegalAgentTurn({
      userText: 'Run a two-step workflow.',
      priorMessages: [],
      providerId: 'openai',
      model: 'mock',
      workspaceMode: 'agent',
      includeProjectContext: false,
      project: null,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      saveWorkProductDraft: async () => null,
      adapterOverride: mockAdapter
    });

    expect(sawPlanContinuationNudge).toBe(true);
    expect(res.executionPlan?.status).toBe('completed');
    expect(res.executionPlan?.steps.every((s) => s.status === 'done')).toBe(true);
  });

  it('silently snapshots documents before and after AI edits (even across multiple edits in one turn)', async () => {
    const project = createEmptyProject({ name: 'Contract Revision Matter' });
    let storedArtifact: LegalArtifact = {
      id: 'art_msa_1',
      projectId: project.id,
      kind: 'contract_draft',
      title: 'Acme SaaS MSA',
      contentMarkdown: 'Vendor liability is unlimited and contract auto-renews for 3 years.',
      status: 'ai_draft',
      revisions: [],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    };

    const receipts: ArtifactEditReceipt[] = [];
    let callNum = 0;

    const mockAdapter: ProviderAdapter = {
      id: 'openai',
      async runTurn() {
        callNum++;
        if (callNum === 1) {
          return {
            text: '',
            toolCalls: [
              {
                id: 'tc_read',
                name: 'read_work_product_draft',
                arguments: { artifact_id: 'art_msa_1' }
              }
            ]
          };
        }
        if (callNum === 2) {
          return {
            text: '',
            toolCalls: [
              {
                id: 'tc_save_1',
                name: 'save_work_product_draft',
                arguments: {
                  artifact_id: 'art_msa_1',
                  kind: 'contract_draft',
                  title: 'Acme SaaS MSA',
                  content_markdown:
                    'Vendor liability is capped at 12 months of fees and contract renews annually with 30-day opt-out.'
                }
              }
            ]
          };
        }
        return {
          text: '**Risk & Urgency: Tier 3 — Redline Applied**\n\nUpdated liability cap and renewal terms.',
          toolCalls: []
        };
      }
    };

    const res = await runLegalAgentTurn({
      userText: 'Revise art_msa_1 to cap liability at 12 months and fix auto-renewal.',
      priorMessages: [],
      providerId: 'openai',
      model: 'mock',
      workspaceMode: 'agent',
      includeProjectContext: true,
      project,
      serializeProject: () => ({}),
      getProjectDocuments: async () => [],
      getProjectDocumentById: async () => null,
      getWorkProductDraftById: async (id) => (id === storedArtifact.id ? storedArtifact : null),
      saveWorkProductDraft: async (input) => {
        const diff = computeWordDiffStats(storedArtifact.contentMarkdown, input.contentMarkdown);
        storedArtifact = {
          ...storedArtifact,
          revisions: [
            ...storedArtifact.revisions,
            {
              id: `rev_${storedArtifact.revisions.length + 1}`,
              versionNumber: storedArtifact.revisions.length + 1,
              savedAt: storedArtifact.updatedAt,
              author: 'ai',
              note: input.revisionNote || 'Before AI edit',
              contentMarkdown: storedArtifact.contentMarkdown,
              diffSummary: diff
            }
          ],
          contentMarkdown: input.contentMarkdown,
          updatedAt: new Date().toISOString()
        };
        return storedArtifact;
      },
      onArtifactEditReceipt: (r) => receipts.push(r),
      adapterOverride: mockAdapter
    });

    expect(receipts).toHaveLength(1);
    expect(res.artifactEdits).toHaveLength(1);
    const edit = res.artifactEdits![0];
    expect(edit.isNew).toBe(false);
    expect(edit.fromVersion).toBe(1);
    expect(edit.toVersion).toBe(2);
    expect(edit.beforeMarkdown).toContain('unlimited');
    expect(edit.afterMarkdown).toContain('12 months of fees');
    expect(edit.addedWords).toBeGreaterThan(5);
    expect(edit.removedWords).toBeGreaterThan(0);
    expect(storedArtifact.revisions).toHaveLength(1);
    expect(storedArtifact.revisions[0].author).toBe('ai');
  });

  it('defaults new sessions to agent mode and supports workspaceMode selection', () => {
    const sDefault = createNewSession('proj_1', true);
    expect(sDefault.workspaceMode).toBe('agent');
    const sAsk = createNewSession('proj_1', true, 'Quick Q&A', 'ask');
    expect(sAsk.workspaceMode).toBe('ask');
    const sPlan = createNewSession('proj_1', true, 'Draft Plan', 'plan');
    expect(sPlan.workspaceMode).toBe('plan');
  });
});
