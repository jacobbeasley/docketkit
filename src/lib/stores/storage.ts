/**
 * Origin-safe namespaced storage helpers for GitHub Pages (username.github.io/docketkit/).
 * Every key is strictly prefixed with `docketkit_v1_` so DocketKit never collides
 * with TriageKit or any other repository hosted under the same GitHub Pages domain.
 */

export const STORAGE_PREFIX = 'docketkit_v1_';
export const VAULT_DB_NAME = 'docketkit_v1_db';

export const STORAGE_KEYS = {
  consent: `${STORAGE_PREFIX}consent`,
  onboarding: `${STORAGE_PREFIX}onboarding`,
  theme: `${STORAGE_PREFIX}theme`,
  settings: `${STORAGE_PREFIX}settings`,
  sessionKeys: `${STORAGE_PREFIX}session_keys`,
  mcpConfig: `${STORAGE_PREFIX}mcp_config`,
  mcpLocalKeys: `${STORAGE_PREFIX}mcp_keys`,
  mcpSessionKeys: `${STORAGE_PREFIX}mcp_session_keys`,
  projects: `${STORAGE_PREFIX}projects`,
  sessions: `${STORAGE_PREFIX}sessions`
} as const;

export function safeReadJSON<T>(
  storage: Storage | undefined,
  key: string,
  fallback: T
): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON(
  storage: Storage | undefined,
  key: string,
  value: unknown
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getLocalStorage(): Storage | undefined {
  return typeof window !== 'undefined' ? window.localStorage : undefined;
}

export function getSessionStorage(): Storage | undefined {
  return typeof window !== 'undefined' ? window.sessionStorage : undefined;
}

/**
 * Selectively wipes ONLY DocketKit keys (`docketkit_v1_*`) and optionally
 * the DocketKit IndexedDB Vault (`docketkit_v1_db`), preserving any other
 * GitHub Pages apps hosted on the same origin.
 */
export function wipeDocketKitStorage(): { removedLocal: number; removedSession: number } {
  let removedLocal = 0;
  let removedSession = 0;

  const ls = getLocalStorage();
  if (ls) {
    const keysToRemove: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      ls.removeItem(k);
      removedLocal++;
    }
  }

  const ss = getSessionStorage();
  if (ss) {
    const keysToRemove: string[] = [];
    for (let i = 0; i < ss.length; i++) {
      const k = ss.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      ss.removeItem(k);
      removedSession++;
    }
  }

  if (typeof indexedDB !== 'undefined') {
    try {
      indexedDB.deleteDatabase(VAULT_DB_NAME);
    } catch {
      // Ignore deletion errors in restricted environments
    }
  }

  return { removedLocal, removedSession };
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
