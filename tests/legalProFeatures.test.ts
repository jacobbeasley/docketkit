import { describe, expect, it } from 'vitest';
import { runLegalCalculator } from '../src/lib/kb/calculators';
import {
  parseLegalSearchQuery,
  searchAllLocalLegalSources,
  searchCourtListenerOpinions
} from '../src/lib/kb/unifiedSearch';
import { verifyCitationsInText } from '../src/lib/safety/citationVerifier';
import type { LegalProject, ProjectDocument } from '../src/lib/types/legal';
import {
  formatAudioTranscriptDocument,
  isAudioFile,
  parseSubtitleTranscript,
  transcribeAudioWithProvider
} from '../src/lib/utils/audioTranscriber';
import {
  decryptJsonWithPassphrase,
  encryptJsonWithPassphrase,
  isEncryptedBundleEnvelope,
  sha256Hex
} from '../src/lib/utils/cryptoBackup';
import { extractTextFromDocxBytes } from '../src/lib/utils/docxParser';
import { parseEmlContent } from '../src/lib/utils/emlParser';
import { buildBatesPacketHtml } from '../src/lib/utils/exportLegal';
import { buildDeadlinesIcs } from '../src/lib/utils/icsExport';
import {
  checkCrossProjectConflicts,
  generateTableOfAuthorities,
  lintContractDraft
} from '../src/lib/utils/legalLinters';
import {
  buildVaultExtractionMatrix,
  detectVaultContradictions,
  matrixToCsv
} from '../src/lib/utils/legalMatrix';
import {
  buildDepositionOutlineMarkdown,
  buildOfflineIntakeFormHtml
} from '../src/lib/utils/litigationPrep';
import { searchCourtListenerRecapDockets } from '../src/lib/utils/recapSearch';
import { redactLegalText } from '../src/lib/utils/redactor';
import {
  buildTrackChangesDocxBytes,
  computeWordDiff,
  renderVisualRedlineHtml
} from '../src/lib/utils/redlineDiff';

describe('Contract Redline Engine & Native OOXML Track Changes (.docx)', () => {
  it('computes accurate word-level diffs and HTML markup', () => {
    const orig = 'Vendor liability shall be unlimited for all claims.';
    const rev = 'Vendor liability shall be capped at 12 months fees for all claims.';
    const diff = computeWordDiff(orig, rev);
    expect(diff.tokens.some((t) => t.kind === 'delete' && t.text.includes('unlimited'))).toBe(true);
    expect(diff.tokens.some((t) => t.kind === 'insert' && t.text.includes('capped'))).toBe(true);

    const rendered = renderVisualRedlineHtml(orig, rev);
    expect(rendered.insertions).toBeGreaterThan(0);
    expect(rendered.deletions).toBeGreaterThan(0);
    expect(rendered.html).toContain('<del class="redline-del">');
    expect(rendered.html).toContain('<ins class="redline-ins">');
  });

  it('builds a valid OOXML .docx ZIP with native <w:ins>, <w:del>, and <w:comments> that round-trips cleanly', async () => {
    const bytes = buildTrackChangesDocxBytes({
      title: 'Acme MSA Redline',
      projectName: 'Acme SaaS',
      originalText: 'Section 8. Liability shall be unlimited.',
      revisedText: 'Section 8. Liability shall be capped at $100,000.',
      comments: [
        {
          id: 1,
          anchorText: 'Section 8',
          comment: 'Standard market cap is 12 months of fees.'
        }
      ]
    });

    // Verify PKZIP local file header magic bytes
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);

    // Inspect raw uncompressed STORE ZIP payload for native OOXML Track Changes tags
    const rawStr = new TextDecoder('latin1').decode(bytes);
    expect(rawStr).toContain('word/document.xml');
    expect(rawStr).toContain('word/comments.xml');
    expect(rawStr).toContain('<w:ins ');
    expect(rawStr).toContain('<w:del ');
    expect(rawStr).toContain('<w:comment ');
    expect(rawStr).toContain('Standard market cap is 12 months of fees.');

    // Round-trip through DocketKit's own DOCX parser
    const parsedText = await extractTextFromDocxBytes(bytes);
    expect(parsedText).toContain('Acme MSA Redline');
    expect(parsedText).toContain('Section 8.');
  });
});

