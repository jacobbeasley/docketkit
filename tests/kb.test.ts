import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEGAL_CALCULATOR_IDS } from '../src/lib/kb/calculators';
import { searchFederalRulesInMemory } from '../src/lib/kb/federalRules';
import { getPlaybookById, LEGAL_PLAYBOOKS } from '../src/lib/kb/index';
import { searchLegalGlossaryInMemory } from '../src/lib/kb/legalGlossary';
import { searchLegalKB } from '../src/lib/kb/search';
import { LEGAL_SKILLS } from '../src/lib/kb/skills';
import {
  buildDuckDuckGoStateSearchUrl,
  searchStateLawInMemory
} from '../src/lib/kb/stateLaw';
import {
  renderTemplateWithVariables,
  searchTemplatesAndClausesInMemory
} from '../src/lib/kb/templatesAndClauses';
import { searchProjectVaultDocuments } from '../src/lib/kb/vaultSearch';
import type {
  FederalRulesDataset,
  LegalGlossaryDataset,
  ProjectDocument,
  StateLawDataset,
  TemplatesClausesDataset
} from '../src/lib/types/legal';

const DATA_DIR = path.resolve(process.cwd(), 'public', 'data');

const federalRules: FederalRulesDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'federal-rules.json'), 'utf8')
);
const templatesClauses: TemplatesClausesDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'templates-clauses.json'), 'utf8')
);
const glossary: LegalGlossaryDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'legal-glossary.json'), 'utf8')
);
const stateLaw: StateLawDataset = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'state-law.json'), 'utf8')
);

