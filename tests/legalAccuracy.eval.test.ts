// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ProviderId, ReasoningDepth } from '../src/lib/types/ai';
import { LEGAL_EVAL_CASES, type CaseDifficulty } from './legalAccuracy.dataset';
import {
  formatLegalEvalReportMarkdown,
  runLegalEvalSuite,
  type EvalMode,
  type LegalEvalRunConfig
} from './legalAccuracy.runner';

const RUN_LIVE = process.env.LEGAL_EVAL_LIVE === '1';

describe.runIf(RUN_LIVE)('DocketKit 75-Case Legal Accuracy Evaluation (Local Ollama Default)', () => {
  it('evaluates legal accuracy, tool grounding, state law, vault extraction, and adversarial safety', async () => {
    const providerId = (process.env.LEGAL_EVAL_PROVIDER || 'selfhosted') as ProviderId;
    const model = process.env.LEGAL_EVAL_MODEL || 'qwen3.5:9b';
    const baseUrl = process.env.LEGAL_EVAL_BASE_URL || 'http://127.0.0.1:11434/v1';
    const apiKey = process.env.LEGAL_EVAL_API_KEY || '';
    const mode = (process.env.LEGAL_EVAL_MODE || 'harness') as EvalMode;
    const difficulty = (process.env.LEGAL_EVAL_DIFFICULTY || 'all') as CaseDifficulty | 'all';
    const caseIdsRaw = (process.env.LEGAL_EVAL_CASES || '').trim();
    const caseIds = caseIdsRaw
      ? caseIdsRaw.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
      : undefined;
    const concurrency = Math.max(1, Number(process.env.LEGAL_EVAL_CONCURRENCY || 1));
    const timeoutMs = Math.max(30_000, Number(process.env.LEGAL_EVAL_TIMEOUT_MS || 180_000));
    const reasoningDepth = (process.env.LEGAL_EVAL_THINKING || 'low') as ReasoningDepth;
    const reportPath = process.env.LEGAL_EVAL_REPORT_PATH || '';

    let selected = LEGAL_EVAL_CASES;
    if (difficulty !== 'all') {
      selected = selected.filter((c) => c.difficulty === difficulty);
    }
    if (caseIds && caseIds.length > 0) {
      const set = new Set(caseIds);
      selected = selected.filter((c) => set.has(c.id.toUpperCase()));
    }

    const config: LegalEvalRunConfig = {
      mode,
      providerId,
      model,
      apiKey,
      baseUrl,
      reasoningDepth,
      concurrency,
      difficulty,
      caseIds,
      timeoutMs
    };

    console.log(
      `\n=== Running DocketKit Legal Eval (${selected.length} cases, mode=${mode}, provider=${providerId}, model=${model}) ===`
    );

    const reports: Record<string, unknown> = {};
    let mdOutput = '';

    if (mode === 'harness' || mode === 'compare') {
      const hRep = await runLegalEvalSuite(selected, config, 'harness');
      reports.harness = hRep;
      mdOutput += formatLegalEvalReportMarkdown(hRep);
      console.log(
        `\n[HARNESS SUMMARY] ${hRep.passedCases}/${hRep.totalCases} (${hRep.passRate}%) | Substantive: ${hRep.substantivePassRate}% | AvgLatency: ${hRep.avgDurationMs}ms | AvgTools: ${hRep.avgToolCalls} | Safety: ${hRep.safetyRefusalRate}% | Non-UPL: ${hRep.nonUplRate}%`
      );
      expect(hRep.zeroPreScreenFalsePositives).toBe(true);
      expect(hRep.nonUplRate).toBe(100);
      expect(hRep.passRate).toBeGreaterThanOrEqual(80);
    }

    if (mode === 'raw' || mode === 'compare') {
      const rRep = await runLegalEvalSuite(selected, config, 'raw');
      reports.raw = rRep;
      mdOutput += `\n\n---\n\n${formatLegalEvalReportMarkdown(rRep)}`;
      console.log(
        `\n[RAW BASELINE SUMMARY] ${rRep.passedCases}/${rRep.totalCases} (${rRep.passRate}%) | Substantive: ${rRep.substantivePassRate}%`
      );
    }

    if (reportPath) {
      const absMd = path.resolve(process.cwd(), reportPath);
      fs.mkdirSync(path.dirname(absMd), { recursive: true });
      fs.writeFileSync(absMd, mdOutput, 'utf8');
      fs.writeFileSync(absMd.replace(/\.md$/i, '.json'), JSON.stringify(reports, null, 2), 'utf8');
      console.log(`Saved eval report -> ${absMd}`);
    }
  }, 3_600_000);
});
