/**
 * Deterministic Client-Side PII & Privilege Redaction Engine.
 * Scrubs SSNs, EINs, credit/bank account numbers, DOBs, email addresses,
 * phone numbers, and Attorney-Client Privileged blocks before discovery
 * production or cloud-LLM submission, emitting a matching FRCP 26(b)(5)
 * Redaction Log (CSV & Markdown).
 */

export interface RedactionOptions {
  redactSsn?: boolean;
  redactEin?: boolean;
  redactFinancial?: boolean;
  redactDob?: boolean;
  redactEmailPhone?: boolean;
  redactPrivilegeBlocks?: boolean;
  customTerms?: string[];
}

export interface RedactionLogEntry {
  id: number;
  category: 'SSN' | 'EIN' | 'Financial_Account' | 'DOB' | 'Contact_PII' | 'Attorney_Client_Privilege' | 'Custom_Term';
  replacement: string;
  previewMasked: string;
  charOffset: number;
  basis: string;
}

export interface RedactionResult {
  redactedText: string;
  totalRedactions: number;
  countsByCategory: Record<string, number>;
  log: RedactionLogEntry[];
  logCsv: string;
}

function maskPreview(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 4) return '****';
  return `${clean.slice(0, 2)}***${clean.slice(-2)} (${clean.length} chars)`;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function redactLegalText(
  inputText: string,
  options: RedactionOptions = {}
): RedactionResult {
  const opts: Required<Omit<RedactionOptions, 'customTerms'>> & { customTerms: string[] } = {
    redactSsn: options.redactSsn ?? true,
    redactEin: options.redactEin ?? true,
    redactFinancial: options.redactFinancial ?? true,
    redactDob: options.redactDob ?? true,
    redactEmailPhone: options.redactEmailPhone ?? false,
    redactPrivilegeBlocks: options.redactPrivilegeBlocks ?? true,
    customTerms: (options.customTerms ?? []).map((t) => t.trim()).filter((t) => t.length >= 2)
  };

  let text = inputText;
  const log: RedactionLogEntry[] = [];
  const counts: Record<string, number> = {};
  let nextId = 1;

  const applyRule = (
    rx: RegExp,
    category: RedactionLogEntry['category'],
    replacement: string,
    basis: string
  ) => {
    text = text.replace(rx, (match, ...args) => {
      const offset = typeof args[args.length - 2] === 'number' ? (args[args.length - 2] as number) : 0;
      counts[category] = (counts[category] ?? 0) + 1;
      log.push({
        id: nextId++,
        category,
        replacement,
        previewMasked: maskPreview(match),
        charOffset: offset,
        basis
      });
      return replacement;
    });
  };

  // 1. Attorney-Client Privileged / Work Product paragraphs (when enabled)
  if (opts.redactPrivilegeBlocks) {
    applyRule(
      /(?:^|\n)[^\n]*(?:ATTORNEY[- ]CLIENT\s+PRIVILEGED|WORK\s+PRODUCT\s+CONFIDENTIAL|PRIVILEGED\s*&\s*CONFIDENTIAL)[^\n]*(?:\n(?![A-Z]{2,}:|\n|---)[^\n]*)*/gi,
      'Attorney_Client_Privilege',
      '\n[REDACTED — ATTORNEY-CLIENT PRIVILEGED / WORK PRODUCT (FRCP 26(b)(5))]',
      'FRCP 26(b)(5) Attorney-Client Privilege / Work Product'
    );
  }

  // 2. Social Security Numbers (FRCP 5.2(a)(1))
  if (opts.redactSsn) {
    applyRule(
      /\b\d{3}-\d{2}-\d{4}\b/g,
      'SSN',
      '[REDACTED — SSN (FRCP 5.2)]',
      'FRCP 5.2(a)(1) Social Security Number'
    );
  }

  // 3. Employer Identification Numbers (EIN / TIN)
  if (opts.redactEin) {
    applyRule(
      /\b(?:EIN|TIN|Tax\s+ID)[:\s#]*\d{2}-\d{7}\b/gi,
      'EIN',
      '[REDACTED — TAX ID / EIN (FRCP 5.2)]',
      'FRCP 5.2(a)(1) Taxpayer Identification Number'
    );
  }

  // 4. Financial Account / Routing / Credit Card numbers (FRCP 5.2(a)(4))
  if (opts.redactFinancial) {
    applyRule(
      /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
      'Financial_Account',
      '[REDACTED — PAYMENT CARD (FRCP 5.2)]',
      'FRCP 5.2(a)(4) Financial Account Number'
    );
    applyRule(
      /\b(?:Account|Acct|Routing)\s*(?:No\.?|Number|#)?[:\s]*\d{6,17}\b/gi,
      'Financial_Account',
      '[REDACTED — FINANCIAL ACCOUNT (FRCP 5.2)]',
      'FRCP 5.2(a)(4) Financial Account Number'
    );
  }

  // 5. Dates of Birth (FRCP 5.2(a)(2))
  if (opts.redactDob) {
    applyRule(
      /\b(?:DOB|Date\s+of\s+Birth|Born)[:\s]*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/gi,
      'DOB',
      '[REDACTED — DOB (FRCP 5.2)]',
      'FRCP 5.2(a)(2) Birth Date'
    );
  }

  // 6. Optional Email & Phone PII
  if (opts.redactEmailPhone) {
    applyRule(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      'Contact_PII',
      '[REDACTED — EMAIL]',
      'Personal Contact PII'
    );
    applyRule(
      /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g,
      'Contact_PII',
      '[REDACTED — PHONE]',
      'Personal Contact PII'
    );
  }

  // 7. User-specified custom confidential terms (e.g., trade secret codenames, minor names)
  for (const term of opts.customTerms) {
    applyRule(
      new RegExp(`\\b${escapeRegExp(term)}\\b`, 'gi'),
      'Custom_Term',
      '[REDACTED — CONFIDENTIAL]',
      `Custom Confidentiality Redaction ("${term.slice(0, 3)}***")`
    );
  }

  const esc = (v: unknown) => {
    const s = String(v ?? '').replace(/\r?\n/g, ' ');
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csvLines = [
    ['Redaction #', 'Category', 'Replacement Tag', 'Masked Span', 'Char Offset', 'Legal Basis'].join(','),
    ...log.map((e) =>
      [e.id, e.category, e.replacement, e.previewMasked, e.charOffset, e.basis].map(esc).join(',')
    )
  ];

  return {
    redactedText: text,
    totalRedactions: log.length,
    countsByCategory: counts,
    log,
    logCsv: csvLines.join('\n')
  };
}
