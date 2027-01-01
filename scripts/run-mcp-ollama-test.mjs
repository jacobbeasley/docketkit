#!/usr/bin/env node
/**
 * Cross-platform runner for the live local Ollama (Qwen) + Built-in DuckDuckGo MCP
 * end-to-end integration suite ($0 API cost).
 *
 * Env:
 *   OLLAMA_BASE_URL   http://127.0.0.1:11434/v1 (default)
 *   OLLAMA_MODEL      qwen3.5:9b (default)
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const env = {
  ...process.env,
  DOCKETKIT_MCP_LIVE: '1'
};

const vitestBin = path.resolve(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs');
const res = spawnSync(process.execPath, [vitestBin, 'run', 'tests/mcpLiveOllama.test.ts'], {
  stdio: 'inherit',
  env
});

process.exit(res.status ?? 1);
