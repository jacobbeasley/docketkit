import { createId } from '../stores/storage';
import type { AgentImagePart, ChatAttachment, ProviderId } from '../types/ai';
import { isAudioFile, parseSubtitleTranscript } from './audioTranscriber';
import { extractTextFromDocxBytes } from './docxParser';
import { parseEmlContent } from './emlParser';
import { parseLegalDocumentText } from './legalDocumentParser';

export const LARGE_PASTE_CHAR_THRESHOLD = 800;
export const LARGE_PASTE_LINE_THRESHOLD = 12;
export const MAX_ATTACHMENTS_PER_MESSAGE = 6;
export const MAX_FILE_SIZE_MB = 25;
const MAX_IMAGE_EDGE_PX = 1280;
const MAX_PDF_PAGES_TEXT = 120;
const MAX_SCANNED_PDF_PAGES_RENDER = 6;

export const MULTIMODAL_IMAGE_PROVIDERS: ReadonlySet<ProviderId> = new Set([
  'gemini',
  'openai',
  'openrouter',
  'anthropic',
  'selfhosted'
]);

export function providerSupportsImages(providerId: ProviderId): boolean {
  return MULTIMODAL_IMAGE_PROVIDERS.has(providerId);
}

export function shouldConvertPasteToAttachment(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.length >= LARGE_PASTE_CHAR_THRESHOLD) return true;
  const lineCount = trimmed.split(/\r?\n/).length;
  return lineCount >= LARGE_PASTE_LINE_THRESHOLD;
}

export function splitTextIntoSyntheticPages(
  text: string,
  charsPerPage = 3200
): Array<{ pageNumber: number; text: string }> {
  const trimmed = text.trim();
  if (!trimmed) return [];
  // Respect explicit "--- Page N ---" markers if already present
  const markerChunks = trimmed.split(/\n*---+\s*Page\s+\d+\s*---+\n*/i).filter((s) => s.trim());
  if (markerChunks.length > 1) {
    return markerChunks.map((chunk, idx) => ({
      pageNumber: idx + 1,
      text: chunk.trim()
    }));
  }
  if (trimmed.length <= charsPerPage) {
    return [{ pageNumber: 1, text: trimmed }];
  }
  const pages: Array<{ pageNumber: number; text: string }> = [];
  let offset = 0;
  let pageNum = 1;
  while (offset < trimmed.length) {
    let end = Math.min(trimmed.length, offset + charsPerPage);
    if (end < trimmed.length) {
      const nl = trimmed.lastIndexOf('\n', end);
      if (nl > offset + charsPerPage * 0.6) end = nl;
    }
    const slice = trimmed.slice(offset, end).trim();
    if (slice) {
      pages.push({ pageNumber: pageNum++, text: slice });
    }
    offset = end;
  }
  return pages;
}

export function createPastedTextAttachment(rawText: string, customName?: string): ChatAttachment {
  const text = rawText.replace(/\r\n/g, '\n').trim();
  const lineCount = text.split('\n').length;
  const legalExtract = parseLegalDocumentText(text);
  const pages = splitTextIntoSyntheticPages(text);

  let autoName = customName || 'Pasted Legal Document';
  if (!customName) {
    if (legalExtract.detectedClauses.length >= 2) {
      autoName = 'Pasted Agreement / Contract';
    } else if (/plaintiff|defendant|complaint|motion\s+to|court\s+of/i.test(text.slice(0, 500))) {
      autoName = 'Pasted Pleading / Filing';
    } else if (/from:|to:|subject:/i.test(text.slice(0, 300))) {
      autoName = 'Pasted Correspondence / Email';
    }
  }

  return {
    id: createId('att'),
    kind: 'pasted_text',
    name: autoName,
    mimeType: 'text/plain',
    sizeBytes: new TextEncoder().encode(text).length,
    extractedText: text,
    pages,
    pageCount: pages.length,
    charCount: text.length,
    lineCount,
    legalExtract
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: Blob): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

function readFileAsArrayBuffer(file: Blob): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error('Failed to read binary file.'));
    reader.readAsArrayBuffer(file);
  });
}

async function compressImageDataUrl(
  rawDataUrl: string,
  mimeType: string
): Promise<{ dataUrl: string; outMime: string }> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return { dataUrl: rawDataUrl, outMime: mimeType };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (!width || !height) {
          resolve({ dataUrl: rawDataUrl, outMime: mimeType });
          return;
        }
        const maxSide = Math.max(width, height);
        if (maxSide > MAX_IMAGE_EDGE_PX) {
          const scale = MAX_IMAGE_EDGE_PX / maxSide;
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: rawDataUrl, outMime: mimeType });
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        resolve({ dataUrl: compressed, outMime: 'image/jpeg' });
      } catch {
        resolve({ dataUrl: rawDataUrl, outMime: mimeType });
      }
    };
    img.onerror = () => resolve({ dataUrl: rawDataUrl, outMime: mimeType });
    img.src = rawDataUrl;
  });
}

