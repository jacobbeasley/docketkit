import { describe, expect, it } from 'vitest';
import { createEmptyWorkbench } from '../src/lib/stores/sessions.svelte';
import type { ChatSession } from '../src/lib/types/ai';
import { renderLegalMarkdown } from '../src/lib/utils/markdown';
import { generateMatterBriefMarkdown } from '../src/lib/utils/exportLegal';

describe('Legal Markdown Renderer & Clickable Citation Chips', () => {
  it('renders all 8 DocketKit citation chip types cleanly', () => {
    const md = [
      'Review [[kb:contract-breach-remedies]], [[rule:frcp-12]], [[tpl:tpl-mutual-nda]],',
      '[[clause:clause-limitation-of-liability]], [[gloss:gloss-indemnification]], [[state:CA]],',
      '[[doc:doc_abc:p12]], and [[web:web-1]].'
    ].join(' ');

    const html = renderLegalMarkdown(md, [
      { id: 'web-1', title: 'Cal. Bus. & Prof. Code § 16600', url: 'https://leginfo.legislature.ca.gov/' }
    ]);

    expect(html).toContain('data-cite-kind="kb"');
    expect(html).toContain('data-cite-kind="rule"');
    expect(html).toContain('data-cite-kind="tpl"');
    expect(html).toContain('data-cite-kind="clause"');
    expect(html).toContain('data-cite-kind="gloss"');
    expect(html).toContain('data-cite-kind="state"');
    expect(html).toContain('data-cite-kind="doc"');
    expect(html).toContain('data-cite-page="12"');
    expect(html).toContain('href="https://leginfo.legislature.ca.gov/"');
  });

  it('escapes XSS payloads and rejects non-http(s) web citation URLs', () => {
    const md = `<script>alert("xss")</script>\n\nBad link: [[web:evil]]`;
    const html = renderLegalMarkdown(md, [
      { id: 'evil', title: 'Bad JS', url: 'javascript:alert(1)' }
    ]);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('javascript:');
  });

  it('renders markdown pipe tables, blockquotes, lists, and fenced code blocks', () => {
    const md = [
      '## Redline Comparison',
      '> **Note:** Review cap.',
      '',
      '| Clause | Risk |',
      '| --- | --- |',
      '| Indemnity | High |',
      '',
      '- Bullet one',
      '1. Numbered one',
      '```',
      'const x = "<tag>";',
      '```'
    ].join('\n');
    const html = renderLegalMarkdown(md);
    expect(html).toContain('<table class="md-table">');
    expect(html).toContain('<blockquote class="md-quote">');
    expect(html).toContain('<ul class="md-list">');
    expect(html).toContain('<ol class="md-list md-ol">');
    expect(html).toContain('&lt;tag&gt;');
  });
});

describe('Legal Matter IRAC Brief Export', () => {
  it('generates an unverified-work-product IRAC markdown brief with calculator & issues matrix', () => {
    const wb = createEmptyWorkbench();
    wb.riskTier = 2;
    wb.riskSummary = 'Uncapped indemnification + California non-compete voidness.';
    wb.iracNotes = {
      issue: 'Whether the post-employment non-compete is enforceable under CA law.',
      rule: 'Cal. Bus. & Prof. Code § 16600 voids employee non-competes.',
      application: 'Employee works in San Francisco, CA.',
      conclusion: 'Likely void and unenforceable.'
    };
    wb.issuesMatrix = [{ issue: 'Non-Compete Enforceability', strength: 'strong', note: '§ 16600' }];
    wb.calculatorResults = [
      {
        calculator: 'frcp_deadline_calculator',
        name: 'FRCP 6(a) Deadline',
        score: '2026-06-22',
        riskLevel: 'moderate',
        interpretation: 'Rolled past Juneteenth',
        recommendedAction: 'Confirm local rules.',
        breakdown: ['Start: 2026-05-29 + 21 days -> Juneteenth holiday -> Monday 2026-06-22'],
        disclaimer: 'Educational calculation only.',
        timestamp: '2026-06-01T00:00:00Z'
      }
    ];
    wb.citedKbIds = ['contract-breach-remedies'];
    wb.actionItemsAndNextSteps = ['Have California employment counsel review notice obligations.'];

    const session: ChatSession = {
      id: 'sess-1',
      projectId: null,
      title: 'CA Non-Compete Review',
      autoTitled: false,
      createdAt: '2026-06-01T00:00:00Z',
      updatedAt: '2026-06-01T00:00:00Z',
      includeProjectContext: true,
      messages: [],
      riskAlerts: [],
      workbench: wb
    };

    const md = generateMatterBriefMarkdown(session, null);
    expect(md).toContain('NOT LEGAL ADVICE');
    expect(md).toContain('Tier 2 — High Risk');
    expect(md).toContain('## IRAC Summary');
    expect(md).toContain('Cal. Bus. & Prof. Code § 16600');
    expect(md).toContain('## Deterministic Calculator Outputs');
    expect(md).toContain('FRCP 6(a) Deadline');
  });
});
