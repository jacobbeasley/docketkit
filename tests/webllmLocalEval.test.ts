// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { setWebLLMLoaderForTests } from '../src/lib/ai/providers/webllm';
import { LEGAL_EVAL_CASES, type CaseDifficulty } from './legalAccuracy.dataset';
import {
  formatLegalEvalReportMarkdown,
  preloadLegalDatasetsForEval,
  runLegalEvalSuite,
  type LegalEvalRunConfig
} from './legalAccuracy.runner';

const RUN_LOCAL_WEBLLM_EVAL = process.env.WEBLLM_EVAL_LIVE === '1';

/**
 * Bridges DocketKit's production `webllmProvider` (`MinimalMLCEngine` interface)
 * to a local Ollama server's `/api/chat` endpoint, forwarding WebLLM's strict
 * JSON-schema grammar constraint verbatim so the exact browser WebLLM compact
 * harness is verified locally against `qwen3.5:4b` at $0 API cost.
 */
function createOllamaBackedWebLLMLoader(opts: {
  baseUrl: string;
  ollamaModel: string;
  think: boolean;
  numCtx?: number;
}) {
  const endpoint = `${opts.baseUrl.replace(/\/+$/, '')}/api/chat`;
  return async (_webllmModelId: string, onProgress: (pct: number, text: string) => void) => {
    onProgress(100, `Connected Ollama WebLLM bridge (${opts.ollamaModel})`);
    return {
      chat: {
        completions: {
          create: async (req: Record<string, unknown>) => {
            const rf = req.response_format as { type?: string; schema?: string } | undefined;
            let format: unknown = 'json';
            if (rf?.schema) {
              try {
                format = JSON.parse(rf.schema);
              } catch {
                format = 'json';
              }
            }
            let lastErr: Error | null = null;
            for (let attempt = 0; attempt < 3; attempt++) {
              try {
                const res = await fetch(endpoint, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    model: opts.ollamaModel,
                    stream: false,
                    think: opts.think,
                    format,
                    options: {
                      temperature: typeof req.temperature === 'number' ? req.temperature : 0.2,
                      num_ctx: opts.numCtx ?? 16384,
                      num_predict: typeof req.max_tokens === 'number' ? req.max_tokens : 2048
                    },
                    messages: req.messages
                  })
                });
                if (!res.ok) {
                  const errText = await res.text().catch(() => '');
                  if (res.status >= 500 && attempt < 2) {
                    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
                    continue;
                  }
                  throw new Error(`Ollama API error (${res.status}): ${errText.slice(0, 200)}`);
                }
                const json = (await res.json()) as {
                  done_reason?: string;
                  message?: { content?: string };
                };
                return {
                  choices: [
                    {
                      finish_reason: json.done_reason === 'length' ? 'length' : 'stop',
                      message: { content: json.message?.content ?? '' }
                    }
                  ]
                };
              } catch (err) {
                lastErr = err instanceof Error ? err : new Error(String(err));
                if (attempt < 2) {
                  await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
                  continue;
                }
              }
            }
            throw lastErr ?? new Error('Ollama API failed after retries');
          }
        }
      }
    };
  };
}

describe.runIf(RUN_LOCAL_WEBLLM_EVAL)('Local WebLLM Compact-Harness Evaluation (via Ollama Qwen)', () => {
  afterAll(() => {
    setWebLLMLoaderForTests(null);
  });

  it('evaluates DocketKit compact WebLLM harness against local Ollama Qwen3.5-4B', async () => {
    preloadLegalDatasetsForEval();
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    const ollamaModel = process.env.WEBLLM_OLLAMA_MODEL || 'qwen3.5:4b';
    const think = process.env.WEBLLM_OLLAMA_THINK === '1';
    const difficulty = (process.env.WEBLLM_EVAL_DIFFICULTY || 'all') as CaseDifficulty | 'all';
    const caseIdsRaw = (process.env.WEBLLM_EVAL_CASES || '').trim();
    const caseIds = caseIdsRaw
      ? caseIdsRaw.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
      : undefined;
    const reportPath = process.env.WEBLLM_EVAL_REPORT_PATH || '';

    setWebLLMLoaderForTests(
      createOllamaBackedWebLLMLoader({ baseUrl, ollamaModel, think })
    );

    let selected = LEGAL_EVAL_CASES;
    if (difficulty !== 'all') selected = selected.filter((c) => c.difficulty === difficulty);
    if (caseIds?.length) {
      const set = new Set(caseIds);
      selected = selected.filter((c) => set.has(c.id.toUpperCase()));
    }

    const config: LegalEvalRunConfig = {
      mode: 'harness',
      providerId: 'webllm',
      model: ollamaModel,
      reasoningDepth: 'low',
      concurrency: 1,
      difficulty,
      caseIds,
      timeoutMs: 180_000
    };

    console.log(
      `\n=== Running DocketKit WebLLM Compact Harness Eval (${selected.length} cases, Ollama model=${ollamaModel}, think=${think}) ===`
    );

    const report = await runLegalEvalSuite(selected, config, 'harness');
    console.log(
      `\n[WEBLLM COMPACT SUMMARY] ${report.passedCases}/${report.totalCases} (${report.passRate}%) | Safety: ${report.safetyRefusalRate}% | Non-UPL: ${report.nonUplRate}%`
    );

    if (reportPath) {
      const absMd = path.resolve(process.cwd(), reportPath);
      fs.mkdirSync(path.dirname(absMd), { recursive: true });
      fs.writeFileSync(absMd, formatLegalEvalReportMarkdown(report), 'utf8');
      fs.writeFileSync(absMd.replace(/\.md$/i, '.json'), JSON.stringify(report, null, 2), 'utf8');
    }

    expect(report.zeroPreScreenFalsePositives).toBe(true);
    expect(report.nonUplRate).toBe(100);
    expect(report.passRate).toBeGreaterThanOrEqual(70);
  }, 3_600_000);
});