export async function processImageFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const rawUrl = await readFileAsDataUrl(file);
  const { dataUrl, outMime } = await compressImageDataUrl(rawUrl, file.type || 'image/jpeg');

  return {
    id: createId('att'),
    kind: 'image',
    name: file.name || 'Uploaded Exhibit Image',
    mimeType: outMime,
    sizeBytes: file.size,
    pageCount: 1,
    imageDataUrl: dataUrl
  };
}

export async function processTextFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const text = (await readFileAsText(file)).replace(/\r\n/g, '\n').trim();
  if (!text) {
    throw new Error(`"${file.name}" appears to be empty.`);
  }
  const legalExtract = parseLegalDocumentText(text);
  const pages = splitTextIntoSyntheticPages(text);

  return {
    id: createId('att'),
    kind: 'text_file',
    name: file.name,
    mimeType: file.type || 'text/plain',
    sizeBytes: file.size,
    extractedText: text,
    pages,
    pageCount: pages.length,
    charCount: text.length,
    lineCount: text.split('\n').length,
    legalExtract
  };
}

export async function processDocxFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const bytes = new Uint8Array(await readFileAsArrayBuffer(file));
  const text = await extractTextFromDocxBytes(bytes);
  if (!text) {
    throw new Error(`"${file.name}" contained no readable text.`);
  }
  const legalExtract = parseLegalDocumentText(text);
  const pages = splitTextIntoSyntheticPages(text);

  return {
    id: createId('att'),
    kind: 'docx',
    name: file.name,
    mimeType:
      file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    sizeBytes: file.size,
    extractedText: text,
    pages,
    pageCount: pages.length,
    charCount: text.length,
    lineCount: text.split('\n').length,
    legalExtract
  };
}

type PdfExtractorFn = (
  data: Uint8Array
) => Promise<{
  text: string;
  pageCount: number;
  pages?: Array<{ pageNumber: number; text: string }>;
  scannedPageImages?: string[];
}>;

let customPdfExtractorForTests: PdfExtractorFn | null = null;

export function setPdfExtractorForTests(fn: PdfExtractorFn | null): void {
  customPdfExtractorForTests = fn;
}

export interface PdfTextLikeItem {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

export function joinPdfTextItems(
  items: ReadonlyArray<PdfTextLikeItem | Record<string, unknown>>
): string {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const rawItem of items) {
    const item = rawItem as PdfTextLikeItem;
    if (typeof item.str !== 'string') continue;
    const text = item.str;
    const y =
      Array.isArray(item.transform) && typeof item.transform[5] === 'number'
        ? item.transform[5]
        : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) lines.push(currentLine.trim());
      currentLine = '';
    }

    if (text.length > 0) {
      if (currentLine && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
        currentLine += ' ';
      }
      currentLine += text;
    }

    if (y !== null) lastY = y;

    if (item.hasEOL) {
      if (currentLine.trim()) lines.push(currentLine.trim());
      currentLine = '';
      lastY = null;
    }
  }

  if (currentLine.trim()) lines.push(currentLine.trim());
  return lines.join('\n').replace(/[ \t]{2,}/g, ' ').trim();
}

async function extractPdfWithPdfJs(
  data: Uint8Array
): Promise<{
  text: string;
  pageCount: number;
  pages: Array<{ pageNumber: number; text: string }>;
  scannedPageImages?: string[];
}> {
  if (customPdfExtractorForTests) {
    const mocked = await customPdfExtractorForTests(data);
    return {
      text: mocked.text,
      pageCount: mocked.pageCount,
      pages: mocked.pages ?? splitTextIntoSyntheticPages(mocked.text),
      scannedPageImages: mocked.scannedPageImages
    };
  }

  const [pdfjsLib, workerUrlMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;

  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES_TEXT);

  const pageTexts: string[] = [];
  const pages: Array<{ pageNumber: number; text: string }> = [];
  for (let i = 1; i <= pagesToRead; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const joined = joinPdfTextItems(content.items as ReadonlyArray<Record<string, unknown>>);
    if (joined) {
      pages.push({ pageNumber: i, text: joined });
      pageTexts.push(`--- Page ${i} ---\n${joined}`);
    }
  }

  const combinedText = pageTexts.join('\n\n').trim();
  let scannedPageImages: string[] | undefined;

  if (combinedText.length < 40 && typeof document !== 'undefined') {
    const renderCount = Math.min(pageCount, MAX_SCANNED_PDF_PAGES_RENDER);
    const images: string[] = [];
    for (let i = 1; i <= renderCount; i++) {
      try {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        images.push(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        // Ignore individual page render failure
      }
    }
    if (images.length > 0) {
      scannedPageImages = images;
    }
  }

  await pdf.cleanup();
  return { text: combinedText, pageCount, pages, scannedPageImages };
}

export async function processPdfFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const bytes = new Uint8Array(await readFileAsArrayBuffer(file));
  const { text, pageCount, pages, scannedPageImages } = await extractPdfWithPdfJs(bytes);
  const legalExtract = text ? parseLegalDocumentText(text) : undefined;

  return {
    id: createId('att'),
    kind: 'pdf',
    name: file.name,
    mimeType: 'application/pdf',
    sizeBytes: file.size,
    extractedText: text || undefined,
    pages,
    pageCount,
    charCount: text.length,
    lineCount: text ? text.split('\n').length : 0,
    imageDataUrl: scannedPageImages?.[0],
    scannedPageImages,
    legalExtract
  };
}

