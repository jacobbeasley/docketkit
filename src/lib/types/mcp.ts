export type McpTransport = 'streamable_http' | 'sse_legacy';
export type McpAuthType = 'none' | 'bearer' | 'header' | 'query_param';
export type McpApprovalMode = 'ask_before_call' | 'auto';

export interface McpServerConfig {
  id: string;
  name: string;
  slug: string;
  presetId?: string;
  enabled: boolean;
  transport: McpTransport;
  url: string;
  authType: McpAuthType;
  authHeaderName?: string;
  authParamName?: string;
  approvalMode: McpApprovalMode;
  timeoutMs: number;
  disabledTools: string[];
  description?: string;
}

export interface McpDiscoveredTool {
  serverId: string;
  serverSlug: string;
  serverName: string;
  originalName: string;
  namespacedName: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface McpConnectionStatus {
  state: 'idle' | 'connecting' | 'connected' | 'error';
  tools: McpDiscoveredTool[];
  lastCheckedAt?: string;
  error?: string;
  isCorsSuspected?: boolean;
  protocolVersion?: string;
  sessionId?: string;
}

export interface McpServerPreset {
  id: string;
  name: string;
  slug: string;
  badge: string;
  description: string;
  defaultUrl: string;
  transport: McpTransport;
  authType: McpAuthType;
  authHeaderName?: string;
  authParamName?: string;
  keyUrl?: string;
  keyUrlLabel?: string;
  keyPlaceholder?: string;
  requiresBridge?: boolean;
  bridgeNote?: string;
}

export interface McpCallApprovalRequest {
  id: string;
  serverId: string;
  serverName: string;
  toolName: string;
  namespacedName: string;
  arguments: Record<string, unknown>;
}
