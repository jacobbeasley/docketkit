/**
 * Pure-TypeScript Contract Redline Diff Engine & Native OOXML `.docx` Track Changes Writer.
 * Zero external npm dependencies:
 * - Word-level LCS diff with HTML visual redline preview (<ins> / <del>)
 * - Valid uncompressed (STORE) OOXML `.docx` ZIP archive containing real Microsoft Word
 *   `<w:ins>`, `<w:del>`, and margin `<w:comment>` markup that opens natively in Word,
 *   LibreOffice Writer, and Google Docs with Accept/Reject Track Changes!
 */

export interface RedlineToken {
  kind: 'equal' | 'insert' | 'delete';
  text: string;
}

export interface RedlineComment {
  id: number;
  anchorText: string;
  author?: string;
  comment: string;
}

export interface RedlineDiffSummary {
  tokens: RedlineToken[];
  insertions: number;
  deletions: number;
  unchanged: number;
}

function tokenizeWords(text: string): string[] {
  // Preserve whitespace/newlines as tokens so paragraph breaks survive cleanly
  return text.match(/\r?\n|\s+|[^\s]+/g) ?? [];
}

/**
 * Computes a word-level diff between `original` and `revised` using LCS dynamic programming
 * (with graceful line-chunk fallback for very large contracts > 1,800 tokens).
 */
export function computeWordDiff(original: string, revised: string): RedlineDiffSummary {
  const a = tokenizeWords(original.replace(/\r\n/g, '\n'));
  const b = tokenizeWords(revised.replace(/\r\n/g, '\n'));

  if (a.length * b.length > 1_800_000) {
    return computeLineChunkedDiff(original, revised);
  }

  const m = a.length;
  const n = b.length;
  const dp = new Uint32Array((m + 1) * (n + 1));
  const stride = n + 1;

  for (let i = m - 1; i >= 0; i--) {
    const row = i * stride;
    const nextRow = (i + 1) * stride;
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[row + j] = dp[nextRow + j + 1] + 1;
      } else {
        const down = dp[nextRow + j];
        const right = dp[row + j + 1];
        dp[row + j] = down >= right ? down : right;
      }
    }
  }

  const raw: RedlineToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      raw.push({ kind: 'equal', text: a[i] });
      i++;
      j++;
    } else if (dp[(i + 1) * stride + j] >= dp[i * stride + j + 1]) {
      raw.push({ kind: 'delete', text: a[i] });
      i++;
    } else {
      raw.push({ kind: 'insert', text: b[j] });
      j++;
    }
  }
  while (i < m) raw.push({ kind: 'delete', text: a[i++] });
  while (j < n) raw.push({ kind: 'insert', text: b[j++] });

  return mergeAndCountTokens(raw);
}

function computeLineChunkedDiff(original: string, revised: string): RedlineDiffSummary {
  const aLines = original.replace(/\r\n/g, '\n').split('\n');
  const bLines = revised.replace(/\r\n/g, '\n').split('\n');
  const maxLen = Math.max(aLines.length, bLines.length);
  const raw: RedlineToken[] = [];
  for (let i = 0; i < maxLen; i++) {
    const al = aLines[i];
    const bl = bLines[i];
    if (al === bl && al !== undefined) {
      raw.push({ kind: 'equal', text: al + (i < maxLen - 1 ? '\n' : '') });
    } else if (al === undefined && bl !== undefined) {
      raw.push({ kind: 'insert', text: bl + (i < maxLen - 1 ? '\n' : '') });
    } else if (bl === undefined && al !== undefined) {
      raw.push({ kind: 'delete', text: al + (i < maxLen - 1 ? '\n' : '') });
    } else if (al !== undefined && bl !== undefined) {
      const sub = computeWordDiff(al, bl);
      raw.push(...sub.tokens);
      if (i < maxLen - 1) raw.push({ kind: 'equal', text: '\n' });
    }
  }
  return mergeAndCountTokens(raw);
}

