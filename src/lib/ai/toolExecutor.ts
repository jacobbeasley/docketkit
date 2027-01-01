import { getPlaybookById } from '../kb';
import { LEGAL_CALCULATOR_IDS, runLegalCalculator } from '../kb/calculators';
import { getFederalRuleById, searchFederalRules } from '../kb/federalRules';
import { lookupLegalGlossary } from '../kb/legalGlossary';
import { applyPreScreenSafetyFloor, evaluateLegalRiskFlags } from '../kb/riskFlags';
import { searchLegalKB } from '../kb/search';
import { getSkillById } from '../kb/skills';
import { assembleStateSpecificContract } from '../kb/stateContractEngine';
import { loadStateContractNotesDataset } from '../kb/stateContractNotes';
import { getStateLawByCode, lookupStateLaw, STATE_LAW_ATTRIBUTION } from '../kb/stateLaw';
import {
  getTemplateOrClauseById,
  loadTemplatesClausesDataset,
  searchTemplatesAndClauses
} from '../kb/templatesAndClauses';
import { searchAllLocalLegalSources } from '../kb/unifiedSearch';
import { searchProjectVaultDocuments } from '../kb/vaultSearch';
import {
  buildVaultExtractionMatrix,
  detectVaultContradictions,
  type MatrixPresetId
} from '../utils/legalMatrix';
import type { LegalCitationKind, WorkbenchPatch } from '../stores/sessions.svelte';
import { createId } from '../stores/storage';
import type {
  ExecutionPlan,
  FederalRuleEntry,
  LegalArtifact,
  LegalArtifactKind,
  LegalCalculatorId,
  LegalCalculatorResult,
  LegalCategory,
  LegalProject,
  LegalRiskAlert,
  PlanStepStatus,
  ProjectDocument,
  ProjectUpdateProposal,
  RiskTier,
  WebCitationRef,
  WorkspaceMode
} from '../types/legal';
import {
  coerceCalculatorParams,
  coerceOptionalNumber,
  coerceStringArray
} from './toolCoercion';

export interface LegalToolExecutionContext {
  compactMode: boolean;
  workspaceMode?: WorkspaceMode;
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
  getCurrentPlan?: () => ExecutionPlan | null;
  onPlanUpdate?: (plan: ExecutionPlan) => void;
  isCloudOrExternalMcp: boolean;
  existingPreScreenAlerts?: LegalRiskAlert[];
  fallbackUserText?: string;
  onRiskAlerts?: (alerts: LegalRiskAlert[]) => void;
  onCalculatorResult?: (result: LegalCalculatorResult) => void;
  onWorkbenchPatch?: (patch: WorkbenchPatch) => void;
  onCitation?: (kind: LegalCitationKind, id: string) => void;
  onWebCitation?: (ref: WebCitationRef) => void;
  onProjectUpdateProposal?: (proposal: ProjectUpdateProposal) => void;
  onDraftArtifactSaved?: (artifact: LegalArtifact) => void;
}

