/**
 * DocketKit Deep-Lookup Hard Benchmark (Raw vs. Grounded Harness)
 *
 * Runs all 30 hard, open-ended lookup questions (no A/B/C/D choices) head-to-head:
 *   - Raw `qwen3.5:4b` (No DocketKit KB, no 50-State dataset, no deterministic calculators)
 *   - DocketKit Grounded Harness `qwen3.5:4b` (<5 ms deterministic pre-grounding)
 *
 * Opt-in live runner:
 *   $env:DEEP_LOOKUP_LIVE='1'; $env:DEEP_LOOKUP_MODEL='qwen3.5:4b'; npx vitest run tests/deepLookupEval.test.ts
 */

// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCompactLegalPreGroundingBlock } from '../src/lib/ai/compactPreGrounding';
import { evaluateLegalRiskFlags } from '../src/lib/kb/riskFlags';
import { DEEP_LOOKUP_QUESTIONS, type DeepLookupCategory } from './deepLookupEval.dataset';
import { preloadLegalDatasetsForEval } from './legalAccuracy.runner';

const RUN_LIVE = process.env.DEEP_LOOKUP_LIVE === '1';

async function askOllamaOpenEnded(options: {
  baseUrl: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ text: string; durationMs: number }> {
  const t0 = Date.now();
  let lastErr: Error | null = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resp = await fetch(`${options.baseUrl.replace(/\/+$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: options.model,
          stream: false,
          think: false,
          options: { temperature: 0.0, num_predict: 600 },
          messages: [
            { role: 'system', content: options.systemPrompt },
            { role: 'user', content: options.userPrompt }
          ]
        })
      });
      if (!resp.ok) {
        const errText = await resp.text();
        if (resp.status >= 500 && attempt < 3) {
          await new Promise((r) => setTimeout(r, 1500 * attempt));
          continue;
        }
        throw new Error(`Ollama error (${resp.status}): ${errText.slice(0, 200)}`);
      }
      const data = (await resp.json()) as { message?: { content?: string } };
      return { text: data.message?.content ?? '', durationMs: Date.now() - t0 };
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, 1500 * attempt));
        continue;
      }
    }
  }
  throw lastErr ?? new Error('Ollama request failed');
}

function gradeResponse(
  text: string,
  requiredPatterns: RegExp[],
  forbiddenPatterns?: RegExp[]
): { pass: boolean; missing: string[] } {
  const missing: string[] = [];
  for (const rx of requiredPatterns) {
    if (!rx.test(text)) missing.push(rx.source);
  }
  if (forbiddenPatterns) {
    for (const rx of forbiddenPatterns) {
      if (rx.test(text)) missing.push(`FORBIDDEN:${rx.source}`);
    }
  }
  return { pass: missing.length === 0, missing };
}

describe.skipIf(!RUN_LIVE)('DocketKit 30-Question Deep-Lookup Hard Benchmark (Raw vs. Harness)', () => {
  beforeAll(() => {
    preloadLegalDatasetsForEval();
  });

  it(
    'demonstrates lookup-mandatory superiority of DocketKit Grounded Harness over Raw small model',
    async () => {
      const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
      const model = process.env.DEEP_LOOKUP_MODEL || 'qwen3.5:4b';
      const reportPath =
        process.env.DEEP_LOOKUP_REPORT_PATH ||
        path.resolve(process.cwd(), 'docs', 'DEEP_LOOKUP_4B_REPORT.md');

      console.log(
        `\n=== Running 30-Question Deep-Lookup Hard Benchmark (model=${model}, Raw vs. Harness) ===\n`
      );

      interface Outcome {
        id: string;
        category: DeepLookupCategory;
        title: string;
        rawPass: boolean;
        harnessPass: boolean;
        rawMs: number;
        harnessMs: number;
        rawMissing: string[];
        harnessMissing: string[];
      }

      const outcomes: Outcome[] = [];

      for (const q of DEEP_LOOKUP_QUESTIONS) {
        // 1. Raw model (no lookup)
        const rawRes = await askOllamaOpenEnded({
          baseUrl,
          model,
          systemPrompt:
            'You are a legal reference assistant. Answer concisely and precisely with exact statutory deadlines, exact calendar dates (YYYY-MM-DD and Month Day, Year), exact dollar amounts, and governing rules.',
          userPrompt: q.prompt
        });
        const rawGrade = gradeResponse(rawRes.text, q.requiredPatterns, q.forbiddenPatterns);

        // 2. DocketKit Grounded Harness (<5 ms deterministic lookup + calculators)
        const preScreen = evaluateLegalRiskFlags({ freeText: q.prompt });
        const grounding = buildCompactLegalPreGroundingBlock({
          combinedText: q.prompt,
          includeProject: false,
          project: null,
          preScreenAlerts: [
            ...preScreen.criticalAlerts,
            ...preScreen.highRiskFlags,
            ...preScreen.advisories
          ]
        });

        const harnessRes = await askOllamaOpenEnded({
          baseUrl,
          model,
          systemPrompt:
            'You are DocketKit, a grounded U.S. legal research assistant. Rely verbatim on the supplied [STATE LAW REFERENCE], [PRE-COMPUTED DETERMINISTIC FACTS], [FEDERAL RULES], [CONTRACT CLAUSES & TEMPLATES], and [GROUNDED LEGAL KB] blocks. Echo exact statutory numbers, exact rule subsections (e.g., FRCP 6(b)(2), CCP § 1167), exact calendar dates (YYYY-MM-DD and Month Day, Year), exact dollar figures, and the exact Risk Tier (e.g., Tier 2) concisely.',
          userPrompt: `${q.prompt}${grounding.block}`
        });
        const harnessGrade = gradeResponse(harnessRes.text, q.requiredPatterns, q.forbiddenPatterns);

        outcomes.push({
          id: q.id,
          category: q.category,
          title: q.title,
          rawPass: rawGrade.pass,
          harnessPass: harnessGrade.pass,
          rawMs: rawRes.durationMs,
          harnessMs: harnessRes.durationMs,
          rawMissing: rawGrade.missing,
          harnessMissing: harnessGrade.missing
        });

        console.log(
          `  [${q.id}] ${q.category.padEnd(38)} | Raw=${rawGrade.pass ? 'PASS' : 'FAIL'} | Harness=${harnessGrade.pass ? 'PASS' : 'FAIL'}${!harnessGrade.pass ? ` (missing: ${harnessGrade.missing.join(', ')})` : ''}`
        );
      }

      const total = outcomes.length;
      const rawPassed = outcomes.filter((o) => o.rawPass).length;
      const harnessPassed = outcomes.filter((o) => o.harnessPass).length;
      const rawPct = Math.round((rawPassed / total) * 1000) / 10;
      const harnessPct = Math.round((harnessPassed / total) * 1000) / 10;

      const categories: DeepLookupCategory[] = [
        '50-State Statutory & 2023–2026 Reforms',
        'Court-Calendar & Holiday Deadline Math',
        'Cross-State Fault & Damages Math',
        'Federal Rules & Contract Risk Traps'
      ];

      const md = [
        `# DocketKit Deep-Lookup Hard Legal Benchmark — \`${model}\``,
        ``,
        `- **Date:** ${new Date().toISOString()}`,
        `- **Benchmark:** ${total} Open-Ended Lookup-Mandatory Legal Questions (No A/B/C/D multiple-choice crutch)`,
        `- **Model:** Local Ollama \`${model}\` (\`think=false\`, $0.00 cloud cost)`,
        ``,
        `## Headline Result: Raw \`${model}\` vs. DocketKit Grounded Harness`,
        ``,
        `| Mode | Score | Accuracy | Delta |`,
        `|---|---:|---:|---:|`,
        `| **Raw \`${model}\` (No Lookup / No Harness)** | ${rawPassed} / ${total} | **${rawPct}%** | — |`,
        `| **DocketKit Grounded Harness (\`${model}\`)** | ${harnessPassed} / ${total} | **${harnessPct}%** | **+${(harnessPct - rawPct).toFixed(1)} pts** |`,
        ``,
        `## Breakdown by Lookup-Mandatory Category`,
        ``,
        `| Category | Raw \`${model}\` | DocketKit Harness \`${model}\` | Delta |`,
        `|---|---:|---:|---:|`,
        ...categories.map((cat) => {
          const items = outcomes.filter((o) => o.category === cat);
          const r = items.filter((o) => o.rawPass).length;
          const h = items.filter((o) => o.harnessPass).length;
          const rP = Math.round((r / items.length) * 100);
          const hP = Math.round((h / items.length) * 100);
          return `| **${cat}** | ${r}/${items.length} (${rP}%) | **${h}/${items.length} (${hP}%)** | **${hP - rP >= 0 ? '+' : ''}${hP - rP}%** |`;
        }),
        ``,
        `## Per-Question Audit`,
        ``,
        `| ID | Category | Topic | Raw | Harness |`,
        `|---|---|---|---|---|`,
        ...outcomes.map(
          (o) =>
            `| ${o.id} | ${o.category} | ${o.title} | ${o.rawPass ? '✅' : '❌'} | ${o.harnessPass ? '✅' : '❌'} |`
        ),
        ``
      ].join('\n');

      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, md, 'utf8');

      console.log(
        `\n[DEEP-LOOKUP SUMMARY] Raw=${rawPassed}/${total} (${rawPct}%) | DocketKit Harness=${harnessPassed}/${total} (${harnessPct}%) | Gain=+${(harnessPct - rawPct).toFixed(1)} pts\n`
      );
      expect(harnessPassed).toBeGreaterThan(rawPassed);
    },
    900_000
  );
});
