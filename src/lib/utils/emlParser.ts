/**
 * Zero-dependency RFC 5322 `.eml` Email Parser for Legal Discovery & Privilege Screening.
 * Extracts From, To, Cc, Date, Subject, Message-ID, decodes multipart MIME bodies
 * (text/plain & stripped HTML fallback, quoted-printable & base64), and auto-generates
 * a suggested FRCP 26(b)(5) Privilege Log entry when legal counsel or privilege markers appear.
 */

export interface ParsedEmlResult {
  from: string;
  to: string;
  cc: string;
  date: string;
  subject: string;
  messageId: string;
  bodyText: string;
  formattedText: string;
  likelyPrivileged: boolean;
  suggestedPrivilegeClaim?: 'attorney_client' | 'work_product';
  suggestedPrivilegeBasis?: string;
}

function decodeQuotedPrintable(input: string): string {
  return input
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-Fa-f]{2})/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : _;
    });
}

function decodeBase64Safe(input: string): string {
  try {
    const clean = input.replace(/\s+/g, '');
    if (typeof atob === 'function') {
      const bin = atob(clean);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    }
    return input;
  } catch {
    return input;
  }
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|tr|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function parseHeaderBlock(rawHeaders: string): Record<string, string> {
  // Unfold RFC 5322 folded continuation lines
  const unfolded = rawHeaders.replace(/\r?\n[ \t]+/g, ' ');
  const headers: Record<string, string> = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (!headers[key]) headers[key] = val;
  }
  return headers;
}

function extractBodyFromPart(partHeaders: Record<string, string>, rawBody: string): string {
  const enc = (partHeaders['content-transfer-encoding'] || '').toLowerCase();
  let decoded = rawBody;
  if (enc.includes('quoted-printable')) decoded = decodeQuotedPrintable(rawBody);
  else if (enc.includes('base64')) decoded = decodeBase64Safe(rawBody);

  const ct = (partHeaders['content-type'] || '').toLowerCase();
  if (ct.includes('text/html')) return stripHtmlTags(decoded);
  return decoded.trim();
}

export function parseEmlContent(rawEml: string): ParsedEmlResult {
  const normalized = rawEml.replace(/\r\n/g, '\n');
  const sepIdx = normalized.indexOf('\n\n');
  const headerPart = sepIdx >= 0 ? normalized.slice(0, sepIdx) : normalized;
  const bodyPart = sepIdx >= 0 ? normalized.slice(sepIdx + 2) : '';

  const headers = parseHeaderBlock(headerPart);
  const contentType = headers['content-type'] || '';
  const boundaryMatch = contentType.match(/boundary="?([^";\s]+)"?/i);

  let bodyText = '';
  if (boundaryMatch) {
    const boundary = boundaryMatch[1];
    const chunks = bodyPart.split(`--${boundary}`);
    let plainFallback = '';
    let htmlFallback = '';
    for (const chunk of chunks) {
      const trimmed = chunk.trim();
      if (!trimmed || trimmed === '--') continue;
      const pSep = trimmed.indexOf('\n\n');
      if (pSep < 0) continue;
      const pHeaders = parseHeaderBlock(trimmed.slice(0, pSep));
      const pBody = trimmed.slice(pSep + 2).replace(/\n--$/, '');
      const pCt = (pHeaders['content-type'] || '').toLowerCase();
      if (pCt.includes('text/plain') && !plainFallback) {
        plainFallback = extractBodyFromPart(pHeaders, pBody);
      } else if (pCt.includes('text/html') && !htmlFallback) {
        htmlFallback = extractBodyFromPart(pHeaders, pBody);
      }
    }
    bodyText = plainFallback || htmlFallback || bodyPart.trim();
  } else {
    bodyText = extractBodyFromPart(headers, bodyPart);
  }

  const from = headers['from'] || '';
  const to = headers['to'] || '';
  const cc = headers['cc'] || '';
  const date = headers['date'] || '';
  const subject = headers['subject'] || '(No Subject)';
  const messageId = headers['message-id'] || '';

  const combined = `${from} ${to} ${cc} ${subject} ${bodyText}`;
  const hasCounsel = /\b(esq\.?|llp|general\s+counsel|outside\s+counsel|legal\s+counsel|attorney)\b/i.test(
    `${from} ${to} ${cc}`
  );
  const hasPrivBanner = /\b(attorney[- ]client\s+privileged|privileged\s+and\s+confidential|legal\s+advice)\b/i.test(
    combined
  );
  const hasWorkProduct = /\b(work[- ]product|anticipation\s+of\s+litigation|litigation\s+strategy)\b/i.test(
    combined
  );
  const likelyPrivileged = hasPrivBanner || hasWorkProduct || (hasCounsel && /\b(advice|liability|exposure|settlement|claim|lawsuit|subpoena)\b/i.test(combined));

  const formattedText = [
    `FROM: ${from || 'Unknown'}`,
    `TO: ${to || 'Unknown'}`,
    ...(cc ? [`CC: ${cc}`] : []),
    `DATE: ${date || 'Unknown'}`,
    `SUBJECT: ${subject}`,
    ...(messageId ? [`MESSAGE-ID: ${messageId}`] : []),
    '---',
    bodyText
  ].join('\n');

  return {
    from,
    to,
    cc,
    date,
    subject,
    messageId,
    bodyText,
    formattedText,
    likelyPrivileged,
    ...(likelyPrivileged
      ? {
          suggestedPrivilegeClaim: hasWorkProduct && !hasPrivBanner ? 'work_product' : 'attorney_client',
          suggestedPrivilegeBasis: hasWorkProduct
            ? `Email prepared in anticipation of litigation regarding "${subject}".`
            : `Confidential communication with legal counsel seeking or rendering legal advice regarding "${subject}".`
        }
      : {})
  };
}
