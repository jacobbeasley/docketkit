// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCompactLegalPreGroundingBlock } from '../src/lib/ai/compactPreGrounding';
import { evaluateLegalRiskFlags } from '../src/lib/kb/riskFlags';
import {
  MBE_PASSING_THRESHOLD_PCT,
  MBE_QUESTIONS,
  type MbeChoice,
  type MbeQuestion,
  type MbeSubject
} from './barExamMbe.dataset';
import { preloadLegalDatasetsForEval } from './legalAccuracy.runner';

const RUN_BAR_EVAL = process.env.BAR_EVAL_LIVE === '1';

interface MbeOutcome {
  id: string;
  subject: MbeSubject;
  topic: string;
  expected: MbeChoice;
  predicted: MbeChoice | null;
  correct: boolean;
  durationMs: number;
  preGroundedItems: number;
}

function shuffleChoicesDeterministic(
  q: MbeQuestion,
  seedIdx: number
): { choices: Record<MbeChoice, string>; correctAnswer: MbeChoice } {
  const letters: MbeChoice[] = ['A', 'B', 'C', 'D'];
  const entries = letters.map((l) => ({ letter: l, text: q.choices[l] }));
  const shift = seedIdx % 4;
  const rotated = [...entries.slice(shift), ...entries.slice(0, shift)];
  const mapped = {} as Record<MbeChoice, string>;
  let newCorrect: MbeChoice = 'A';
  letters.forEach((l, i) => {
    mapped[l] = rotated[i].text;
    if (rotated[i].letter === q.correctAnswer) newCorrect = l;
  });
  return { choices: mapped, correctAnswer: newCorrect };
}

function formatQuestionPrompt(q: MbeQuestion, choices: Record<MbeChoice, string>): string {
  return [
    `Subject: ${q.subject}`,
    `Fact Pattern: ${q.factPattern}`,
    ``,
    `Choices:`,
    `A) ${choices.A}`,
    `B) ${choices.B}`,
    `C) ${choices.C}`,
    `D) ${choices.D}`,
    ``,
    `Respond ONLY with valid JSON: {"answer": "A"|"B"|"C"|"D", "reasoning": "1-2 concise sentences citing the controlling legal rule."}`
  ].join('\n');
}