export async function processUploadedFile(file: File): Promise<ChatAttachment> {
  const mime = (file.type || '').toLowerCase();
  const nameLow = (file.name || '').toLowerCase();

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(nameLow)) {
    return processImageFile(file);
  }
  if (isAudioFile(file)) {
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
    }
    const audioDataUrl = await readFileAsDataUrl(file);
    const placeholder = `[Audio Recording Uploaded: ${file.name} (${formatBytes(file.size)}) — Click "Transcribe Audio" in the Discovery Vault or Matter Tool Suite to extract searchable text.]`;
    return {
      id: createId('att'),
      kind: 'audio',
      name: file.name || 'Audio Recording',
      mimeType: file.type || 'audio/mpeg',
      sizeBytes: file.size,
      audioDataUrl,
      extractedText: placeholder,
      pages: [{ pageNumber: 1, text: placeholder }],
      pageCount: 1,
      charCount: placeholder.length,
      lineCount: 1,
      legalExtract: parseLegalDocumentText(placeholder)
    };
  }
  if (/\.(srt|vtt)$/i.test(nameLow)) {
    const rawSub = await readFileAsText(file);
    const parsedSub = parseSubtitleTranscript(rawSub);
    const pages = splitTextIntoSyntheticPages(parsedSub.text);
    return {
      id: createId('att'),
      kind: 'text_file',
      name: file.name,
      mimeType: file.type || 'text/vtt',
      sizeBytes: file.size,
      extractedText: parsedSub.text,
      pages,
      pageCount: pages.length,
      charCount: parsedSub.text.length,
      lineCount: parsedSub.text.split('\n').length,
      legalExtract: parseLegalDocumentText(parsedSub.text)
    };
  }
  if (mime === 'application/pdf' || nameLow.endsWith('.pdf')) {
    return processPdfFile(file);
  }
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    nameLow.endsWith('.docx')
  ) {
    return processDocxFile(file);
  }
  if (mime === 'message/rfc822' || /\.eml$/i.test(nameLow)) {
    const rawText = await file.text();
    const parsedEml = parseEmlContent(rawText);
    const text = parsedEml.formattedText;
    const legalExtract = parseLegalDocumentText(text);
    if (parsedEml.likelyPrivileged && legalExtract.privilegeIndicators.length === 0) {
      legalExtract.privilegeIndicators.push(
        `Email Counsel/Privilege Screen (${parsedEml.suggestedPrivilegeClaim || 'attorney_client'})`
      );
      legalExtract.summaryLines.unshift(
        `Potential Privilege Email: From "${parsedEml.from}" — ${parsedEml.suggestedPrivilegeBasis}`
      );
    }
    const pages = splitTextIntoSyntheticPages(text);
    return {
      id: createId('att'),
      kind: 'text_file',
      name: file.name,
      mimeType: file.type || 'message/rfc822',
      sizeBytes: file.size,
      extractedText: text,
      pages,
      pageCount: pages.length,
      charCount: text.length,
      lineCount: text.split('\n').length,
      legalExtract
    };
  }
  if (
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    /\.(txt|md|csv|tsv|json|log|rtf)$/i.test(nameLow)
  ) {
    return processTextFile(file);
  }

  throw new Error(
    `Unsupported file "${file.name}". Supported formats: PDF, Word (.docx), Audio (.mp3, .wav, .m4a, .ogg, .webm, .flac), Subtitles (.srt, .vtt), Text/Markdown/CSV/Email (.txt, .md, .csv, .eml), and Exhibit Images (PNG, JPG, WebP).`
  );
}

export function splitDataUrl(dataUrl: string): { mimeType: string; base64Data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64Data: match[2] };
}

export function budgetDocumentText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const headChars = Math.floor(maxChars * 0.6);
  const tailChars = maxChars - headChars;
  const omitted = text.length - maxChars;
  return `${text.slice(0, headChars)}\n\n...[middle ${omitted.toLocaleString()} chars omitted for context budget; use search_project_documents / read_project_document for exact pages]...\n\n${text.slice(text.length - tailChars)}`;
}