describe('Multi-Document Extraction Matrix & Contradiction Detector', () => {
  const sampleDocs: ProjectDocument[] = [
    {
      id: 'doc-msa',
      projectId: 'p1',
      name: 'Master Services Agreement.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 2048,
      docType: 'contract',
      batesStart: 'MAT-00001',
      batesEnd: 'MAT-00002',
      pageCount: 2,
      extractedText:
        'Governing Law: State of Delaware. Liability Cap: $50,000. Auto-renewal for 1 year unless 60 days prior notice. Assignment requires prior written consent.',
      pages: [
        {
          pageNumber: 1,
          batesNumber: 'MAT-00001',
          text: 'Master Services Agreement dated January 1, 2026. Governing Law: State of Delaware. Assignment requires prior written consent.'
        },
        {
          pageNumber: 2,
          batesNumber: 'MAT-00002',
          text: 'Liability Cap: aggregate liability shall not exceed $50,000. Auto-renewal for 1 year unless 60 days prior written notice.'
        }
      ],
      legalExtract: {
        detectedClauses: ['Governing Law', 'Limitation of Liability', 'Auto-Renewal'],
        detectedDates: ['January 1, 2026'],
        monetaryAmounts: ['$50,000'],
        detectedCitations: [],
        sectionHeadings: [],
        definedTerms: [],
        privilegeIndicators: [],
        piiIndicators: [],
        summaryLines: []
      },
      uploadedAt: '2026-01-02T00:00:00Z'
    },
    {
      id: 'doc-sow',
      projectId: 'p1',
      name: 'SOW Amendment 1.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 2048,
      docType: 'contract',
      batesStart: 'MAT-00003',
      batesEnd: 'MAT-00003',
      pageCount: 1,
      extractedText:
        'Governing Law: State of California. Liability Cap: unlimited liability for confidentiality breaches. Supersedes prior MSA.',
      pages: [
        {
          pageNumber: 1,
          batesNumber: 'MAT-00003',
          text: 'SOW Amendment 1 dated March 1, 2026. Governing Law: State of California. Liability Cap: unlimited liability for breaches. Supersedes prior MSA.'
        }
      ],
      legalExtract: {
        detectedClauses: ['Governing Law', 'Limitation of Liability'],
        detectedDates: ['March 1, 2026'],
        monetaryAmounts: [],
        detectedCitations: [],
        sectionHeadings: [],
        definedTerms: [],
        privilegeIndicators: [],
        piiIndicators: [],
        summaryLines: []
      },
      uploadedAt: '2026-03-02T00:00:00Z'
    }
  ];

  it('builds M&A Diligence and Litigation Discovery matrices and exports CSV', () => {
    const ma = buildVaultExtractionMatrix(sampleDocs, 'ma_diligence');
    expect(ma.rows.length).toBe(2);
    expect(ma.columns.length).toBeGreaterThanOrEqual(5);
    const csv = matrixToCsv(ma);
    expect(csv).toContain('Master Services Agreement.pdf');
    expect(csv).toContain('MAT-00001');

    const lit = buildVaultExtractionMatrix(sampleDocs, 'litigation_discovery');
    expect(lit.rows.length).toBe(2);
  });

  it('detects governing law and liability cap contradictions across exhibits', () => {
    const contradictions = detectVaultContradictions(sampleDocs);
    expect(contradictions.length).toBeGreaterThan(0);
    expect(
      contradictions.some((c) => /superseding|amendment|override/i.test(c.summary))
    ).toBe(true);
  });

  it('builds a printable Bates-stamped exhibit packet HTML', () => {
    const html = buildBatesPacketHtml('Acme Dispute', sampleDocs);
    expect(html).toContain('MAT-00001');
    expect(html).toContain('MAT-00003');
    expect(html).toContain('Exhibit 1: Master Services Agreement.pdf');
  });
});

