/**
 * Zero-dependency pure-TypeScript .docx (OOXML) text extractor.
 * Reads the ZIP End-of-Central-Directory & Central Directory records, locates
 * `word/document.xml`, decompresses deflate-raw streams using native browser
 * `DecompressionStream('deflate-raw')` (with a Node zlib fallback for Vitest),
 * and extracts readable paragraphs and table rows cleanly.
 */

function readUInt16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUInt32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream !== 'undefined') {
    const stream = new DecompressionStream('deflate-raw');
    const writer = stream.writable.getWriter();
    const copy = new Uint8Array(compressed.byteLength);
    copy.set(compressed);
    const writePromise = writer.write(copy).then(() => writer.close());
    const chunks: Uint8Array[] = [];
    const reader = stream.readable.getReader();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    await writePromise;
    const total = chunks.reduce((s, c) => s + c.byteLength, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.byteLength;
    }
    return out;
  }

  // Fallback for older runtimes lacking global DecompressionStream
  const nodeZlib = 'node:' + 'zlib';
  const zlibMod = (await import(/* @vite-ignore */ nodeZlib)) as {
    inflateRawSync: (input: Uint8Array) => Uint8Array;
  };
  const buf = zlibMod.inflateRawSync(compressed);
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    });
}

export function extractTextFromWordXml(xml: string): string {
  // Preserve explicit tabs, line breaks, and paragraph/table boundaries
  const normalized = xml
    .replace(/<w:tab\b[^>]*\/>/g, '\t')
    .replace(/<w:br\b[^>]*\/>/g, '\n')
    .replace(/<w:cr\b[^>]*\/>/g, '\n')
    .replace(/<\/w:p>\s*<\/w:tc>/g, ' | ')
    .replace(/<\/w:tc>/g, ' | ')
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<\/w:p>/g, '\n');

  const paragraphs = normalized.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const stripped = decodeXmlEntities(para.replace(/<[^>]+>/g, ''))
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\s*\|\s*$/g, '')
      .trim();
    if (stripped) {
      lines.push(stripped);
    }
  }
  return lines.join('\n').trim();
}

export async function extractTextFromDocxBytes(bytes: Uint8Array): Promise<string> {
  if (bytes.length < 22) {
    throw new Error('Invalid .docx file (too small to be a valid ZIP archive).');
  }

  // Locate End of Central Directory (EOCD) signature: 0x06054b50
  let eocdOffset = -1;
  const searchStart = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= searchStart; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error('Invalid .docx file (missing ZIP central directory).');
  }

  const entryCount = readUInt16LE(bytes, eocdOffset + 10);
  const centralDirOffset = readUInt32LE(bytes, eocdOffset + 16);
  const decoder = new TextDecoder('utf-8');

  let cursor = centralDirOffset;
  let targetEntry: {
    compressionMethod: number;
    compressedSize: number;
    localHeaderOffset: number;
  } | null = null;

  for (let i = 0; i < entryCount && cursor + 46 <= bytes.length; i++) {
    if (readUInt32LE(bytes, cursor) !== 0x02014b50) break;
    const compressionMethod = readUInt16LE(bytes, cursor + 10);
    const compressedSize = readUInt32LE(bytes, cursor + 20);
    const nameLen = readUInt16LE(bytes, cursor + 28);
    const extraLen = readUInt16LE(bytes, cursor + 30);
    const commentLen = readUInt16LE(bytes, cursor + 32);
    const localHeaderOffset = readUInt32LE(bytes, cursor + 42);

    const fileName = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
    if (fileName === 'word/document.xml') {
      targetEntry = { compressionMethod, compressedSize, localHeaderOffset };
      break;
    }
    cursor += 46 + nameLen + extraLen + commentLen;
  }

  if (!targetEntry) {
    throw new Error('DOCX archive does not contain word/document.xml.');
  }

  const lh = targetEntry.localHeaderOffset;
  if (lh + 30 > bytes.length || readUInt32LE(bytes, lh) !== 0x04034b50) {
    throw new Error('Corrupt .docx local file header.');
  }

  const localNameLen = readUInt16LE(bytes, lh + 26);
  const localExtraLen = readUInt16LE(bytes, lh + 28);
  const dataStart = lh + 30 + localNameLen + localExtraLen;
  const compressedSlice = bytes.subarray(dataStart, dataStart + targetEntry.compressedSize);

  let xmlBytes: Uint8Array;
  if (targetEntry.compressionMethod === 0) {
    xmlBytes = compressedSlice;
  } else if (targetEntry.compressionMethod === 8) {
    xmlBytes = await inflateRawBytes(compressedSlice);
  } else {
    throw new Error(`Unsupported .docx compression method (${targetEntry.compressionMethod}).`);
  }

  const xmlText = decoder.decode(xmlBytes);
  return extractTextFromWordXml(xmlText);
}