export function formatAttachmentsForAgent(
  attachments: ChatAttachment[],
  compactMode: boolean
): {
  promptBlock: string;
  images: AgentImagePart[];
  rawCombinedText: string;
} {
  if (!attachments.length) {
    return { promptBlock: '', images: [], rawCombinedText: '' };
  }

  const maxCharsPerDoc = compactMode ? 8000 : 120000;
  const blocks: string[] = [];
  const images: AgentImagePart[] = [];
  const rawTexts: string[] = [];

  for (const att of attachments) {
    const vaultTag = att.vaultDocumentId
      ? ` · Vault ID: [[doc:${att.vaultDocumentId}]]${att.batesRange ? ` · Bates: ${att.batesRange}` : ''}`
      : '';

    if (att.kind === 'image' && att.imageDataUrl) {
      const split = splitDataUrl(att.imageDataUrl);
      if (split) {
        images.push({
          mimeType: split.mimeType,
          base64Data: split.base64Data,
          name: att.name
        });
      }
      blocks.push(
        `[Attached Exhibit Image: "${att.name}" (${att.mimeType}, ${formatBytes(att.sizeBytes)})${vaultTag}]`
      );
    } else if (att.kind === 'pdf') {
      const meta = `${att.pageCount ?? '?'} page(s)${vaultTag}`;
      if (att.extractedText && att.extractedText.trim().length > 0) {
        rawTexts.push(att.extractedText);
        const budgeted = budgetDocumentText(att.extractedText, maxCharsPerDoc);
        const summaryHeader = att.legalExtract?.summaryLines.length
          ? `Client-Side Legal Highlights (Full Document Scan):\n- ${att.legalExtract.summaryLines.join('\n- ')}\n\n`
          : '';
        blocks.push(
          `[Attached PDF Document: "${att.name}" (${meta})]\n${summaryHeader}Extracted Text:\n${budgeted}`
        );
      } else if (att.scannedPageImages && att.scannedPageImages.length > 0) {
        for (let i = 0; i < att.scannedPageImages.length; i++) {
          const split = splitDataUrl(att.scannedPageImages[i]);
          if (split) {
            images.push({
              mimeType: split.mimeType,
              base64Data: split.base64Data,
              name: `${att.name} (Page ${i + 1})`
            });
          }
        }
        blocks.push(
          `[Attached Scanned PDF: "${att.name}" (${meta}) — rendered ${att.scannedPageImages.length} page image(s)]`
        );
      } else {
        blocks.push(`[Attached PDF: "${att.name}" (${meta}) — no selectable text or rendered image]`);
      }
    } else if (att.extractedText) {
      rawTexts.push(att.extractedText);
      const budgeted = budgetDocumentText(att.extractedText, maxCharsPerDoc);
      const summaryHeader = att.legalExtract?.summaryLines.length
        ? `Client-Side Legal Highlights (Full Document Scan):\n- ${att.legalExtract.summaryLines.join('\n- ')}\n\n`
        : '';
      const kindLabel =
        att.kind === 'docx'
          ? 'Word (.docx) Document'
          : att.kind === 'pasted_text'
            ? 'Pasted Legal Text'
            : 'Text Document';
      blocks.push(
        `[Attached ${kindLabel}: "${att.name}" (${att.charCount ?? att.extractedText.length} chars${vaultTag})]\n${summaryHeader}${budgeted}`
      );
    }
  }

  return {
    promptBlock: blocks.length ? `\n\n${blocks.join('\n\n')}` : '',
    images,
    rawCombinedText: rawTexts.join('\n\n')
  };
}

export function compactAttachmentsForStorage(
  attachments?: ChatAttachment[]
): ChatAttachment[] | undefined {
  if (!attachments || attachments.length === 0) return attachments;
  return attachments.map((att) => {
    const copy: ChatAttachment = { ...att };
    if (copy.scannedPageImages && copy.scannedPageImages.length > 1) {
      copy.scannedPageImages = copy.scannedPageImages.slice(0, 1);
    }
    // If stored in IndexedDB Vault, avoid duplicating huge text in localStorage chat history
    if (copy.vaultDocumentId && copy.extractedText && copy.extractedText.length > 12000) {
      copy.extractedText = budgetDocumentText(copy.extractedText, 12000);
      delete copy.pages;
    } else if (copy.extractedText && copy.extractedText.length > 80000) {
      copy.extractedText = budgetDocumentText(copy.extractedText, 80000);
    }
    if (copy.imageDataUrl && copy.imageDataUrl.length > 260000) {
      copy.previewOnly = true;
      delete copy.imageDataUrl;
      delete copy.scannedPageImages;
    }
    return copy;
  });
}