describe('RFC 5322 .eml Email Parser & RFC 5545 .ics Calendar Export', () => {
  it('parses multipart MIME email with quoted-printable body and detects attorney-client privilege', () => {
    const rawEml = [
      'From: Jane Doe, Esq. <jdoe@lawfirm.com>',
      'To: client@acme.com',
      'Subject: PRIVILEGED & CONFIDENTIAL - Litigation Strategy',
      'Date: Tue, 10 Mar 2026 14:30:00 -0500',
      'Content-Type: multipart/alternative; boundary="bnd123"',
      '',
      '--bnd123',
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: quoted-printable',
      '',
      'Attorney-Client Privileged communication regarding FRCP 12(b)(6) motion=20',
      'and settlement strategy.',
      '--bnd123--'
    ].join('\r\n');

    const parsed = parseEmlContent(rawEml);
    expect(parsed.from).toContain('Jane Doe');
    expect(parsed.subject).toContain('Litigation Strategy');
    expect(parsed.likelyPrivileged).toBe(true);
    expect(parsed.formattedText).toContain('FRCP 12(b)(6)');
  });

  it('exports RFC 5545 .ics calendar file with 7-day and 2-day VALARM reminders', () => {
    const ics = buildDeadlinesIcs('Acme v. Beta', [
      {
        id: 'd1',
        label: 'FRCP 12(a) Answer Due',
        date: '2026-06-19',
        type: 'filing',
        status: 'upcoming',
        ruleBasis: 'FRCP 12(a)(1)(A)'
      }
    ]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('DTSTART;VALUE=DATE:20260619');
    expect(ics).toContain('TRIGGER:-P7D');
    expect(ics).toContain('TRIGGER:-P2D');
  });
});

describe('State-Court Civil Procedure Deadline Calculator (11th Calculator)', () => {
  it('computes TX TRCP 99(b) Answer due Monday next after expiration of 20 days at 10:00 AM', () => {
    // Served 2026-06-01 (Mon) -> +20 days = 2026-06-21 (Sun) -> Monday next = 2026-06-22 at 10:00 AM
    const res = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'TX',
      trigger_date: '2026-06-01',
      action_type: 'answer',
      service_method: 'personal'
    });
    expect(res.score).toContain('2026-06-22');
    expect(res.interpretation).toMatch(/10:00\s*AM|Monday/i);
  });

  it('computes CA CCP § 1005 16 court days skipping Cesar Chavez Day + 5-day mail extension', () => {
    // Hearing 2026-04-20 -> 16 court days backward skips March 31 Cesar Chavez Day -> plus 5 calendar days for mail
    const res = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'CA',
      trigger_date: '2026-04-20',
      action_type: 'motion_notice_16_court',
      service_method: 'mail_in_state'
    });
    expect(res.score).toMatch(/2026-03-\d{2}/);
    expect(res.breakdown.some((b) => /Cesar Chavez/i.test(b))).toBe(true);
    expect(res.breakdown.some((b) => /5 calendar days|CCP § 1005/i.test(b))).toBe(true);
  });

  it('computes NY CPLR 30-day non-personal Answer with +5-day mail extension', () => {
    const res = runLegalCalculator('state_court_deadline_calculator', {
      state_code: 'NY',
      trigger_date: '2026-05-01',
      action_type: 'answer',
      service_method: 'mail_in_state'
    });
    expect(res.score).toContain('2026-06-05');
    expect(res.interpretation).toMatch(/CPLR/i);
  });
});

