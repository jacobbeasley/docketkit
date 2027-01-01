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

    expect(templatesClauses.templateCount).toBe(16);
    expect(templatesClauses.clauseCount).toBeGreaterThanOrEqual(10);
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
  });
});
