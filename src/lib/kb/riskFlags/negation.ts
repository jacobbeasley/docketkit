/**
 * Negation-aware clause stripper for deterministic legal risk screening.
 * Prevents negated or explicitly absent risks (e.g., "no pending lawsuit",
 * "not arrested", "no personal guarantee", "liability is capped") from firing
 * false-positive Tier 1/2 alerts.
 */

const NEGATION_LEAD_REGEX =
  /\b(?:no|not|never|without|denies|denied|absent|none|free\s+of|neither|zero)\s+([^.;!\n,]{1,65})/gi;

export function stripNegatedClauses(text: string): string {
  if (!text) return '';
  return text
    .replace(/\bno\s+(?:active\s+)?(?:lawsuit|summons|subpoena|warrant|arrest|litigation|eviction|personal\s+guarantee|confession\s+of\s+judgment|uncapped\s+indemnit\w+|auto[- ]?renewal)\b/gi, ' ')
    .replace(/\b(?:liability\s+is\s+capped|subject\s+to\s+the\s+liability\s+cap|excludes?\s+consequential\s+damages|no\s+liability\s+for\s+consequential)\b/gi, ' ')
    .replace(NEGATION_LEAD_REGEX, (full, clause: string) => {
      // Preserve actual legal hazard phrases that BEGIN with "no" (e.g. "no cap on liability", "no limitation of liability", "no right to cure")
      if (/\b(?:cap\s+on\s+liability|limitation\s+of\s+liability|liability\s+cap|right\s+to\s+cure|notice\s+or\s+hearing)\b/i.test(clause)) {
        return full;
      }
      return ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}
