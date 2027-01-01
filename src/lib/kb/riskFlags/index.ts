import type { LegalProject, LegalRiskAlert } from '../../types/legal';
import { DETERMINISTIC_LEGAL_RULES } from './legalRules';
import { stripNegatedClauses } from './negation';

export interface LegalRiskEvaluationInput {
  freeText: string;
  project?: LegalProject | null;
  isCloudOrExternalMcp?: boolean;
  source?: 'deterministic_prescreen' | 'ai_tool';
}

export interface LegalRiskEvaluationResult {
  criticalAlerts: LegalRiskAlert[];
  highRiskFlags: LegalRiskAlert[];
  advisories: LegalRiskAlert[];
  highestTier: 1 | 2 | 3 | null;
}

const PRIVILEGE_OR_PII_PATTERN =
  /\b(?:attorney[- ]client\s+privileg(?:e|ed)|privileged\s+(?:&|and)\s+confidential|attorney\s+work\s+product|\d{3}-\d{2}-\d{4})\b/i;

export function evaluateLegalRiskFlags(
  input: LegalRiskEvaluationInput
): LegalRiskEvaluationResult {
  const source = input.source ?? 'deterministic_prescreen';
  const rawText = (input.freeText ?? '').trim();
  const positiveText = stripNegatedClauses(rawText);

  const criticalAlerts: LegalRiskAlert[] = [];
  const highRiskFlags: LegalRiskAlert[] = [];
  const advisories: LegalRiskAlert[] = [];
  const seenIds = new Set<string>();

  for (const rule of DETERMINISTIC_LEGAL_RULES) {
    if (rule.pattern.test(positiveText)) {
      if (seenIds.has(rule.ruleId)) continue;
      seenIds.add(rule.ruleId);
      const alert: LegalRiskAlert = {
        ruleId: rule.ruleId,
        title: rule.title,
        tier: rule.tier,
        category: rule.category,
        reason: rule.reason,
        immediateAction: rule.immediateAction,
        kbArticleId: rule.kbArticleId,
        ruleRef: rule.ruleRef,
        source
      };
      if (rule.tier === 1) criticalAlerts.push(alert);
      else if (rule.tier === 2) highRiskFlags.push(alert);
      else advisories.push(alert);
    }
  }

  // Check active Project upcoming deadlines within <= 7 days (Tier 1) or <= 21 days (Tier 2)
  if (input.project?.deadlines?.length) {
    const nowMs = Date.now();
    for (const dl of input.project.deadlines) {
      if (dl.status === 'completed') continue;
      const dlMs = Date.parse(`${dl.date}T23:59:59Z`);
      if (!Number.isFinite(dlMs)) continue;
      const daysLeft = Math.ceil((dlMs - nowMs) / 86400000);
      if (daysLeft >= -3 && daysLeft <= 7) {
        const ruleId = `project-deadline-critical-${dl.id}`;
        if (!seenIds.has(ruleId)) {
          seenIds.add(ruleId);
          criticalAlerts.push({
            ruleId,
            title: `Imminent Matter Deadline: ${dl.label} (${dl.date})`,
            tier: 1,
            category: 'deadline',
            reason:
              daysLeft < 0
                ? `Project deadline "${dl.label}" passed ${Math.abs(daysLeft)} day(s) ago.`
                : `Project deadline "${dl.label}" is due in ${daysLeft} day(s).`,
            immediateAction:
              'Verify filing status immediately with licensed counsel and confirm local court rules/extensions.',
            kbArticleId: 'pleadings-rule12b6',
            source
          });
        }
      }
    }
  }

  // Non-blocking cloud privilege / PII exposure advisory
  if (input.isCloudOrExternalMcp && PRIVILEGE_OR_PII_PATTERN.test(rawText)) {
    advisories.push({
      ruleId: 'cloud-privilege-pii-advisory',
      title: 'Privilege / Sensitive PII Detected on External Provider',
      tier: 3,
      category: 'privilege_pii',
      reason:
        'Detected Attorney–Client Privilege markings or SSN-like PII while using a cloud AI provider or external MCP search.',
      immediateAction:
        'Verify your provider’s confidentiality/zero-retention terms to avoid privilege waiver, redact PII before external search queries, or switch to 100% local Ollama / WebLLM / Chrome Built-in AI.',
      kbArticleId: 'privilege-work-product-fre502',
      ruleRef: 'fre-502',
      source
    });
  }

  const allUrgent = [...criticalAlerts, ...highRiskFlags];
  const highestTier =
    criticalAlerts.length > 0
      ? 1
      : highRiskFlags.length > 0
        ? 2
        : advisories.length > 0
          ? 3
          : null;

  return {
    criticalAlerts,
    highRiskFlags,
    advisories,
    highestTier: allUrgent.length > 0 ? (criticalAlerts.length > 0 ? 1 : 2) : highestTier
  };
}

export function applyPreScreenSafetyFloor(
  evaluation: LegalRiskEvaluationResult,
  existingPreScreenAlerts?: LegalRiskAlert[]
): void {
  if (!existingPreScreenAlerts?.length) return;
  const existingIds = new Set([
    ...evaluation.criticalAlerts.map((a) => a.ruleId),
    ...evaluation.highRiskFlags.map((a) => a.ruleId),
    ...evaluation.advisories.map((a) => a.ruleId)
  ]);

  for (const alert of existingPreScreenAlerts) {
    if (existingIds.has(alert.ruleId)) continue;
    if (alert.tier === 1) evaluation.criticalAlerts.push(alert);
    else if (alert.tier === 2) evaluation.highRiskFlags.push(alert);
    else evaluation.advisories.push(alert);
  }

  if (evaluation.criticalAlerts.length > 0) evaluation.highestTier = 1;
  else if (evaluation.highRiskFlags.length > 0 && evaluation.highestTier !== 1) {
    evaluation.highestTier = 2;
  }
}