describe('5-Tier Public-Domain Legal Knowledge Base Integrity & Retrieval', () => {
  it('validates all Tier 1 Playbooks have 0 broken relatedIds, ruleIds, templateIds, or calculators', () => {
    expect(LEGAL_PLAYBOOKS.length).toBeGreaterThanOrEqual(35);
    const ruleIds = new Set(federalRules.rules.map((r) => r.id));
    const templateIds = new Set(templatesClauses.templates.map((t) => t.id));
    const calcIds = new Set(LEGAL_CALCULATOR_IDS);

    for (const pb of LEGAL_PLAYBOOKS) {
      expect(pb.summary.length).toBeGreaterThan(20);
      expect(pb.elementsOrTest.length).toBeGreaterThan(0);
      expect(pb.keyAuthorities.length).toBeGreaterThan(0);
      expect(pb.criticalDeadlinesAndTraps.length).toBeGreaterThan(0);

      for (const rel of pb.relatedIds) {
        expect(getPlaybookById(rel), `Broken relatedId '${rel}' in '${pb.id}'`).toBeDefined();
      }
      for (const rId of pb.relatedRuleIds ?? []) {
        expect(ruleIds.has(rId), `Broken relatedRuleId '${rId}' in '${pb.id}'`).toBe(true);
      }
      for (const tId of pb.templateIds ?? []) {
        expect(templateIds.has(tId), `Broken templateId '${tId}' in '${pb.id}'`).toBe(true);
      }
      for (const cId of pb.calculators ?? []) {
        expect(calcIds.has(cId), `Broken calculator '${cId}' in '${pb.id}'`).toBe(true);
      }
    }
    expect(LEGAL_SKILLS.length).toBe(10);
  });

  it('retrieves accurate Tier 1 playbooks via BM25 + legal synonyms', () => {
    expect(searchLegalKB('motion to dismiss Twombly Iqbal')[0]?.playbook.id).toBe(
      'pleadings-rule12b6'
    );
    expect(searchLegalKB('delete emails before discovery')[0]?.playbook.id).toBe(
      'ediscovery-spoliation-37e'
    );
    expect(searchLegalKB('1099 contractor misclassification ABC test')[0]?.playbook.id).toBe(
      'flsa-worker-misclassification'
    );
    expect(searchLegalKB('hearsay business records FRE 803')[0]?.playbook.id).toBe(
      'hearsay-exceptions-fre801'
    );
    expect(searchLegalKB('arrested police questioning Miranda')[0]?.playbook.id).toBe(
      'fifth-sixth-miranda-counsel'
    );
  });

  it('validates Tier 2 Federal Rules, Tier 3 Templates/Clauses & Tier 4 Glossary retrieval', () => {
    expect(federalRules.count).toBeGreaterThanOrEqual(40);
    expect(searchFederalRulesInMemory(federalRules, 'FRCP 12(b)(6)')[0]?.id).toBe('frcp-12');
    expect(searchFederalRulesInMemory(federalRules, '28 U.S.C. 1332 diversity')[0]?.id).toBe(
      'usc-28-1332'
    );

    expect(templatesClauses.templateCount).toBeGreaterThanOrEqual(18);
    expect(templatesClauses.clauseCount).toBeGreaterThanOrEqual(12);
    const nda = searchTemplatesAndClausesInMemory(templatesClauses, 'mutual NDA', {
      kind: 'template'
    })[0];
    expect(nda?.id).toBe('tpl-mutual-nda');
    if (nda?.kind === 'template') {
      const rendered = renderTemplateWithVariables(nda, {
        effective_date: 'May 1, 2026',
        party_a_name: 'Acme Corp',
        party_b_name: 'Beta LLC',
        purpose: 'testing',
        term_years: '3',
        governing_state: 'Delaware'
      });
      expect(rendered).toContain('Acme Corp');
      expect(rendered).not.toContain('{{party_a_name}}');
    }

    expect(glossary.count).toBeGreaterThanOrEqual(40);
    expect(searchLegalGlossaryInMemory(glossary, 'de novo review')[0]?.id).toBe('gloss-de-novo');
  });

  it('validates all 51 jurisdictions (50 States + D.C.) in Tier 5 State Law KB & DuckDuckGo URLs', () => {
    expect(stateLaw.count).toBe(51);
    expect(stateLaw.states.length).toBe(51);

    const codes = new Set(stateLaw.states.map((s) => s.stateCode));
    for (const mustHave of ['CA', 'TX', 'NY', 'FL', 'IL', 'VA', 'CO', 'MA', 'WA', 'DC', 'WY']) {
      expect(codes.has(mustHave), `Missing state ${mustHave}`).toBe(true);
    }

    for (const st of stateLaw.states) {
      expect(st.officialDomains.length).toBeGreaterThanOrEqual(1);
      expect(st.officialResources.length).toBeGreaterThanOrEqual(2);
      for (const r of st.officialResources) {
        expect(r.url).toMatch(/^https:\/\//i);
      }
    }

    const ca = searchStateLawInMemory(stateLaw, 'California')[0];
    expect(ca.stateCode).toBe('CA');
    expect(ca.contractsAndEmployment.nonCompeteStatus).toBe('banned');
    expect(ca.privacyEvidenceAndConsumer.recordingConsent).toBe('all_party');
    const ddgUrl = buildDuckDuckGoStateSearchUrl(ca, 'non-compete statute');
    expect(ddgUrl).toContain('duckduckgo.com/?q=');
    expect(ddgUrl).toContain('site%3A');

    const va = searchStateLawInMemory(stateLaw, 'VA')[0];
    expect(va.civilProcedure.comparativeFaultRule).toBe('contributory');
  });

  it('searches across multi-page Project Vault discovery exhibits with exact Bates citations', () => {
    const docs: ProjectDocument[] = [
      {
        id: 'doc_msa',
        projectId: 'proj_1',
        name: 'Vendor-MSA.pdf',
        docType: 'contract',
        batesStart: 'ACME-00001',
        batesEnd: 'ACME-00002',
        mimeType: 'application/pdf',
        sizeBytes: 5000,
        pageCount: 2,
        extractedText: 'Page 1 standard recitals. Page 2 unlimited indemnification trap.',
        pages: [
          { pageNumber: 1, batesNumber: 'ACME-00001', text: 'Standard recitals and definitions.' },
          {
            pageNumber: 2,
            batesNumber: 'ACME-00002',
            text: 'Section 14.3: Customer agrees to unlimited indemnification for any third-party claim.'
          }
        ],
        legalExtract: {
          detectedDates: [],
          monetaryAmounts: [],
          sectionHeadings: [],
          definedTerms: [],
          detectedClauses: ['Indemnification'],
          detectedCitations: [],
          privilegeIndicators: [],
          piiIndicators: [],
          summaryLines: []
        },
        uploadedAt: '2026-05-01T00:00:00Z'
      }
    ];

    const hits = searchProjectVaultDocuments(docs, 'unlimited indemnification');
    expect(hits.length).toBe(1);
    expect(hits[0].batesNumber).toBe('ACME-00002');
    expect(hits[0].citationToken).toBe('[[doc:doc_msa:p2]]');

    // Graceful docType fallback when a contract is uploaded under a mismatched docType filter
    const fallbackHits = searchProjectVaultDocuments(docs, 'unlimited indemnification', {
      docType: 'evidence_exhibit'
    });
    expect(fallbackHits.length).toBe(1);
    expect(fallbackHits[0].batesNumber).toBe('ACME-00002');
  });

  it('enforces 5-tier KB completeness, depth, zero stubs, and multi-state statutory accuracy', () => {
    // Minimum scale bars across all 5 tiers
    expect(LEGAL_PLAYBOOKS.length).toBeGreaterThanOrEqual(44);
    expect(LEGAL_SKILLS.length).toBeGreaterThanOrEqual(10);
    expect(federalRules.rules.length).toBeGreaterThanOrEqual(64);
    expect(templatesClauses.templates.length).toBeGreaterThanOrEqual(18);
    expect(templatesClauses.clauses.length).toBeGreaterThanOrEqual(12);
    expect(glossary.entries.length).toBeGreaterThanOrEqual(54);
    expect(stateLaw.states.length).toBe(51);

    // Verify all 8 practice categories have >= 4 playbooks each
    const byCat = new Map<string, number>();
    for (const pb of LEGAL_PLAYBOOKS) {
      byCat.set(pb.category, (byCat.get(pb.category) ?? 0) + 1);
      expect(pb.summary.length).toBeGreaterThanOrEqual(80);
      expect(pb.elementsOrTest.length).toBeGreaterThanOrEqual(2);
      expect(pb.criticalDeadlinesAndTraps.length).toBeGreaterThanOrEqual(1);
    }
    expect(byCat.size).toBe(8);
    for (const [cat, cnt] of byCat.entries()) {
      expect(cnt, `Category ${cat} should have >= 4 playbooks`).toBeGreaterThanOrEqual(4);
    }

    // Verify key newly expanded federal statutes & playbooks resolve cleanly via search
    expect(searchLegalKB('bankruptcy automatic stay 362')[0]?.playbook.id).toBe('bankruptcy-automatic-stay');
    expect(searchLegalKB('FRCP 45 third party subpoena 14 day objection')[0]?.playbook.id).toBe('commercial-subpoena-third-party');
    expect(searchLegalKB('insurer duty to defend reservation of rights')[0]?.playbook.id).toBe('insurance-coverage-duty-to-defend');
    expect(searchLegalKB('M&A due diligence change of control anti-assignment')[0]?.playbook.id).toBe('corporate-ma-due-diligence');
    expect(searchLegalKB('FRAP 4 notice of appeal preservation JMOL')[0]?.playbook.id).toBe('appellate-preservation-frap');
    expect(searchFederalRulesInMemory(federalRules, 'OWBPA 21 day 7 day revocation')[0]?.id).toBe('usc-29-626-owbpa');
    expect(searchFederalRulesInMemory(federalRules, 'work made for hire 17 USC 204')[0]?.id).toBe('usc-17-101-204-wmfh');
    expect(searchFederalRulesInMemory(federalRules, 'double hearsay 805')[0]?.id).toBe('fre-805');

    // Deep quality bar across ALL 51 state profiles: rich content, zero placeholders, >= 2 SOL citations
    for (const st of stateLaw.states) {
      const serialized = JSON.stringify(st);
      expect(serialized.length, `${st.stateCode} profile too sparse`).toBeGreaterThanOrEqual(5000);
      expect(serialized, `${st.stateCode} contains stub/placeholder`).not.toMatch(/\b(TODO|TBD|lorem ipsum|placeholder)\b/i);
      expect(st.statutesOfLimitations.citations.length, `${st.stateCode} needs >= 2 SOL citations`).toBeGreaterThanOrEqual(2);
      expect(st.caveats.length, `${st.stateCode} needs caveats`).toBeGreaterThanOrEqual(1);
    }

    // Verify pure contributory negligence states (all 5) & key modern statutory reforms
    const byCode = Object.fromEntries(stateLaw.states.map((s) => [s.stateCode, s]));
    for (const code of ['AL', 'DC', 'MD', 'NC', 'VA']) {
      expect(byCode[code].civilProcedure.comparativeFaultRule, `${code} contributory`).toBe('contributory');
    }
    expect(byCode['CA'].contractsAndEmployment.nonCompeteSummary).toMatch(/925/);
    expect(byCode['FL'].civilProcedure.comparativeFaultRule).toBe('modified_51');
    expect(byCode['LA'].statutesOfLimitations.personalInjury).toMatch(/2\s*year|3493\.1/i);
    expect(byCode['WA'].contractsAndEmployment.nonCompeteSummary).toMatch(/49\.62/);
    expect(byCode['PA'].privacyEvidenceAndConsumer.recordingConsent).toBe('all_party');
  });
});
