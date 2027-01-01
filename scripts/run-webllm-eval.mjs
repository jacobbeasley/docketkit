#!/usr/bin/env node
/**
 * Cross-platform runner for evaluating DocketKit's WebLLM compact JSON-envelope
 * harness locally via Ollama (`qwen3.5:4b` default — matches WebLLM's Qwen3.5-4B preset).
 *
 * Environment variables:
 *   OLLAMA_BASE_URL          http://127.0.0.1:11434 (default)
 *   WEBLLM_OLLAMA_MODEL      qwen3.5:4b (default)
 *   WEBLLM_OLLAMA_THINK      0 (default, fast JSON schema mode) | 1
 *   WEBLLM_EVAL_DIFFICULTY   all (default) | easy | medium | hard
 *   WEBLLM_EVAL_CASES        Optional comma-separated IDs (e.g., E02,E04,H01,H03,H10,H11,H14)
 *   WEBLLM_EVAL_REPORT_PATH  Optional path to save .md + .json report
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const env = {
  ...process.env,
  WEBLLM_EVAL_LIVE: '1'
};

const vitestBin = path.resolve(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs');
const res = spawnSync(process.execPath, [vitestBin, 'run', 'tests/webllmLocalEval.test.ts'], {
  stdio: 'inherit',
  env
});

process.exit(res.status ?? 1);
