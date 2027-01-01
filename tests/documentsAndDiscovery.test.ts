import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { extractTextFromDocxBytes, extractTextFromWordXml } from '../src/lib/utils/docxParser';
import { parseLegalDocumentText } from '../src/lib/utils/legalDocumentParser';
import {
  budgetDocumentText,
  createPastedTextAttachment,
  processDocxFile,
  processPdfFile,
  setPdfExtractorForTests
} from '../src/lib/utils/attachments';

/** Build a minimal real ZIP archive containing word/document.xml for deterministic .docx testing. */
function buildMinimalDocxZip(xmlContent: string, compress = true): Uint8Array {
  const fileName = Buffer.from('word/document.xml', 'utf8');
  const rawData = Buffer.from(xmlContent, 'utf8');
  const data = compress ? zlib.deflateRawSync(rawData) : rawData;
  const method = compress ? 8 : 0;

  // Local file header (30 bytes + name)
  const localHeader = Buffer.alloc(30 + fileName.length);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt16LE(0, 6);
  localHeader.writeUInt16LE(method, 8);
  localHeader.writeUInt16LE(0, 10);
  localHeader.writeUInt16LE(0, 12);
  localHeader.writeUInt32LE(0, 14);
  localHeader.writeUInt32LE(data.length, 18);
  localHeader.writeUInt32LE(rawData.length, 22);
  localHeader.writeUInt16LE(fileName.length, 26);
  localHeader.writeUInt16LE(0, 28);
  fileName.copy(localHeader, 30);

  const centralOffset = localHeader.length + data.length;

  // Central directory header (46 bytes + name)
  const centralHeader = Buffer.alloc(46 + fileName.length);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(20, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt16LE(0, 8);
  centralHeader.writeUInt16LE(method, 10);
  centralHeader.writeUInt16LE(0, 12);
  centralHeader.writeUInt16LE(0, 14);
  centralHeader.writeUInt32LE(0, 16);
  centralHeader.writeUInt32LE(data.length, 20);
  centralHeader.writeUInt32LE(rawData.length, 24);
  centralHeader.writeUInt16LE(fileName.length, 28);
  centralHeader.writeUInt16LE(0, 30);
  centralHeader.writeUInt16LE(0, 32);
  centralHeader.writeUInt16LE(0, 34);
  centralHeader.writeUInt16LE(0, 36);
  centralHeader.writeUInt32LE(0, 38);
  centralHeader.writeUInt32LE(0, 42);
  fileName.copy(centralHeader, 46);

  // End of central directory (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(centralHeader.length, 12);
  eocd.writeUInt32LE(centralOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return new Uint8Array(Buffer.concat([localHeader, data, centralHeader, eocd]));
}

describe('Pure-TS DOCX Extractor & Legal Document Parser', () => {
  it('extracts paragraphs, entities, and table rows from OOXML', () => {
    const xml = `
      <w:document><w:body>
        <w:p><w:r><w:t>MASTER SERVICES AGREEMENT &amp; SOW</w:t></w:r></w:p>
        <w:p><w:r><w:t>Section 8. Indemnification &amp; Limitation of Liability</w:t></w:r></w:p>
        <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Cap</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>$250,000</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
      </w:body></w:document>
    `;
    const out = extractTextFromWordXml(xml);
    expect(out).toContain('MASTER SERVICES AGREEMENT & SOW');
    expect(out).toContain('Section 8. Indemnification & Limitation of Liability');
    expect(out).toContain('Cap | $250,000');
  });

  it('decompresses a real deflate-compressed .docx ZIP archive cleanly', async () => {
    const xml = `<w:document><w:body><w:p><w:r><w:t>Effective Date: March 15, 2026. Governing Law: Delaware.</w:t></w:r></w:p></w:body></w:document>`;
    const bytes = buildMinimalDocxZip(xml, true);
    const text = await extractTextFromDocxBytes(bytes);
    expect(text).toContain('Effective Date: March 15, 2026');
    expect(text).toContain('Governing Law: Delaware');
  });

  it('processes a .docx File object into a ChatAttachment with legalExtract', async () => {
    const xml = `<w:document><w:body><w:p><w:r><w:t>ATTORNEY-CLIENT PRIVILEGED\nSection 4. Indemnification: Vendor shall indemnify Customer up to $500,000 under 28 U.S.C. § 1332.</w:t></w:r></w:p></w:body></w:document>`;
    const bytes = buildMinimalDocxZip(xml, false);
    const file = new File([bytes.slice()], 'Acme-MSA.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const att = await processDocxFile(file);
    expect(att.kind).toBe('docx');
    expect(att.legalExtract?.detectedClauses).toContain('Indemnification');
    expect(att.legalExtract?.monetaryAmounts).toContain('$500,000');
    expect(att.legalExtract?.privilegeIndicators.length).toBeGreaterThan(0);
  });

  it('extracts dates, defined terms, clauses, citations, and PII deterministically', () => {
    const sample = `
      ARTICLE I — DEFINITIONS
      "Confidential Information" means all non-public business data disclosed after January 12, 2026.
      Section 9.1 Limitation of Liability: Aggregate liability shall not exceed $1,250,000.
      Section 12. Governing Law and Binding Arbitration: Disputes proceed under JAMS rules in Texas.
      Reference: Bell Atlantic Corp. v. Twombly, 550 U.S. 544 and FRCP 12(b)(6) and 17 U.S.C. § 107.
      SSN: 123-45-6789
    `;
    const parsed = parseLegalDocumentText(sample);
    expect(parsed.detectedDates).toContain('January 12, 2026');
    expect(parsed.definedTerms).toContain('Confidential Information');
    expect(parsed.monetaryAmounts).toContain('$1,250,000');
    expect(parsed.detectedClauses).toContain('Limitation of Liability');
    expect(parsed.detectedClauses).toContain('Arbitration / Dispute Resolution');
    expect(parsed.detectedCitations.some((c) => c.includes('550 U.S. 544'))).toBe(true);
    expect(parsed.detectedCitations.some((c) => /FRCP 12/i.test(c))).toBe(true);
    expect(parsed.piiIndicators.length).toBeGreaterThan(0);
  });

  it('preserves head and tail pages in budgetDocumentText and parses mocked PDFs', async () => {
    const longDoc = `HEADER START\n${'filler clause '.repeat(2000)}\nTAIL BURIED INDEMNITY $9,000,000`;
    const budgeted = budgetDocumentText(longDoc, 600);
    expect(budgeted).toContain('HEADER START');
    expect(budgeted).toContain('TAIL BURIED INDEMNITY $9,000,000');

    setPdfExtractorForTests(async () => ({
      text: '--- Page 1 ---\nCOMPLAINT FOR BREACH\n--- Page 2 ---\nPrayer for Relief: $125,000',
      pageCount: 2,
      pages: [
        { pageNumber: 1, text: 'COMPLAINT FOR BREACH' },
        { pageNumber: 2, text: 'Prayer for Relief: $125,000' }
      ]
    }));
    try {
      const pdf = new File([new Uint8Array([37, 80, 68, 70])], 'Complaint.pdf', {
        type: 'application/pdf'
      });
      const att = await processPdfFile(pdf);
      expect(att.pageCount).toBe(2);
      expect(att.pages?.length).toBe(2);
      expect(att.legalExtract?.monetaryAmounts).toContain('$125,000');
    } finally {
      setPdfExtractorForTests(null);
    }

    const pasted = createPastedTextAttachment(
      'Section 1. Confidentiality\nSection 2. Indemnification\nAgreement dated 2026-04-01.'
    );
    expect(pasted.name).toContain('Agreement');
  });
});
