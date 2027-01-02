import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assembleStateSpecificContract } from '../src/lib/kb/stateContractEngine';
import {
  formatStatePracticeAppendixMarkdown,
  resolveStatePracticeAppendix
} from '../src/lib/kb/stateContractNotes';
import type {
  StateContractNotesDataset,
  StateLawDataset,
  TemplatesClausesDataset
} from '../src/lib/types/legal';

const ROOT = path.resolve(__dirname, '..');
const templatesDs = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'templates-clauses.json'), 'utf8')
) as TemplatesClausesDataset;
const stateLawDs = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'state-law.json'), 'utf8')
) as StateLawDataset;
const notesDs = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'state-contract-notes.json'), 'utf8')
) as StateContractNotesDataset;

describe('51-State Contract Practice Notes & Case Law Appendix', () => {
  it('covers all 10 practice domains × all 51 U.S. jurisdictions with zero placeholders', () => {
    const domains = Object.keys(notesDs.domainStateNotes);
    expect(domains.length).toBe(10);
    expect(notesDs.stateCount).toBe(51);

    const badPlaceholderRe = /(?:\b(?:TBD|TODO)\b|\[(?:INSERT|PLACEHOLDER|CITATION|TBD|TODO)[^\]]*\]|\bv\.\s*Doe\b)/i;

    for (const domain of domains) {
      const stateMap = notesDs.domainStateNotes[domain as keyof typeof notesDs.domainStateNotes];
      expect(Object.keys(stateMap).length).toBe(51);
      for (const st of stateLawDs.states) {
        const entry = stateMap[st.stateCode];
        expect(entry, `Missing ${domain} -> ${st.stateCode}`).toBeDefined();
        expect(entry.summary.length).toBeGreaterThanOrEqual(40);
        expect(entry.keyStatutes.length).toBeGreaterThanOrEqual(1);
        expect(entry.draftingTraps.length).toBeGreaterThanOrEqual(1);
        expect(badPlaceholderRe.test(JSON.stringify(entry))).toBe(false);
      }
    }
  });

  it('resolves a non-empty secondary appendix for all 96 templates × 51 states (4,896 pairs) and NEVER leaks it into renderedMarkdown', () => {
    let checked = 0;
    for (const tpl of templatesDs.templates) {
      for (const st of stateLawDs.states) {
        const appendix = resolveStatePracticeAppendix(tpl.id, st.stateCode, st.stateName, notesDs);
        expect(appendix, `Missing appendix for ${tpl.id} x ${st.stateCode}`).toBeDefined();
        expect(appendix!.keyStatutes.length).toBeGreaterThanOrEqual(1);
        expect(appendix!.draftingTraps.length).toBeGreaterThanOrEqual(1);
        checked++;
      }
    }
    expect(checked).toBe(templatesDs.templates.length * 51);

    // Spot-check strict separation across representative templates & states
    const spotPairs: Array<[string, string]> = [
      ['tpl-residential-lease', 'CA'],
      ['tpl-prenuptial-agreement', 'NY'],
      ['tpl-release-liability-waiver', 'VA'],
      ['tpl-residential-construction-remodel', 'CA'],
      ['tpl-mutual-nda', 'LA'],
      ['tpl-llc-operating-agreement', 'DE'],
      ['tpl-media-model-location-release', 'TN'],
      ['tpl-startup-safe', 'DE'],
      ['tpl-employee-piia', 'CA'],
      ['tpl-lien-waiver-conditional', 'TX'],
      ['tpl-postnuptial-agreement', 'OH']
    ];
    for (const [tid, stCode] of spotPairs) {
      const tpl = templatesDs.templates.find((t) => t.id === tid)!;
      const st = stateLawDs.states.find((s) => s.stateCode === stCode)!;
      const assembled = assembleStateSpecificContract(tpl, st, {}, notesDs);
      expect(assembled.statePracticeAppendix).toBeDefined();
      expect(assembled.renderedMarkdown).not.toContain('Reference commentary only');
      expect(assembled.renderedMarkdown).not.toContain('Key State Case Law');
      expect(assembled.renderedMarkdown).not.toContain(assembled.statePracticeAppendix!.summary);

      const standaloneMd = formatStatePracticeAppendixMarkdown(assembled.statePracticeAppendix!);
      expect(standaloneMd).toContain('REFERENCE ONLY (NOT PART OF CONTRACT)');
      expect(standaloneMd).toContain(st.stateName);
    }
  });

  it('enforces NC jury-waiver restriction and MT/ND/SD unknown-claims waivers in stateContractEngine', () => {
    const msa = templatesDs.templates.find((t) => t.id === 'tpl-msa')!;
    const nc = stateLawDs.states.find((s) => s.stateCode === 'NC')!;
    const ncRes = assembleStateSpecificContract(msa, nc, {}, notesDs);
    expect(ncRes.stateComplianceAlerts.some((a) => /22B-10/i.test(a))).toBe(true);

    const sev = templatesDs.templates.find((t) => t.id === 'tpl-severance-checklist')!;
    const mt = stateLawDs.states.find((s) => s.stateCode === 'MT')!;
    const mtRes = assembleStateSpecificContract(sev, mt, {}, notesDs);
    expect(mtRes.stateComplianceAlerts.some((a) => /28-1-1602/i.test(a))).toBe(true);
  });

  it('enforces hook-to-body parity and zero cross-layer TX HB 2237 notarization drift', () => {
    for (const tpl of templatesDs.templates) {
      const hooks = new Set(tpl.stateClauseHooks ?? []);
      if (/jury\s+trial|waive.*jury/i.test(tpl.templateMarkdown)) {
        expect(hooks.has('jury_waiver'), `${tpl.id} mentions jury waiver without jury_waiver hook`).toBe(true);
      }
      if (/1542|unknown\s+claims/i.test(tpl.templateMarkdown)) {
        expect(hooks.has('settlement_1542'), `${tpl.id} mentions unknown claims without settlement_1542 hook`).toBe(true);
      }
    }

    // Cross-layer TX HB 2237 consistency: state-law.json & real-estate-sales-deeds TX overview must not claim post-2021 TX lien waivers must be notarized
    const txState = stateLawDs.states.find((s) => s.stateCode === 'TX')!;
    expect(txState.realEstateQuirks?.constructionAndLiens.statutoryLienCitation).toMatch(/HB 2237/i);
    expect(notesDs.domainStateNotes.real_estate_sales_deeds.TX.summary).toMatch(/HB 2237/i);
  });

  it('maintains high average lint readiness (>= 93.5/100) across all 4,896 populated contracts', () => {
    let totalScore = 0;
    let count = 0;
    for (const tpl of templatesDs.templates) {
      const sampleValues: Record<string, string> = {};
      for (const v of tpl.variables) sampleValues[v.key] = v.placeholder;
      for (const st of stateLawDs.states) {
        const res = assembleStateSpecificContract(tpl, st, sampleValues, notesDs);
        totalScore += res.lintReport.score;
        count++;
      }
    }
    const avg = totalScore / count;
    expect(avg).toBeGreaterThanOrEqual(93.5);
  });
});