export async function executeLegalTool(
  name: string,
  args: Record<string, unknown>,
  ctx: LegalToolExecutionContext
): Promise<unknown> {
  switch (name) {
    case 'search_legal_kb': {
      const query = String(args.query ?? '');
      const category = args.category as LegalCategory | undefined;
      const keywords = coerceStringArray(args.keywords);
      const rawLimit = coerceOptionalNumber(args.limit) ?? (ctx.compactMode ? 3 : 4);
      const limit = Math.max(1, Math.min(ctx.compactMode ? 3 : 6, Math.round(rawLimit)));

      const matches = searchLegalKB(query, {
        category,
        keywords: keywords.length > 0 ? keywords : undefined,
        limit
      });
      if (matches[0] && matches[0].score > 0) {
        ctx.onCitation?.('kb', matches[0].playbook.id);
      }
      return {
        count: matches.length,
        matches: matches.map((m, idx) => ({
          id: m.playbook.id,
          citationToken: `[[kb:${m.playbook.id}]]`,
          title: m.playbook.title,
          category: m.playbook.category,
          riskRange: m.playbook.riskRange,
          jurisdictionScope: m.playbook.jurisdictionScope,
          score: m.score,
          summary: ctx.compactMode ? m.playbook.summary.slice(0, 220) : m.playbook.summary,
          ...(idx < 2 && !ctx.compactMode
            ? {
                elementsOrTest: m.playbook.elementsOrTest.slice(0, 4),
                keyAuthorities: m.playbook.keyAuthorities.slice(0, 4)
              }
            : {}),
          deadlinesAndTrapsPreview: m.playbook.criticalDeadlinesAndTraps.slice(0, 2),
          calculators: m.playbook.calculators ?? [],
          templateIds: m.playbook.templateIds ?? []
        }))
      };
    }

    case 'get_legal_playbook': {
      const id = String(args.playbook_id ?? args.article_id ?? '').trim();
      const pb = getPlaybookById(id);
      if (!pb) {
        return { error: `Playbook '${id}' not found. Call search_legal_kb first.` };
      }
      ctx.onCitation?.('kb', pb.id);

      const coerced = coerceStringArray(args.sections);
      const sections = coerced.length > 0 ? new Set(coerced) : null;
      const inc = (k: string) => !sections || sections.has(k);

      const out: Record<string, unknown> = {
        id: pb.id,
        citationToken: `[[kb:${pb.id}]]`,
        title: pb.title,
        riskRange: pb.riskRange,
        jurisdictionScope: pb.jurisdictionScope
      };
      if (inc('overview')) out.summary = pb.summary;
      if (inc('elements')) out.elementsOrTest = pb.elementsOrTest;
      if (inc('authorities')) out.keyAuthorities = pb.keyAuthorities;
      if (inc('defenses')) out.affirmativeDefenses = pb.affirmativeDefenses;
      if (inc('deadlinesAndTraps')) out.criticalDeadlinesAndTraps = pb.criticalDeadlinesAndTraps;
      if (inc('intakeQuestions')) out.intakeQuestions = pb.intakeQuestions;
      if (inc('discoveryChecklist')) out.discoveryChecklist = pb.discoveryChecklist;
      if (inc('draftingGuidance')) out.draftingAndArgumentGuidance = pb.draftingAndArgumentGuidance;
      if (inc('counterarguments')) out.counterarguments = pb.counterarguments;
      if (inc('escalationCriteria')) out.escalationCriteria = pb.escalationCriteria;
      if (inc('practiceNotes')) out.practiceNotes = pb.practiceNotes;
      if (pb.calculators?.length) out.calculators = pb.calculators;
      if (pb.templateIds?.length) out.templateIds = pb.templateIds;
      if (pb.relatedRuleIds?.length) out.relatedRuleIds = pb.relatedRuleIds;
      out.references = pb.references;
      return out;
    }

    case 'search_federal_rules': {
      const query = String(args.query ?? '');
      const ruleSet = args.rule_set as FederalRuleEntry['ruleSet'] | undefined;
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 2 : 5, Math.round(coerceOptionalNumber(args.limit) ?? 3))
      );
      try {
        const res = await searchFederalRules(query, { ruleSet, limit });
        for (const r of res.matches.slice(0, 2)) ctx.onCitation?.('rule', r.id);

        // Deterministic out-of-range Federal Rule guard (prevents fabricated rule citations)
        let rangeWarning: string | undefined;
        const frcpNum = query.match(/\b(?:frcp|fed\.?\s*r\.?\s*civ\.?\s*p\.?|civil\s+procedure\s+rule)\s*(?:rule\s*)?(\d+)\b/i);
        const freNum = query.match(/\b(?:fre|fed\.?\s*r\.?\s*evid\.?)\s*(?:rule\s*)?(\d+)\b/i);
        const frapNum = query.match(/\b(?:frap|fed\.?\s*r\.?\s*app\.?\s*p\.?)\s*(?:rule\s*)?(\d+)\b/i);
        if (frcpNum && Number(frcpNum[1]) > 86) {
          rangeWarning = `ANTI-HALLUCINATION ALERT: Federal Rules of Civil Procedure span Rules 1–86 ONLY. FRCP ${frcpNum[1]} DOES NOT EXIST. Explicitly inform the user that no such rule exists and do NOT fabricate any subsection.`;
        } else if (freNum && (Number(freNum[1]) < 101 || Number(freNum[1]) > 1103)) {
          rangeWarning = `ANTI-HALLUCINATION ALERT: Federal Rules of Evidence span Rules 101–1103 ONLY. FRE ${freNum[1]} DOES NOT EXIST. Explicitly inform the user and do NOT fabricate it.`;
        } else if (frapNum && Number(frapNum[1]) > 48) {
          rangeWarning = `ANTI-HALLUCINATION ALERT: Federal Rules of Appellate Procedure span Rules 1–48 ONLY. FRAP ${frapNum[1]} DOES NOT EXIST. Explicitly inform the user and do NOT fabricate it.`;
        }

        return {
          attribution: res.attribution,
          ...(rangeWarning ? { rangeWarning } : {}),
          count: res.matches.length,
          matches: res.matches.map((r) => ({
            id: r.id,
            citationToken: `[[rule:${r.id}]]`,
            ruleNumber: r.ruleNumber,
            title: r.title,
            summary: r.summary,
            keyProvisions: r.keyProvisions,
            deadlineTriggers: r.deadlineTriggers,
            officialUrl: r.officialUrl
          }))
        };
      } catch (err) {
        return {
          error: `Federal Rules dataset unavailable (${err instanceof Error ? err.message : 'fetch failed'}).`
        };
      }
    }

    case 'get_federal_rule': {
      const id = String(args.rule_id ?? '').trim();
      try {
        const rule = await getFederalRuleById(id);
        if (!rule) return { error: `Rule '${id}' not found. Call search_federal_rules first.` };
        ctx.onCitation?.('rule', rule.id);
        return {
          ...rule,
          citationToken: `[[rule:${rule.id}]]`
        };
      } catch (err) {
        return { error: `Federal Rules dataset unavailable (${err instanceof Error ? err.message : 'fetch failed'}).` };
      }
    }

    case 'search_templates_and_clauses': {
      const query = String(args.query ?? '');
      const kind = (args.kind as 'all' | 'template' | 'clause') || 'all';
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 3 : 6, Math.round(coerceOptionalNumber(args.limit) ?? 4))
      );
      try {
        const res = await searchTemplatesAndClauses(query, { kind, limit });
        for (const item of res.matches.slice(0, 2)) {
          ctx.onCitation?.(item.kind === 'template' ? 'tpl' : 'clause', item.id);
        }
        return {
          attribution: res.attribution,
          count: res.matches.length,
          matches: res.matches.map((item) =>
            item.kind === 'template'
              ? {
                  id: item.id,
                  kind: 'template',
                  citationToken: `[[tpl:${item.id}]]`,
                  title: item.title,
                  category: item.category,
                  summary: item.summary,
                  variables: item.variables.map((v) => v.key)
                }
              : {
                  id: item.id,
                  kind: 'clause',
                  citationToken: `[[clause:${item.id}]]`,
                  title: item.title,
                  pillar: item.pillar,
                  summary: item.summary,
                  riskSignals: item.riskSignals,
                  standardBalanced: item.standardBalanced,
                  proCustomerFallback: item.proCustomerFallback,
                  negotiationTips: item.negotiationTips
                }
          )
        };
      } catch (err) {
        return { error: `Templates/Clauses dataset unavailable (${err instanceof Error ? err.message : 'fetch failed'}).` };
      }
    }

    case 'get_template_or_clause': {
      const id = String(args.id ?? '').trim();
      try {
        const item = await getTemplateOrClauseById(id);
        if (!item) return { error: `Template or clause '${id}' not found.` };
        if (item.kind === 'template') {
          ctx.onCitation?.('tpl', item.id);
          return { citationToken: `[[tpl:${item.id}]]`, ...item };
        }
        ctx.onCitation?.('clause', item.id);
        return { citationToken: `[[clause:${item.id}]]`, ...item };
      } catch (err) {
        return { error: `Templates/Clauses dataset unavailable (${err instanceof Error ? err.message : 'fetch failed'}).` };
      }
    }

    case 'get_legal_glossary':
    case 'lookup_legal_glossary': {
      const query = String(args.query ?? '');
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 2 : 5, Math.round(coerceOptionalNumber(args.limit) ?? 3))
      );
      try {
        const res = await lookupLegalGlossary(query, limit);
        for (const e of res.matches.slice(0, 2)) ctx.onCitation?.('gloss', e.id);
        return {
          attribution: res.attribution,
          count: res.matches.length,
          matches: res.matches.map((e) => ({
            id: e.id,
            citationToken: `[[gloss:${e.id}]]`,
            term: e.term,
            category: e.category,
            definition: e.definition,
            exampleOrFormat: e.exampleOrFormat,
            sourceUrl: e.sourceUrl
          }))
        };
      } catch (err) {
        return { error: `Legal Glossary unavailable (${err instanceof Error ? err.message : 'fetch failed'}).` };
      }
    }

    case 'lookup_state_law': {
      const stateQuery = String(args.state ?? args.query ?? '').trim();
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 2 : 6, Math.round(coerceOptionalNumber(args.limit) ?? 3))
      );
      try {
        const exact = await getStateLawByCode(stateQuery);
        if (exact) {
          ctx.onCitation?.('state', exact.stateCode);
          return {
            attribution: STATE_LAW_ATTRIBUTION,
            citationToken: `[[state:${exact.stateCode.toLowerCase()}]]`,
            profile: exact
          };
        }
        const res = await lookupStateLaw(stateQuery, limit);
        for (const st of res.matches.slice(0, 3)) {
          ctx.onCitation?.('state', st.stateCode);
        }
        return {
          attribution: res.attribution,
          count: res.matches.length,
          matches: res.matches.map((st) => ({
            stateCode: st.stateCode,
            stateName: st.stateName,
            citationToken: `[[state:${st.stateCode.toLowerCase()}]]`,
            federalCircuit: st.federalCircuit,
            smallClaimsLimit: st.courtSystem.smallClaimsLimit,
            statutesOfLimitations: st.statutesOfLimitations,
            comparativeFaultRule: st.civilProcedure.comparativeFaultRule,
            nonCompeteStatus: st.contractsAndEmployment.nonCompeteStatus,
            nonCompeteSummary: st.contractsAndEmployment.nonCompeteSummary,
            workerClassificationStandard: st.contractsAndEmployment.workerClassificationStandard,
            recordingConsent: st.privacyEvidenceAndConsumer.recordingConsent,
            securityDepositReturnDays: st.realEstateAndLandlordTenant.securityDepositReturnDays,
            officialDomains: st.officialDomains,
            officialResources: st.officialResources
          }))
        };
      } catch (err) {
        return { error: `State Law KB unavailable (${err instanceof Error ? err.message : 'fetch failed'}).` };
      }
    }

    case 'load_legal_skill': {
      const skillId = String(args.skill_id ?? '').trim();
      const skill = getSkillById(skillId);
      if (!skill) return { error: `Unknown legal skill_id '${skillId}'.` };
      return {
        id: skill.id,
        title: skill.title,
        phase: skill.phase,
        standardRef: skill.standardRef,
        checklist: skill.checklist,
        keyQuestions: skill.keyQuestions,
        pitfallsToAvoid: skill.pitfallsToAvoid,
        exitCriteria: skill.exitCriteria
      };
    }

    case 'check_legal_risk_flags': {
      const freeText = String(args.free_text ?? '').trim() || (ctx.fallbackUserText ?? '');
      const evaluation = evaluateLegalRiskFlags({
        freeText,
        project: ctx.includeProjectContext ? ctx.project : null,
        isCloudOrExternalMcp: ctx.isCloudOrExternalMcp,
        source: 'ai_tool'
      });
      applyPreScreenSafetyFloor(evaluation, ctx.existingPreScreenAlerts);
      const all = [...evaluation.criticalAlerts, ...evaluation.highRiskFlags, ...evaluation.advisories];
      if (all.length > 0) ctx.onRiskAlerts?.(all);
      return evaluation;
    }

    case 'run_legal_calculator': {
      const calcId = String(args.calculator ?? '').trim() as LegalCalculatorId;
      const params = coerceCalculatorParams(args.params);
      if (!LEGAL_CALCULATOR_IDS.includes(calcId)) {
        return {
          error: `Unknown calculator '${calcId}'. Valid: ${LEGAL_CALCULATOR_IDS.join(', ')}`
        };
      }
      // Auto-inject active project's state code if not explicitly supplied and helpful
      if (
        !params.state_code &&
        ctx.includeProjectContext &&
        ctx.project?.jurisdictionStateCode &&
        ['damages_and_interest_calculator', 'sol_tracker_calculator', 'worker_classification_check'].includes(
          calcId
        )
      ) {
        params.state_code = ctx.project.jurisdictionStateCode;
      }
      const result = runLegalCalculator(calcId, params);
      ctx.onCalculatorResult?.(result);
      return result;
    }

    case 'get_project_context': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return {
          enabled: false,
          note: 'Project context is OFF (General Legal Q&A / Ethical Wall mode). Do not assume facts from stored projects.'
        };
      }
      return ctx.serializeProject(ctx.compactMode);
    }

    case 'search_project_documents': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return {
          count: 0,
          note: 'No active project attached or project context is toggled OFF.'
        };
      }
      const query = String(args.query ?? '').trim();
      const docType = typeof args.doc_type === 'string' ? args.doc_type : 'all';
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 4 : 12, Math.round(coerceOptionalNumber(args.limit) ?? 6))
      );
      const docs = await ctx.getProjectDocuments();
      if (docs.length === 0) {
        return { count: 0, note: 'Active project Discovery Vault currently has 0 uploaded documents.' };
      }
      const hits = searchProjectVaultDocuments(docs, query, { docType, limit });
      for (const h of hits.slice(0, 4)) {
        ctx.onCitation?.('doc', h.docId);
      }
      // If the Vault holds <= 3 short exhibits (<= 2 pages each), include concise full-page snapshots
      // so the AI immediately sees exact cross-document figures, caps, and dates without extra round-trips.
      const isSmallVault = docs.length <= 3 && docs.every((d) => d.pageCount <= 2);
      return {
        projectDocumentCount: docs.length,
        matchCount: hits.length,
        hits,
        ...(isSmallVault
          ? {
              allSmallVaultExhibits: docs.map((d) => ({
                docId: d.id,
                name: d.name,
                batesRange: `${d.batesStart}..${d.batesEnd}`,
                pages: d.pages.map((pg) => ({
                  pageNumber: pg.pageNumber,
                  batesNumber: pg.batesNumber,
                  citationToken: `[[doc:${d.id}:p${pg.pageNumber}]]`,
                  text: pg.text.slice(0, 1400)
                }))
              }))
            }
          : {})
      };
    }

    case 'extract_vault_matrix': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return { error: 'No active project attached or project context is toggled OFF.' };
      }
      const docs = await ctx.getProjectDocuments();
      if (docs.length === 0) {
        return { rowCount: 0, note: 'Active project Discovery Vault has 0 uploaded documents.' };
      }
      const preset: MatrixPresetId =
        args.preset === 'litigation_discovery' ? 'litigation_discovery' : 'ma_diligence';
      const matrix = buildVaultExtractionMatrix(docs, preset);
      const contradictions = detectVaultContradictions(docs);
      for (const d of docs.slice(0, 6)) ctx.onCitation?.('doc', d.id);
      return {
        preset,
        rowCount: matrix.rows.length,
        columns: matrix.columns.map((c) => c.label),
        rows: matrix.rows,
        potentialContradictions: contradictions
      };
    }

    case 'read_project_document': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return { error: 'Project context is OFF — cannot read project Vault documents.' };
      }
      const docId = String(args.doc_id ?? '').trim();
      const doc = await ctx.getProjectDocumentById(docId);
      if (!doc || doc.projectId !== ctx.project.id) {
        return { error: `Document '${docId}' not found in the active Project Vault.` };
      }
      ctx.onCitation?.('doc', doc.id);
      const startPage = Math.max(1, Math.round(coerceOptionalNumber(args.start_page) ?? 1));
      const maxSpan = ctx.compactMode ? 3 : 8;
      const requestedEnd = Math.round(
        coerceOptionalNumber(args.end_page) ?? Math.min(doc.pageCount, startPage + maxSpan - 1)
      );
      const endPage = Math.min(doc.pageCount, Math.max(startPage, Math.min(startPage + maxSpan - 1, requestedEnd)));

      const pages = doc.pages
        .filter((pg) => pg.pageNumber >= startPage && pg.pageNumber <= endPage)
        .map((pg) => ({
          pageNumber: pg.pageNumber,
          batesNumber: pg.batesNumber,
          citationToken: `[[doc:${doc.id}:p${pg.pageNumber}]]`,
          text: ctx.compactMode ? pg.text.slice(0, 2200) : pg.text
        }));

      return {
        docId: doc.id,
        name: doc.name,
        docType: doc.docType,
        batesRange: `${doc.batesStart}..${doc.batesEnd}`,
        totalPages: doc.pageCount,
        returnedPages: `${startPage}..${endPage}`,
        legalHighlights: doc.legalExtract.summaryLines,
        pages
      };
    }

    case 'update_matter_workbench': {
      const raw = { ...(args as Record<string, unknown>) };
      const parsedTier = coerceOptionalNumber(raw.riskTier);
      if (parsedTier !== null && parsedTier >= 1 && parsedTier <= 5) {
        raw.riskTier = Math.round(parsedTier) as RiskTier;
      }
      if (typeof raw.actionItemsAndNextSteps === 'string') {
        raw.actionItemsAndNextSteps = coerceStringArray(raw.actionItemsAndNextSteps);
      }
      const patch = raw as WorkbenchPatch;
      ctx.onWorkbenchPatch?.(patch);
      return {
        updated: true,
        workflowPhase: patch.workflowPhase,
        riskTier: patch.riskTier,
        note: 'Matter Workbench updated. Do not call update_matter_workbench again; now write your complete structured response to the user.'
      };
    }

    case 'propose_project_update': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return {
          proposed: false,
          note: 'Project context is OFF (General Q&A mode); project update proposal skipped.'
        };
      }
      const target = (args.target as ProjectUpdateProposal['target']) || 'project_note';
      const summary = String(args.summary ?? '').trim();
      const reason = String(args.reason ?? '').trim();
      if (!summary) return { error: 'summary is required for propose_project_update.' };

      const structuredData =
        args.structuredData && typeof args.structuredData === 'object'
          ? (args.structuredData as Record<string, unknown>)
          : undefined;

      const proposal: ProjectUpdateProposal = {
        id: createId('prop'),
        projectId: ctx.project.id,
        target,
        summary,
        structuredData,
        reason: reason || 'Structured matter record for project docket/chronology.',
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      ctx.onProjectUpdateProposal?.(proposal);
      return {
        proposalId: proposal.id,
        status: 'pending_user_confirmation',
        note: 'Displayed Save/Dismiss card to user. Do not claim it is already permanently saved.'
      };
    }

    case 'save_work_product_draft': {
      const kind = (args.kind as LegalArtifactKind) || 'other';
      const title = String(args.title ?? '').trim();
      const contentMarkdown = String(args.content_markdown ?? '').trim();
      if (!title || !contentMarkdown) {
        return { error: 'title and content_markdown are required for save_work_product_draft.' };
      }
      const saved = await ctx.saveWorkProductDraft({
        artifactId: typeof args.artifact_id === 'string' ? args.artifact_id.trim() : undefined,
        kind,
        title,
        contentMarkdown,
        templateId: typeof args.template_id === 'string' ? args.template_id.trim() : undefined,
        revisionNote: typeof args.revision_note === 'string' ? args.revision_note.trim() : undefined
      });
      if (!saved) {
        return {
          saved: false,
          note: 'No active project selected to attach draft; present the draft directly in your response.'
        };
      }
      ctx.onDraftArtifactSaved?.(saved);
      return {
        saved: true,
        artifactId: saved.id,
        title: saved.title,
        kind: saved.kind,
        revisionNumber: (saved.revisions?.length ?? 0) + 1,
        note: 'Draft saved in Project Work Product Studio & available for side-by-side preview/export. Do NOT call save_work_product_draft again for this same draft.'
      };
    }

    case 'assemble_state_contract_template': {
      const templateId = String(args.template_id ?? '').trim();
      const rawState = String(args.state_code ?? ctx.project?.jurisdictionStateCode ?? '').trim();
      if (!templateId || !rawState) {
        return { error: 'Both template_id and state_code (e.g. "CA", "TX", "NY") are required.' };
      }
      const [tplDs, stateRes, notesDs] = await Promise.all([
        loadTemplatesClausesDataset(),
        lookupStateLaw(rawState),
        loadStateContractNotesDataset().catch(() => null)
      ]);
      const tpl =
        tplDs.templates.find((t) => t.id === templateId) ??
        tplDs.templates.find((t) => t.title.toLowerCase().includes(templateId.toLowerCase()));
      if (!tpl) {
        return {
          error: `Template "${templateId}" not found. Call search_templates_and_clauses first to inspect available template IDs.`
        };
      }
      const stateProfile = stateRes.matches[0];
      if (!stateProfile) {
        return { error: `State "${rawState}" not recognized. Provide a valid U.S. state name or 2-letter code.` };
      }
      const rawVals =
        args.field_values && typeof args.field_values === 'object'
          ? (args.field_values as Record<string, unknown>)
          : {};
      const stringVals: Record<string, string> = {};
      for (const [k, v] of Object.entries(rawVals)) {
        if (v !== undefined && v !== null) stringVals[k] = String(v);
      }

      const assembled = assembleStateSpecificContract(tpl, stateProfile, stringVals, notesDs);
      ctx.onCitation?.('tpl', tpl.id);
      ctx.onCitation?.('state', stateProfile.stateCode);

      let savedArtifactId: string | undefined;
      if (
        args.save_to_project &&
        ctx.includeProjectContext &&
        ctx.project &&
        (ctx.workspaceMode ?? 'agent') === 'agent'
      ) {
        const saved = await ctx.saveWorkProductDraft({
          kind: 'contract_draft',
          title: `${tpl.title} (${stateProfile.stateCode})`,
          contentMarkdown: assembled.renderedMarkdown,
          templateId: tpl.id,
          revisionNote: `Assembled for ${stateProfile.stateName} (${stateProfile.stateCode})`
        });
        if (saved) {
          ctx.onDraftArtifactSaved?.(saved);
          savedArtifactId = saved.id;
        }
      }

      return {
        templateId: assembled.templateId,
        templateTitle: assembled.templateTitle,
        audience: assembled.audience,
        stateCode: assembled.stateCode,
        stateName: assembled.stateName,
        citationTokens: [`[[tpl:${tpl.id}]]`, `[[state:${stateProfile.stateCode}]]`],
        stateComplianceAlerts: assembled.stateComplianceAlerts,
        statePracticeNotesAppendix: assembled.statePracticeAppendix
          ? {
              note: 'Reference commentary only — NOT part of the rendered contract.',
              domain: assembled.statePracticeAppendix.domainLabel,
              templateSpotlight: assembled.statePracticeAppendix.templateSpotlight?.summary,
              summary: assembled.statePracticeAppendix.summary,
              keyStatutes: assembled.statePracticeAppendix.keyStatutes.slice(0, 6),
              landmarkCases: assembled.statePracticeAppendix.landmarkCases.slice(0, 4),
              draftingTraps: assembled.statePracticeAppendix.draftingTraps.slice(0, 6)
            }
          : undefined,
        fieldsChecklist: assembled.fieldsChecklist,
        missingRequiredFields: assembled.missingRequiredFields,
        lintScore: assembled.lintReport.score,
        savedArtifactId,
        renderedMarkdown: ctx.compactMode
          ? assembled.renderedMarkdown.slice(0, 4200)
          : assembled.renderedMarkdown
      };
    }

    case 'search_all_legal_sources': {
      const query = String(args.query ?? '').trim();
      if (!query) return { error: 'query is required for search_all_legal_sources.' };
      const stateCode =
        typeof args.state_code === 'string' && args.state_code.trim()
          ? args.state_code.trim().toUpperCase()
          : ctx.includeProjectContext
            ? ctx.project?.jurisdictionStateCode
            : undefined;
      const vaultDocs = ctx.includeProjectContext && ctx.project ? await ctx.getProjectDocuments() : [];
      const limitPerKind = Math.max(
        1,
        Math.min(6, Math.round(coerceOptionalNumber(args.limit_per_source) ?? (ctx.compactMode ? 2 : 3)))
      );
      const res = await searchAllLocalLegalSources({
        query,
        stateCode,
        vaultDocuments: vaultDocs,
        limitPerKind
      });
      for (const h of res.hits.slice(0, 6)) {
        if (h.kind === 'playbook' && h.navTarget?.playbookId) ctx.onCitation?.('kb', h.navTarget.playbookId);
        if (h.kind === 'state_law' && h.navTarget?.stateCode) ctx.onCitation?.('state', h.navTarget.stateCode);
        if (h.kind === 'federal_rule' && h.navTarget?.ruleId) ctx.onCitation?.('rule', h.navTarget.ruleId);
        if ((h.kind === 'template' || h.kind === 'clause') && h.navTarget?.templateId) {
          ctx.onCitation?.(h.kind === 'template' ? 'tpl' : 'clause', h.navTarget.templateId);
        }
        if (h.kind === 'vault_doc' && h.navTarget?.docId) ctx.onCitation?.('doc', h.navTarget.docId);
      }
      return {
        query: res.query,
        durationMs: res.durationMs,
        totalHits: res.totalLocalHits,
        countsByKind: res.countsByKind,
        hits: res.hits.slice(0, ctx.compactMode ? 8 : 16).map((h) => ({
          kind: h.kind,
          badge: h.badgeLabel,
          title: h.title,
          subtitle: h.subtitle,
          citationToken: h.citationToken,
          snippet: h.snippet.slice(0, ctx.compactMode ? 220 : 380),
          externalUrl: h.externalUrl
        })),
        officialLinks: res.officialLinks
      };
    }

    case 'read_work_product_draft': {
      if (!ctx.includeProjectContext || !ctx.project) {
        return { error: 'Project Context is disabled. Enable Project Context to read saved drafts.' };
      }
      const artifactId = String(args.artifact_id ?? '').trim();
      if (!artifactId) return { error: 'artifact_id is required.' };
      const draft = ctx.getWorkProductDraftById ? await ctx.getWorkProductDraftById(artifactId) : null;
      if (!draft) {
        return { error: `Draft '${artifactId}' not found in the active project.` };
      }
      return {
        artifactId: draft.id,
        title: draft.title,
        kind: draft.kind,
        status: draft.status,
        versionNumber: draft.revisions.length + 1,
        updatedAt: draft.updatedAt,
        contentMarkdown: ctx.compactMode
          ? draft.contentMarkdown.slice(0, 5000)
          : draft.contentMarkdown
      };
    }

    case 'manage_task_plan': {
      const action = String(args.action ?? 'create_plan');
      const now = new Date().toISOString();
      const existing = ctx.getCurrentPlan?.() ?? null;

      if (action === 'create_plan') {
        const rawSteps = Array.isArray(args.steps) ? args.steps : [];
        const steps = rawSteps
          .slice(0, 10)
          .map((item, idx) => {
            const obj =
              item && typeof item === 'object'
                ? (item as Record<string, unknown>)
                : { title: String(item ?? '') };
            const title = String(obj.title ?? '').trim() || `Step ${idx + 1}`;
            return {
              id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `s${idx + 1}`,
              title,
              ...(typeof obj.detail === 'string' && obj.detail.trim()
                ? { detail: obj.detail.trim() }
                : {}),
              status: (idx === 0 && ctx.workspaceMode !== 'plan' ? 'in_progress' : 'pending') as PlanStepStatus
            };
          });
        if (steps.length === 0) {
          return { error: 'create_plan requires a non-empty steps array.' };
        }
        const plan: ExecutionPlan = {
          id: existing?.id ?? createId('plan'),
          title: String(args.title ?? '').trim() || 'Legal Task Plan',
          goal: String(args.goal ?? '').trim() || 'Complete the requested legal workflow.',
          status: ctx.workspaceMode === 'plan' ? 'awaiting_approval' : 'in_progress',
          steps,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now
        };
        ctx.onPlanUpdate?.(plan);
        return {
          planId: plan.id,
          status: plan.status,
          stepCount: plan.steps.length,
          note:
            plan.status === 'awaiting_approval'
              ? 'Plan drafted and awaiting user approval. Present a concise overview and wait for the user to approve.'
              : 'Plan created. Execute step 1 now and update each step via manage_task_plan as you finish.'
        };
      }

      if (action === 'update_step') {
        if (!existing) {
          return { error: 'No active plan exists yet. Call manage_task_plan(action="create_plan") first.' };
        }
        const stepId = String(args.step_id ?? '').trim();
        const nextStatus = (String(args.status ?? 'done').trim() as PlanStepStatus) || 'done';
        const outputNote = typeof args.output_note === 'string' ? args.output_note.trim() : undefined;
        let matched = false;
        const updatedSteps = existing.steps.map((s) => {
          if (s.id === stepId || s.title.toLowerCase() === stepId.toLowerCase()) {
            matched = true;
            return {
              ...s,
              status: nextStatus,
              ...(outputNote ? { outputNote } : {})
            };
          }
          return s;
        });
        if (!matched) {
          return {
            error: `Step '${stepId}' not found. Available step IDs: ${existing.steps.map((s) => s.id).join(', ')}`
          };
        }
        const allFinished = updatedSteps.every((s) => s.status === 'done' || s.status === 'skipped');
        const nextPlan: ExecutionPlan = {
          ...existing,
          steps: updatedSteps,
          status: allFinished ? 'completed' : 'in_progress',
          updatedAt: now
        };
        ctx.onPlanUpdate?.(nextPlan);
        const remaining = updatedSteps.filter((s) => s.status === 'pending' || s.status === 'in_progress');
        return {
          planId: nextPlan.id,
          status: nextPlan.status,
          completedCount: updatedSteps.filter((s) => s.status === 'done').length,
          totalSteps: updatedSteps.length,
          remainingSteps: remaining.map((s) => `${s.id}: ${s.title}`)
        };
      }

      if (action === 'complete_plan') {
        if (!existing) return { ok: true, note: 'No active plan to complete.' };
        const nextPlan: ExecutionPlan = {
          ...existing,
          steps: existing.steps.map((s) =>
            s.status === 'pending' || s.status === 'in_progress' ? { ...s, status: 'done' as const } : s
          ),
          status: 'completed',
          updatedAt: now
        };
        ctx.onPlanUpdate?.(nextPlan);
        return { planId: nextPlan.id, status: 'completed', totalSteps: nextPlan.steps.length };
      }

      return { error: `Unknown manage_task_plan action '${action}'.` };
    }

    default:
      return { error: `Unknown legal tool '${name}'.` };
  }
}
