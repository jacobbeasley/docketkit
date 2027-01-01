#!/usr/bin/env node
/**
 * Cross-platform runner for DocketKit's 50-case Legal Accuracy Evaluation Suite.
 * Defaults to local Ollama (`qwen3.5:9b`) at $0 cloud API spend.
 *
 * Env:
 *   LEGAL_EVAL_PROVIDER     selfhosted (default) | gemini | openai | anthropic | openrouter
 *   LEGAL_EVAL_MODEL        qwen3.5:9b (default)
 *   LEGAL_EVAL_BASE_URL     http://127.0.0.1:11434/v1 (default)
 *   LEGAL_EVAL_MODE         harness (default) | raw | compare
 *   LEGAL_EVAL_DIFFICULTY   all (default) | easy | medium | hard
 *   LEGAL_EVAL_CASES        Optional comma-separated IDs (e.g., E02,E03,H01,H02,H10,H11,H14,H15)
 *   LEGAL_EVAL_CONCURRENCY  1 (default for local GPU)
 *   LEGAL_EVAL_REPORT_PATH  Optional .md report path
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const cliModeArg = process.argv.find((a) => a.startsWith('--mode='));
const env = {
  ...process.env,
  LEGAL_EVAL_LIVE: '1',
  ...(cliModeArg ? { LEGAL_EVAL_MODE: cliModeArg.split('=')[1] } : {})
};

const vitestBin = path.resolve(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs');
const res = spawnSync(process.execPath, [vitestBin, 'run', 'tests/legalAccuracy.eval.test.ts'], {
  stdio: 'inherit',
  env
});

process.exit(res.status ?? 1);