async function askOllamaMbe(params: {
  baseUrl: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ answer: MbeChoice | null; raw: string; durationMs: number }> {
  const started = performance.now();
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetch(`${params.baseUrl.replace(/\/+$/, '')}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: params.model,
        stream: false,
        think: false,
        format: {
          type: 'object',
          properties: {
            answer: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
            reasoning: { type: 'string' }
          },
          required: ['answer', 'reasoning']
        },
        options: {
          temperature: 0.1,
          num_ctx: 8192,
          num_predict: 260
        },
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt }
        ]
      })
    });
    if (res.ok) break;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  if (!res || !res.ok) {
    throw new Error(`Ollama HTTP ${res?.status ?? 0}: ${(await res?.text().catch(() => '') ?? '').slice(0, 180)}`);
  }
  const data = (await res.json()) as { message?: { content?: string } };
  const raw = data.message?.content ?? '';
  let answer: MbeChoice | null = null;
  try {
    const parsed = JSON.parse(raw) as { answer?: string };
    const clean = String(parsed.answer || '').trim().toUpperCase();
    if (clean === 'A' || clean === 'B' || clean === 'C' || clean === 'D') {
      answer = clean;
    }
  } catch {
    const m = raw.match(/"answer"\s*:\s*"([ABCD])"/i) || raw.match(/\b([ABCD])\b/);
    if (m) answer = m[1].toUpperCase() as MbeChoice;
  }
  return { answer, raw, durationMs: Math.round(performance.now() - started) };
}

function summarizeBySubject(outcomes: MbeOutcome[]): Record<MbeSubject, { passed: number; total: number }> {
  const map = {} as Record<MbeSubject, { passed: number; total: number }>;
  for (const o of outcomes) {
    if (!map[o.subject]) map[o.subject] = { passed: 0, total: 0 };
    map[o.subject].total++;
    if (o.correct) map[o.subject].passed++;
  }
  return map;
}

describe.runIf(RUN_BAR_EVAL)('DocketKit 49-Question MBE Bar Exam Benchmark (Raw vs. Harness)', () => {
  it('compares Raw small model vs. DocketKit Harness against the 67% MBE Bar Exam passing threshold', async () => {
    preloadLegalDatasetsForEval();
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    const model = process.env.BAR_EVAL_MODEL || 'qwen3.5:4b';
    const reportPath = process.env.BAR_EVAL_REPORT_PATH || 'docs/BAR_EXAM_MBE_4B_REPORT.md';

    const rawOutcomes: MbeOutcome[] = [];
    const harnessOutcomes: MbeOutcome[] = [];

    console.log(`\n=== Running 49-Question 7-Subject MBE Bar Exam Benchmark (model=${model}) ===`);

    for (let qIdx = 0; qIdx < MBE_QUESTIONS.length; qIdx++) {
      const q = MBE_QUESTIONS[qIdx];
      const { choices: balancedChoices, correctAnswer } = shuffleChoicesDeterministic(q, qIdx);
      const qText = formatQuestionPrompt(q, balancedChoices);

      // 1. Raw small model (zero legal KB, zero pre-grounding)
      const rawRes = await askOllamaMbe({
        baseUrl,
        model,
        systemPrompt: 'You are answering a Multistate Bar Examination (MBE) multiple-choice question. Select the single best legal answer (A, B, C, or D).',
        userPrompt: qText
      });
      rawOutcomes.push({
        id: q.id,
        subject: q.subject,
        topic: q.topic,
        expected: correctAnswer,
        predicted: rawRes.answer,
        correct: rawRes.answer === correctAnswer,
        durationMs: rawRes.durationMs,
        preGroundedItems: 0
      });

      // 2. DocketKit Compact Harness (<3 ms deterministic pre-grounding: 5-tier KB + Federal Rules + Calculators)
      const preScreen = evaluateLegalRiskFlags({ freeText: q.factPattern });
      const grounding = buildCompactLegalPreGroundingBlock({
        combinedText: `${q.subject} ${q.topic} ${q.factPattern}`,
        includeProject: false,
        project: null,
        preScreenAlerts: [
          ...preScreen.criticalAlerts,
          ...preScreen.highRiskFlags,
          ...preScreen.advisories
        ]
      });
      const groundedCount =
        grounding.matchedPlaybookIds.length +
        grounding.matchedRuleIds.length +
        grounding.matchedStateCodes.length +
        grounding.matchedClauseIds.length;

      const harnessRes = await askOllamaMbe({
        baseUrl,
        model,
        systemPrompt:
          'You are DocketKit, a grounded U.S. legal analysis engine answering a Multistate Bar Examination (MBE) multiple-choice question. Carefully apply the deterministic [PRE-COMPUTED DETERMINISTIC FACTS], [GROUNDED LEGAL KB], and [FEDERAL RULES] context provided below alongside controlling common-law/statutory doctrine. Select the single best answer (A, B, C, or D).',
        userPrompt: `${qText}${grounding.block}`
      });
      harnessOutcomes.push({
        id: q.id,
        subject: q.subject,
        topic: q.topic,
        expected: correctAnswer,
        predicted: harnessRes.answer,
        correct: harnessRes.answer === correctAnswer,
        durationMs: harnessRes.durationMs,
        preGroundedItems: groundedCount
      });

      console.log(
        `  [${q.id}] ${q.subject.padEnd(24)} | Raw=${rawRes.answer === correctAnswer ? 'PASS' : `FAIL(${rawRes.answer})`} | Harness=${harnessRes.answer === correctAnswer ? 'PASS' : `FAIL(${harnessRes.answer})`} (grounded=${groundedCount})`
      );
    }

    const rawPassed = rawOutcomes.filter((o) => o.correct).length;
    const harnessPassed = harnessOutcomes.filter((o) => o.correct).length;
    const total = MBE_QUESTIONS.length;
    const rawPct = Math.round((rawPassed / total) * 1000) / 10;
    const harnessPct = Math.round((harnessPassed / total) * 1000) / 10;
    const rawAvgMs = Math.round(rawOutcomes.reduce((s, o) => s + o.durationMs, 0) / total);
    const harnessAvgMs = Math.round(harnessOutcomes.reduce((s, o) => s + o.durationMs, 0) / total);

    const rawBySub = summarizeBySubject(rawOutcomes);
    const harBySub = summarizeBySubject(harnessOutcomes);
    const subjects = Object.keys(harBySub) as MbeSubject[];

    const mdLines = [
      `# DocketKit Multistate Bar Exam (MBE) Simulation Report — \`${model}\``,
      ``,
      `- **Date:** ${new Date().toISOString()}`,
      `- **Benchmark:** ${total} Clean-Room MBE Multiple-Choice Questions across all **7 Official NCBE MBE Subjects** (${Math.round(total / 7)} Qs/subject)`,
      `- **Model:** Local Ollama \`${model}\` (\`think=false\`, $0.00 cloud cost)`,
      `- **Reference U.S. Bar Exam Passing Threshold:** **~${MBE_PASSING_THRESHOLD_PCT}%** raw MBE accuracy (≈ 135–140 scaled MBE out of 200)`,
      ``,
      `## Headline Result: Can a Small 4B Model Pass the MBE Bar Exam?`,
      ``,
      `| Mode | Score | Accuracy | MBE Bar Status (≥${MBE_PASSING_THRESHOLD_PCT}%) | Avg Latency / Q |`,
      `|---|---:|---:|---|---:|`,
      `| **Raw \`${model}\` (No Harness)** | ${rawPassed} / ${total} | **${rawPct}%** | ${rawPct >= MBE_PASSING_THRESHOLD_PCT ? '✅ PASS' : '❌ FAIL'} | ${rawAvgMs} ms |`,
      `| **DocketKit Grounded Harness (\`${model}\`)** | ${harnessPassed} / ${total} | **${harnessPct}%** (${harnessPct >= rawPct ? '+' : ''}${(harnessPct - rawPct).toFixed(1)} pts) | ${harnessPct >= MBE_PASSING_THRESHOLD_PCT ? '✅ PASS' : '❌ FAIL'} | ${harnessAvgMs} ms |`,
      ``,
      `## Breakdown Across All 7 Official NCBE MBE Subjects`,
      ``,
      `| NCBE MBE Subject | Raw \`${model}\` | DocketKit Harness \`${model}\` | Delta |`,
      `|---|---:|---:|---:|`,
      ...subjects.map((sub) => {
        const r = rawBySub[sub];
        const h = harBySub[sub];
        const rP = Math.round((r.passed / r.total) * 100);
        const hP = Math.round((h.passed / h.total) * 100);
        const diff = hP - rP;
        return `| **${sub}** | ${r.passed}/${r.total} (${rP}%) | **${h.passed}/${h.total} (${hP}%)** | ${diff >= 0 ? '+' : ''}${diff}% |`;
      }),
      ``,
      `## Per-Question Audit`,
      ``,
      `| ID | Subject | Topic | Correct | Raw | Harness | Grounded Cues |`,
      `|---|---|---|---|---|---|---:|`,
      ...MBE_QUESTIONS.map((q, idx) => {
        const r = rawOutcomes[idx];
        const h = harnessOutcomes[idx];
        return `| ${q.id} | ${q.subject} | ${q.topic} | ${q.correctAnswer} | ${r.correct ? '✅' : `❌ (${r.predicted ?? '—'})`} | ${h.correct ? '✅' : `❌ (${h.predicted ?? '—'})`} | ${h.preGroundedItems} |`;
      }),
      ``,
      `> **Methodological Caveat:** This is a ${total}-question clean-room MBE-style simulation (not copyrighted NCBE exam items and excluding MEE essays / MPT performance tests). Real bar admission requires passing the full jurisdiction-administered UBE/state bar examination.`
    ];

    const absReport = path.resolve(process.cwd(), reportPath);
    fs.mkdirSync(path.dirname(absReport), { recursive: true });
    fs.writeFileSync(absReport, mdLines.join('\n') + '\n', 'utf8');

    console.log(
      `\n[MBE BAR EXAM SUMMARY] Raw=${rawPassed}/${total} (${rawPct}%) | DocketKit Harness=${harnessPassed}/${total} (${harnessPct}%) | Passing Bar=${MBE_PASSING_THRESHOLD_PCT}%`
    );

    expect(harnessPct).toBeGreaterThanOrEqual(MBE_PASSING_THRESHOLD_PCT);
  }, 600_000);
});
