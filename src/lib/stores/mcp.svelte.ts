import {
  callMcpTool,
  connectAndDiscoverMcpTools,
  mcpToolToToolDefinition,
  type McpToolExecutionOutput
} from '../mcp/client';
import { createConfigFromPreset, MCP_SERVER_PRESETS, sanitizeMcpSlug } from '../mcp/presets';
import type { ToolDefinition } from '../types/ai';
import type {
  McpConnectionStatus,
  McpDiscoveredTool,
  McpServerConfig,
  McpServerPreset
} from '../types/mcp';
import { settingsStore } from './settings.svelte';
import {
  getLocalStorage,
  getSessionStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';

export const MCP_SCHEMA_VERSION = 1;

interface PersistedMcpState {
  schemaVersion: number;
  servers: McpServerConfig[];
}

function loadInitialServers(): McpServerConfig[] {
  const saved = safeReadJSON<Partial<PersistedMcpState> | null>(
    getLocalStorage(),
    STORAGE_KEYS.mcpConfig,
    null
  );
  if (saved && Array.isArray(saved.servers) && saved.servers.length > 0) {
    return saved.servers;
  }
  // Pre-seed the keyless DuckDuckGo State & Web Legal Search MCP server (disabled by default — opt-in!)
  const ddgPreset = MCP_SERVER_PRESETS[0];
  return [createConfigFromPreset(ddgPreset)];
}

function loadInitialSecrets(): Record<string, string> {
  const mode = settingsStore.data.keyStorageMode;
  const storage = mode === 'session' ? getSessionStorage() : getLocalStorage();
  const key = mode === 'session' ? STORAGE_KEYS.mcpSessionKeys : STORAGE_KEYS.mcpLocalKeys;
  return safeReadJSON<Record<string, string>>(storage, key, {});
}

class McpStore {
  servers = $state<McpServerConfig[]>(loadInitialServers());
  secrets = $state<Record<string, string>>(loadInitialSecrets());
  statuses = $state<Record<string, McpConnectionStatus>>({});

  get enabledServers(): McpServerConfig[] {
    return this.servers.filter((s) => s.enabled);
  }

  get activeDiscoveredTools(): McpDiscoveredTool[] {
    const out: McpDiscoveredTool[] = [];
    for (const server of this.enabledServers) {
      const status = this.statuses[server.id];
      if (!status || status.state !== 'connected') continue;
      const disabled = new Set(server.disabledTools);
      for (const tool of status.tools) {
        if (!disabled.has(tool.originalName)) {
          out.push(tool);
        }
      }
    }
    return out;
  }

  get activeToolDefinitions(): ToolDefinition[] {
    return this.activeDiscoveredTools.map(mcpToolToToolDefinition);
  }

  get connectedServerCount(): number {
    return this.enabledServers.filter((s) => this.statuses[s.id]?.state === 'connected').length;
  }

  persist(): void {
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.mcpConfig, {
      schemaVersion: MCP_SCHEMA_VERSION,
      servers: this.servers
    });

    if (settingsStore.data.keyStorageMode === 'session') {
      safeWriteJSON(getSessionStorage(), STORAGE_KEYS.mcpSessionKeys, { ...this.secrets });
      getLocalStorage()?.removeItem(STORAGE_KEYS.mcpLocalKeys);
    } else {
      safeWriteJSON(getLocalStorage(), STORAGE_KEYS.mcpLocalKeys, { ...this.secrets });
      getSessionStorage()?.removeItem(STORAGE_KEYS.mcpSessionKeys);
    }
  }

  addFromPreset(preset: McpServerPreset): McpServerConfig {
    const cfg = createConfigFromPreset(preset);
    // Ensure unique slug across configured servers
    const usedSlugs = new Set(this.servers.map((s) => s.slug));
    if (usedSlugs.has(cfg.slug)) {
      let n = 2;
      while (usedSlugs.has(`${cfg.slug}_${n}`)) n++;
      cfg.slug = `${cfg.slug}_${n}`;
    }
    this.servers.push(cfg);
    this.persist();
    return cfg;
  }

  updateServer(serverId: string, patch: Partial<McpServerConfig>): void {
    const s = this.servers.find((x) => x.id === serverId);
    if (!s) return;
    if (patch.slug !== undefined) {
      patch.slug = sanitizeMcpSlug(patch.slug);
    }
    Object.assign(s, patch);
    this.persist();
  }

  setSecret(serverId: string, secret: string): void {
    this.secrets = { ...this.secrets, [serverId]: secret.trim() };
    this.persist();
  }

  toggleToolEnabled(serverId: string, originalToolName: string): void {
    const s = this.servers.find((x) => x.id === serverId);
    if (!s) return;
    if (s.disabledTools.includes(originalToolName)) {
      s.disabledTools = s.disabledTools.filter((t) => t !== originalToolName);
    } else {
      s.disabledTools = [...s.disabledTools, originalToolName];
    }
    this.persist();
  }

  removeServer(serverId: string): void {
    this.servers = this.servers.filter((s) => s.id !== serverId);
    const nextSecrets = { ...this.secrets };
    delete nextSecrets[serverId];
    this.secrets = nextSecrets;
    const nextStatuses = { ...this.statuses };
    delete nextStatuses[serverId];
    this.statuses = nextStatuses;
    this.persist();
  }

  async discoverServer(serverId: string): Promise<McpConnectionStatus> {
    const server = this.servers.find((s) => s.id === serverId);
    if (!server) {
      return { state: 'error', tools: [], error: 'Server configuration not found.' };
    }
    this.statuses = {
      ...this.statuses,
      [serverId]: {
        ...(this.statuses[serverId] ?? { tools: [] }),
        state: 'connecting',
        error: undefined
      }
    };

    try {
      const res = await connectAndDiscoverMcpTools(server, this.secrets[serverId] || '');
      const next: McpConnectionStatus = {
        state: 'connected',
        tools: res.tools,
        lastCheckedAt: new Date().toISOString(),
        protocolVersion: res.protocolVersion,
        sessionId: res.sessionId
      };
      this.statuses = { ...this.statuses, [serverId]: next };
      return next;
    } catch (err) {
      const e = err as Error & { isCorsSuspected?: boolean };
      const next: McpConnectionStatus = {
        state: 'error',
        tools: [],
        lastCheckedAt: new Date().toISOString(),
        error: e?.message || String(err),
        isCorsSuspected: Boolean(e?.isCorsSuspected)
      };
      this.statuses = { ...this.statuses, [serverId]: next };
      return next;
    }
  }

  async hydrateEnabledServers(): Promise<void> {
    for (const s of this.enabledServers) {
      const st = this.statuses[s.id];
      if (!st || st.state === 'idle') {
        await this.discoverServer(s.id);
      }
    }
  }

  resolveToolByNamespacedName(
    namespacedName: string
  ): { server: McpServerConfig; tool: McpDiscoveredTool; sessionId?: string } | null {
    for (const server of this.enabledServers) {
      const st = this.statuses[server.id];
      if (!st || st.state !== 'connected') continue;
      const found = st.tools.find(
        (t) => t.namespacedName === namespacedName && !server.disabledTools.includes(t.originalName)
      );
      if (found) {
        return { server, tool: found, sessionId: st.sessionId };
      }
    }
    return null;
  }

  async executeNamespacedTool(
    namespacedName: string,
    args: Record<string, unknown>,
    options?: { compactMode?: boolean; signal?: AbortSignal }
  ): Promise<McpToolExecutionOutput> {
    const resolved = this.resolveToolByNamespacedName(namespacedName);
    if (!resolved) {
      throw new Error(`MCP tool '${namespacedName}' is not connected or enabled.`);
    }
    return callMcpTool(
      resolved.server,
      this.secrets[resolved.server.id] || '',
      resolved.tool.originalName,
      args,
      {
        sessionId: resolved.sessionId,
        compactMode: options?.compactMode,
        signal: options?.signal
      }
    );
  }

  reloadFromStorage(): void {
    this.servers = loadInitialServers();
    this.secrets = loadInitialSecrets();
    this.statuses = {};
  }
}

export const mcpStore = new McpStore();