describe('Deterministic Contract Linter, TOA Generator, Conflict Checker & Citation Verifier', () => {
  it('lints unreplaced placeholders, broken section cross-references, and undefined capitalized terms', () => {
    const draft = [
      'Section 1. Definitions. "Confidential Information" means non-public data.',
      'Section 2. Obligations. Pursuant to Section 99, Vendor shall protect Confidential Information and deliver Service Deliverables for {{TERM_YEARS}} years, and all Service Deliverables shall be audited twice. [INSERT ADDRESS].'
    ].join('\n\n');
    const report = lintContractDraft(draft);
    expect(report.issues.some((i) => i.code === 'unreplaced_placeholder')).toBe(true);
    expect(report.issues.some((i) => i.code === 'broken_section_ref')).toBe(true);
    expect(report.issues.some((i) => i.code === 'undefined_term')).toBe(true);
  });

  it('generates sorted Table of Authorities from a brief draft', () => {
    const brief =
      'Under Bell Atlantic Corp. v. Twombly, 550 U.S. 544 (2007) and Ashcroft v. Iqbal, 556 U.S. 662 (2009), a complaint must satisfy FRCP 12(b)(6) and 28 U.S.C. § 1332.';
    const toa = generateTableOfAuthorities(brief);
    expect(toa.cases.length).toBeGreaterThanOrEqual(2);
    expect(toa.statutes.some((s) => /28 U\.S\.C\./i.test(s))).toBe(true);
    expect(toa.rules.some((r) => /FRCP 12/i.test(r))).toBe(true);
    expect(toa.markdown).toContain('## TABLE OF AUTHORITIES');
  });

  it('detects cross-project conflict of interest on party name, alias, and opposing counsel', () => {
    const projects: LegalProject[] = [
      {
        schemaVersion: 1,
        id: 'proj-1',
        name: 'Widget Supply Dispute',
        matterType: 'litigation',
        jurisdiction: 'Texas',
        clientRole: 'Plaintiff',
        summary: '',
        batesPrefix: 'WID',
        nextBatesNumber: 1,
        parties: [
          {
            id: 'pt-1',
            name: 'Omega Holdings, LLC',
            role: 'Defendant',
            aliases: ['Omega Tech'],
            counsel: 'Skadden Arps LLP'
          }
        ],
        deadlines: [],
        facts: [],
        privilegeLog: [],
        notes: [],
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z'
      }
    ];
    const hits = checkCrossProjectConflicts(projects, ['Omega Holdings', 'Skadden Arps'], 'proj-2');
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect(hits.some((h) => h.matchedField === 'party')).toBe(true);
    expect(hits.some((h) => h.matchedField === 'opposing_counsel')).toBe(true);
  });

  it('flags nonexistent FRCP 99(c) as invalid_rule_range and supports live CourtListener lookup', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              caseName: 'Hawkins v. McGee',
              court: 'Supreme Court of New Hampshire',
              dateFiled: '1929-06-27',
              absolute_url: '/opinion/3550527/hawkins-v-mcgee/'
            }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const summary = await verifyCitationsInText(
      'See Hawkins v. McGee, 84 N.H. 114 (1929) and FRCP 99(c).',
      { liveCourtListener: true, fetchImpl: mockFetch as typeof fetch }
    );
    expect(summary.invalidCount).toBeGreaterThanOrEqual(1);
    expect(summary.items.some((i) => i.status === 'invalid_rule_range')).toBe(true);
    expect(summary.items.some((i) => i.status === 'verified_courtlistener')).toBe(true);
  });
});

describe('Audio-to-Text Legal Evidence Transcriber', () => {
  it('detects supported audio files and parses SRT/VTT subtitle transcripts with timestamps', () => {
    expect(isAudioFile({ name: 'deposition-clip.mp3', type: 'audio/mpeg' })).toBe(true);
    expect(isAudioFile({ name: 'intake-call.m4a', type: '' })).toBe(true);
    expect(isAudioFile({ name: 'contract.pdf', type: 'application/pdf' })).toBe(false);

    const sampleVtt = [
      'WEBVTT',
      '',
      '00:00:05.000 --> 00:00:12.000',
      'Q: Did you sign the Master Services Agreement on March 1?',
      '',
      '00:00:13.000 --> 00:00:19.000',
      'A: Yes, I signed it for $50,000.'
    ].join('\n');

    const parsed = parseSubtitleTranscript(sampleVtt);
    expect(parsed.segments.length).toBe(2);
    expect(parsed.text).toContain('[00:05]');
    expect(parsed.text).toContain('Master Services Agreement');

    const doc = formatAudioTranscriptDocument({
      fileName: 'depo.vtt',
      engineLabel: parsed.engineLabel,
      transcriptText: parsed.text,
      stateConsentNote: 'California (CA) Recording Consent: All-party consent'
    });
    expect(doc).toContain('AUDIO EVIDENCE TRANSCRIPT');
    expect(doc).toContain('All-party consent');
  });

  it('transcribes uploaded audio via Whisper-compatible endpoint (verbose_json) and Google Gemini multimodal', async () => {
    const fakeDataUrl = 'data:audio/mpeg;base64,SUQzAwAAAAAA';

    const whisperFetch = async () =>
      new Response(
        JSON.stringify({
          duration: 18.4,
          segments: [
            { start: 0, end: 8, text: 'We agreed to cap liability at twelve months of fees.' },
            { start: 8, end: 18, text: 'Confirmed by email on June 2.' }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const wRes = await transcribeAudioWithProvider({
      providerId: 'openai',
      model: 'gpt-4.1',
      apiKey: 'sk-test',
      fileName: 'call.mp3',
      audioDataUrl: fakeDataUrl,
      mimeType: 'audio/mpeg',
      fetchImpl: whisperFetch as typeof fetch
    });
    expect(wRes.segments.length).toBe(2);
    expect(wRes.text).toContain('[00:00]');
    expect(wRes.text).toContain('cap liability at twelve months');

    const geminiFetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '[00:00] Speaker 1: I acknowledge receipt of the demand letter.' }]
              }
            }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const gRes = await transcribeAudioWithProvider({
      providerId: 'gemini',
      model: 'gemini-2.5-flash',
      apiKey: 'AIza-test',
      fileName: 'voicemail.wav',
      audioDataUrl: fakeDataUrl,
      mimeType: 'audio/wav',
      fetchImpl: geminiFetch as typeof fetch
    });
    expect(gRes.text).toContain('acknowledge receipt of the demand letter');
    expect(gRes.engineLabel).toContain('Gemini');
  });
});

