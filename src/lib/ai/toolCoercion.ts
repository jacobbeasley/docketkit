/**
 * Defensive argument coercion for legal tool calls emitted by cloud & local LLMs
 * (handles stringified arrays, JSON strings, numeric strings, and boolean strings).
 */

export function coerceOptionalNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val.replace(/[$,%\s,]/g, ''));
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export function coerceOptionalBoolean(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const low = val.trim().toLowerCase();
    if (['true', 'yes', '1'].includes(low)) return true;
    if (['false', 'no', '0'].includes(low)) return false;
  }
  return undefined;
}

export function coerceStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v ?? '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    const trimmed = val.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((v) => String(v ?? '').trim()).filter(Boolean);
        }
      } catch {
        // Fall through to delimiter split
      }
    }
    return trimmed
      .split(/[;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function coerceCalculatorParams(val: unknown): Record<string, unknown> {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return val as Record<string, unknown>;
  }
  if (typeof val === 'string' && val.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(val);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }
  return {};
}