function mergeAndCountTokens(raw: RedlineToken[]): RedlineDiffSummary {
  const merged: RedlineToken[] = [];
  let insertions = 0;
  let deletions = 0;
  let unchanged = 0;

  for (const tok of raw) {
    if (!tok.text) continue;
    const isWord = /\S/.test(tok.text);
    if (isWord) {
      if (tok.kind === 'insert') insertions++;
      else if (tok.kind === 'delete') deletions++;
      else unchanged++;
    }
    const prev = merged[merged.length - 1];
    if (prev && prev.kind === tok.kind) {
      prev.text += tok.text;
    } else {
      merged.push({ ...tok });
    }
  }

  return { tokens: merged, insertions, deletions, unchanged };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function computeWordDiffStats(
  original: string,
  revised: string
): { addedWords: number; removedWords: number } {
  const diff = computeWordDiff(original, revised);
  return { addedWords: diff.insertions, removedWords: diff.deletions };
}

/**
 * Renders an accessible, XSS-safe visual redline HTML block showing green insertions
 * and red strikethrough deletions.
 */
export function renderVisualRedlineHtml(original: string, revised: string): {
  html: string;
  insertions: number;
  deletions: number;
  unchanged: number;
} {
  const diff = computeWordDiff(original, revised);
  const parts: string[] = [];

  for (const tok of diff.tokens) {
    const htmlText = escapeHtml(tok.text).replace(/\n/g, '<br />');
    if (tok.kind === 'insert') {
      parts.push(`<ins class="redline-ins">${htmlText}</ins>`);
    } else if (tok.kind === 'delete') {
      parts.push(`<del class="redline-del">${htmlText}</del>`);
    } else {
      parts.push(htmlText);
    }
  }

  return {
    html: `<div class="redline-doc">${parts.join('')}</div>`,
    insertions: diff.insertions,
    deletions: diff.deletions,
    unchanged: diff.unchanged
  };
}

// ===================== PURE-TS CRC32 & STORE ZIP BUILDER =====================

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

function buildStoreZip(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    const local = new Uint8Array(30 + nameBytes.length + size);
    writeU32(local, 0, 0x04034b50); // Local file header signature
    writeU16(local, 4, 20); // Version needed
    writeU16(local, 6, 0x0800); // UTF-8 flag
    writeU16(local, 8, 0); // STORE (uncompressed)
    writeU16(local, 10, 0);
    writeU16(local, 12, 0);
    writeU32(local, 14, crc);
    writeU32(local, 18, size);
    writeU32(local, 22, size);
    writeU16(local, 26, nameBytes.length);
    writeU16(local, 28, 0);
    local.set(nameBytes, 30);
    local.set(entry.data, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    writeU32(central, 0, 0x02014b50); // Central directory signature
    writeU16(central, 4, 20);
    writeU16(central, 6, 20);
    writeU16(central, 8, 0x0800);
    writeU16(central, 10, 0);
    writeU16(central, 12, 0);
    writeU16(central, 14, 0);
    writeU32(central, 16, crc);
    writeU32(central, 20, size);
    writeU32(central, 24, size);
    writeU16(central, 28, nameBytes.length);
    writeU16(central, 30, 0);
    writeU16(central, 32, 0);
    writeU16(central, 34, 0);
    writeU16(central, 36, 0);
    writeU32(central, 38, 0);
    writeU32(central, 42, offset);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  writeU32(eocd, 0, 0x06054b50);
  writeU16(eocd, 4, 0);
  writeU16(eocd, 6, 0);
  writeU16(eocd, 8, entries.length);
  writeU16(eocd, 10, entries.length);
  writeU32(eocd, 12, centralSize);
  writeU32(eocd, 16, offset);
  writeU16(eocd, 20, 0);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const p of localParts) {
    out.set(p, pos);
    pos += p.length;
  }
  for (const p of centralParts) {
    out.set(p, pos);
    pos += p.length;
  }
  out.set(eocd, pos);
  return out;
}

/**
 * Generates a real, standards-compliant OOXML `.docx` file with native Microsoft Word
 * Track Changes (`<w:ins>` and `<w:del>`) and optional margin comments (`<w:comments>`).
 */
export function buildTrackChangesDocxBytes(options: {
  title: string;
  originalText: string;
  revisedText: string;
  author?: string;
  comments?: RedlineComment[];
  projectName?: string;
}): Uint8Array {
  const author = options.author?.trim() || 'DocketKit Counsel Draft';
  const isoDate = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const diff = computeWordDiff(options.originalText, options.revisedText);
  const comments = options.comments ?? [];

  let revId = 1;
  const paragraphsXml: string[] = [];

  // Banner paragraph
  paragraphsXml.push(
    `<w:p><w:r><w:rPr><w:b/><w:color w:val="8B1A1A"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">${escapeXml(
      `UNVERIFIED AI REDLINE DRAFT — REVIEW BY LICENSED COUNSEL REQUIRED. Title: ${options.title}${options.projectName ? ` | Matter: ${options.projectName}` : ''} | Exported: ${isoDate}`
    )}</w:t></w:r></w:p>`
  );

  // Build paragraph runs from diff tokens, splitting cleanly on newlines
  let currentRuns: string[] = [];
  const flushParagraph = () => {
    paragraphsXml.push(`<w:p>${currentRuns.join('')}</w:p>`);
    currentRuns = [];
  };

  for (const tok of diff.tokens) {
    const lines = tok.text.split('\n');
    for (let li = 0; li < lines.length; li++) {
      const seg = lines[li];
      if (seg.length > 0) {
        if (tok.kind === 'equal') {
          currentRuns.push(`<w:r><w:t xml:space="preserve">${escapeXml(seg)}</w:t></w:r>`);
        } else if (tok.kind === 'insert') {
          const id = revId++;
          currentRuns.push(
            `<w:ins w:id="${id}" w:author="${escapeXml(author)}" w:date="${isoDate}"><w:r><w:rPr><w:color w:val="136F3A"/><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">${escapeXml(seg)}</w:t></w:r></w:ins>`
          );
        } else {
          const id = revId++;
          currentRuns.push(
            `<w:del w:id="${id}" w:author="${escapeXml(author)}" w:date="${isoDate}"><w:r><w:rPr><w:color w:val="B91C1C"/><w:strike/></w:rPr><w:delText xml:space="preserve">${escapeXml(seg)}</w:delText></w:r></w:del>`
          );
        }
      }
      if (li < lines.length - 1) {
        flushParagraph();
      }
    }
  }
  if (currentRuns.length > 0) flushParagraph();

  // Attach margin comment anchors at end of document if comments provided
  if (comments.length > 0) {
    paragraphsXml.push(
      `<w:p><w:r><w:rPr><w:b/><w:color w:val="1B365D"/></w:rPr><w:t>Redline Rationale Notes (Margin Comments Attached):</w:t></w:r></w:p>`
    );
    for (const c of comments) {
      paragraphsXml.push(
        `<w:p><w:commentRangeStart w:id="${c.id}"/><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escapeXml(c.anchorText || `Note #${c.id}`)}</w:t></w:r><w:commentRangeEnd w:id="${c.id}"/><w:r><w:commentReference w:id="${c.id}"/></w:r></w:p>`
      );
    }
  }

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphsXml.join('\n    ')}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`;

  const commentsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${comments
    .map(
      (c) =>
        `<w:comment w:id="${c.id}" w:author="${escapeXml(c.author || author)}" w:date="${isoDate}" w:initials="DK"><w:p><w:r><w:t xml:space="preserve">${escapeXml(c.comment)}</w:t></w:r></w:p></w:comment>`
    )
    .join('\n  ')}
</w:comments>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  ${comments.length > 0 ? '<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>' : ''}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${comments.length > 0 ? '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>' : ''}
</Relationships>`;

  const enc = new TextEncoder();
  const zipEntries: Array<{ name: string; data: Uint8Array }> = [
    { name: '[Content_Types].xml', data: enc.encode(contentTypesXml) },
    { name: '_rels/.rels', data: enc.encode(rootRelsXml) },
    { name: 'word/document.xml', data: enc.encode(documentXml) },
    { name: 'word/_rels/document.xml.rels', data: enc.encode(docRelsXml) }
  ];
  if (comments.length > 0) {
    zipEntries.push({ name: 'word/comments.xml', data: enc.encode(commentsXml) });
  }

  return buildStoreZip(zipEntries);
}