describe('PII Redactor, AES-256 Encrypted Backup, RECAP Docket Search, Deposition & Offline Intake', () => {
  it('redacts SSNs, EINs, financial accounts, DOBs, privilege blocks, and custom terms with CSV log', () => {
    const raw = [
      'Client SSN: 123-45-6789, EIN: 98-7654321, DOB: 04/15/1988, Account No. 453299887766.',
      'Project Apollo confidential roadmap.',
      'ATTORNEY-CLIENT PRIVILEGED: Outside counsel recommends settling below $80k.'
    ].join('\n');

    const res = redactLegalText(raw, { customTerms: ['Project Apollo'] });
    expect(res.totalRedactions).toBeGreaterThanOrEqual(6);
    expect(res.redactedText).not.toContain('123-45-6789');
    expect(res.redactedText).not.toContain('98-7654321');
    expect(res.redactedText).not.toContain('Project Apollo');
    expect(res.redactedText).toContain('[REDACTED — SSN (FRCP 5.2)]');
    expect(res.redactedText).toContain('ATTORNEY-CLIENT PRIVILEGED');
    expect(res.logCsv).toContain('FRCP 5.2(a)(1)');
  });

  it('encrypts and decrypts matter backups with AES-256-GCM and computes SHA-256 document hashes', async () => {
    const secretPayload = { matter: 'Acme v. Beta', privilegedNotes: ['Hold all emails'] };
    const env = await encryptJsonWithPassphrase(secretPayload, 'StrongPassphrase123!');
    expect(isEncryptedBundleEnvelope(env)).toBe(true);
    expect(env.ciphertextBase64).not.toContain('Acme');

    const decrypted = await decryptJsonWithPassphrase<typeof secretPayload>(env, 'StrongPassphrase123!');
    expect(decrypted).toEqual(secretPayload);

    await expect(decryptJsonWithPassphrase(env, 'WrongPass!')).rejects.toThrow(/Decryption failed/i);

    const hash = await sha256Hex('Executed Mutual NDA');
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('searches CourtListener RECAP federal dockets cleanly', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          count: 1,
          results: [
            {
              docket_id: 17442392,
              caseName: 'Epic Games, Inc. v. Apple Inc.',
              docketNumber: '4:20-cv-05640',
              court: 'District Court, N.D. California',
              court_id: 'cand',
              dateFiled: '2020-08-13',
              assignedTo: 'Yvonne Gonzalez Rogers',
              docket_absolute_url: '/docket/17442392/epic-games-inc-v-apple-inc/'
            }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const res = await searchCourtListenerRecapDockets({
      query: 'Epic Games Apple',
      court: 'cand',
      fetchImpl: mockFetch as typeof fetch
    });
    expect(res.hits.length).toBe(1);
    expect(res.hits[0].docketNumber).toBe('4:20-cv-05640');
    expect(res.hits[0].url).toContain('courtlistener.com/docket/17442392');
  });

  it('builds Bates-pinned Deposition Outlines and standalone Offline Client Intake HTML', () => {
    const proj: LegalProject = {
      schemaVersion: 1,
      id: 'p-depo',
      name: 'Acme v. Beta',
      matterType: 'litigation',
      jurisdiction: 'California (9th Cir.)',
      clientRole: 'Plaintiff',
      summary: '',
      batesPrefix: 'ACM',
      nextBatesNumber: 1,
      parties: [],
      deadlines: [],
      facts: [
        {
          id: 'f1',
          date: '2026-02-10',
          event: 'CFO signed SOW Amendment 1',
          batesOrPage: 'ACM-0002',
          issueTags: [],
          favorability: 'favorable',
          verificationStatus: 'verified',
          createdAt: '2026-02-11T00:00:00Z'
        }
      ],
      privilegeLog: [],
      notes: [],
      proofMatrix: [
        {
          id: 'pm1',
          claimOrDefense: 'Breach of Contract',
          elementName: 'Material Breach',
          burdenOfProof: 'Preponderance',
          supportingFacts: 'Invoice exceeded cap',
          adverseFacts: '',
          batesRefs: ['ACM-0002'],
          gapNotes: '',
          status: 'gap'
        }
      ],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z'
    };

    const outline = buildDepositionOutlineMarkdown({
      project: proj,
      documents: [],
      witnessName: 'John Smith',
      witnessRole: 'CFO',
      examinationType: 'cross_impeachment'
    });
    expect(outline).toContain('John Smith');
    expect(outline).toContain('ACM-0002');
    expect(outline).toContain('Material Breach');

    const intakeHtml = buildOfflineIntakeFormHtml({
      projectName: 'Acme v. Beta',
      governingState: 'California',
      preset: 'general_dispute'
    });
    expect(intakeHtml).toContain('docketkit_client_intake_v1');
    expect(intakeHtml).toContain('Acme v. Beta');
  });

  it('parses boolean legal search queries, searches local KB+Vault, and queries live CourtListener Case Law', async () => {
    const parsed = parseLegalSearchQuery('"summary judgment" state:CA -criminal');
    expect(parsed.exactPhrases).toContain('summary judgment');
    expect(parsed.stateFilterFromQuery).toBe('CA');
    expect(parsed.excludedTerms).toContain('criminal');

    const localRes = await searchAllLocalLegalSources({
      query: 'hearsay',
      limitPerKind: 4
    });
    expect(localRes.totalLocalHits).toBeGreaterThan(0);
    expect(localRes.officialLinks.length).toBeGreaterThanOrEqual(3);

    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              cluster_id: 108713,
              caseName: 'Celotex Corp. v. Catrett',
              citation: ['477 U.S. 317'],
              court: 'Supreme Court of the United States',
              dateFiled: '1986-06-25',
              snippet: 'Summary judgment under Rule 56...',
              absolute_url: '/opinion/111722/celotex-corp-v-catrett/'
            }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const opinions = await searchCourtListenerOpinions({
      query: 'Celotex summary judgment',
      fetchImpl: mockFetch as typeof fetch
    });
    expect(opinions.length).toBe(1);
    expect(opinions[0].caseName).toBe('Celotex Corp. v. Catrett');
    expect(opinions[0].citation).toBe('477 U.S. 317');
  });

  it('injects Authorization Token header for CourtListener API v4 calls when token is configured', async () => {
    let seenAuth = '';
    const captureFetch = async (_input: RequestInfo | URL, init?: RequestInit) => {
      const hdrs = init?.headers as Record<string, string> | undefined;
      seenAuth = hdrs?.Authorization || '';
      return new Response(JSON.stringify({ count: 0, results: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    };

    await searchCourtListenerOpinions({
      query: 'Twombly',
      apiToken: 'test-token-123',
      fetchImpl: captureFetch as typeof fetch
    });
    expect(seenAuth).toBe('Token test-token-123');

    seenAuth = '';
    await searchCourtListenerRecapDockets({
      query: 'Apple v. Epic',
      apiToken: 'recap-token-456',
      fetchImpl: captureFetch as typeof fetch
    });
    expect(seenAuth).toBe('Token recap-token-456');
  });

  it('searches current project chat threads when chatSessions are passed and supports chat-only scope', async () => {
    const res = await searchAllLocalLegalSources({
      query: 'arbitration carveout',
      kinds: ['chat_message'],
      chatSessions: [
        {
          id: 'sess_1',
          title: 'MSA Redline Strategy',
          autoTitled: true,
          projectId: 'proj_1',
          includeProjectContext: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
          messages: [
            {
              id: 'm1',
              role: 'user',
              content: 'Can we add an IP injunctive relief arbitration carveout to Section 12?',
              createdAt: '2026-01-01T00:01:00Z'
            }
          ],
          riskAlerts: [],
          workbench: {
            workflowPhase: 'analyze',
            citedKbIds: [],
            citedRuleIds: [],
            citedStateCodes: [],
            citedTemplateIds: [],
            citedDocIds: [],
            citedWebRefs: [],
            linkedArtifactIds: [],
            nextActions: []
          } as any
        }
      ]
    });
    expect(res.totalLocalHits).toBe(1);
    expect(res.hits[0].kind).toBe('chat_message');
    expect(res.hits[0].navTarget?.sessionId).toBe('sess_1');
    expect(res.hits[0].snippet).toContain('arbitration carveout');
  });
});
