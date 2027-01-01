import { beforeEach, describe, expect, it } from 'vitest';
import { projectsStore } from '../src/lib/stores/projects.svelte';
import { sessionsStore } from '../src/lib/stores/sessions.svelte';
import { STORAGE_PREFIX, wipeDocketKitStorage } from '../src/lib/stores/storage';
import { clearAllVaultData } from '../src/lib/stores/vaultDb';
import { createPastedTextAttachment } from '../src/lib/utils/attachments';
import { redactHeaders, redactUrl, sanitizeForTrace } from '../src/lib/utils/traceSanitizer';

describe('Multi-Project Store, IndexedDB Vault Fallback, Ethical Wall & Sanitizer', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    await clearAllVaultData();
    projectsStore.reloadFromStorage();
    sessionsStore.reloadFromStorage();
    await projectsStore.hydrateVault();
  });

  it('isolates documents, facts, and drafts across separate legal projects (ethical wall)', async () => {
    const p1 = projectsStore.createProject({
      name: 'Acme SaaS MSA',
      matterType: 'contract_review',
      jurisdiction: 'California',
      jurisdictionStateCode: 'CA',
      batesPrefix: 'ACME'
    });
    const p2 = projectsStore.createProject({
      name: 'Beta Landlord Dispute',
      matterType: 'real_estate_consumer',
      jurisdiction: 'Texas',
      jurisdictionStateCode: 'TX',
      batesPrefix: 'BETA'
    });

    const att = createPastedTextAttachment(
      '--- Page 1 ---\nAcme MSA Section 1\n--- Page 2 ---\nUnlimited Indemnification Clause',
      'Acme-MSA.txt'
    );
    const doc = await projectsStore.addAttachmentToVault(p1.id, att, 'contract');
    expect(doc).not.toBeNull();
    expect(doc?.batesStart).toBe('ACME-00001');
    expect(doc?.batesEnd).toBe('ACME-00002');

    const draft = await projectsStore.saveArtifactDraft({
      projectId: p1.id,
      kind: 'contract_redline_report',
      title: 'Acme Redline v1',
      contentMarkdown: '# Redline Report\n- Cap liability at 12 months fees.'
    });
    const draftV2 = await projectsStore.saveArtifactDraft({
      projectId: p1.id,
      artifactId: draft.id,
      kind: 'contract_redline_report',
      title: 'Acme Redline v2',
      contentMarkdown: '# Redline Report v2\n- Mutual indemnity added.',
      revisionNote: 'Added mutual indemnity'
    });
    expect(draftV2.revisions.length).toBe(1);
    expect(draftV2.revisions[0].contentMarkdown).toContain('12 months fees');

    const p1Docs = await projectsStore.getProjectDocuments(p1.id);
    const p2Docs = await projectsStore.getProjectDocuments(p2.id);
    expect(p1Docs.length).toBe(1);
    expect(p2Docs.length).toBe(0);

    const p1Arts = await projectsStore.getProjectArtifacts(p1.id);
    const p2Arts = await projectsStore.getProjectArtifacts(p2.id);
    expect(p1Arts.length).toBe(1);
    expect(p2Arts.length).toBe(0);
  });

  it('exports and re-imports portable .docketkit.json project bundles cleanly', async () => {
    const p = projectsStore.createProject({
      name: 'Export Test Matter',
      jurisdiction: 'New York',
      jurisdictionStateCode: 'NY'
    });
    projectsStore.addParty(p.id, { name: 'Plaintiff Corp', role: 'Plaintiff' });
    projectsStore.addDeadline(p.id, {
      label: 'FRCP 12(a) Answer Due',
      date: '2026-06-15',
      type: 'filing',
      status: 'upcoming',
      ruleBasis: 'FRCP 12(a)(1)(A)'
    });
    await projectsStore.addAttachmentToVault(
      p.id,
      createPastedTextAttachment('Demand letter demanding $80,000.', 'Demand.txt')
    );

    const bundle = await projectsStore.exportBundle([p.id], true);
    expect(bundle.format).toBe('docketkit_project_bundle_v1');
    expect(bundle.projects.length).toBe(1);
    expect(bundle.documents.length).toBe(1);

    await clearAllVaultData();
    const importedCount = await projectsStore.importBundle(bundle, 'replace');
    expect(importedCount).toBe(1);
    expect(projectsStore.projects[0].name).toBe('Export Test Matter');
    expect(projectsStore.projects[0].deadlines.length).toBe(1);
    const restoredDocs = await projectsStore.getProjectDocuments(p.id);
    expect(restoredDocs.length).toBe(1);
  });

  it('selectively wipes only docketkit_v1_* keys and preserves unrelated apps', () => {
    window.localStorage.setItem('triagekit_v1_profile', '{"keep":true}');
    window.localStorage.setItem(`${STORAGE_PREFIX}projects`, '{"wiped":true}');
    const res = wipeDocketKitStorage();
    expect(res.removedLocal).toBeGreaterThanOrEqual(1);
    expect(window.localStorage.getItem('triagekit_v1_profile')).toBe('{"keep":true}');
    expect(window.localStorage.getItem(`${STORAGE_PREFIX}projects`)).toBeNull();
  });

  it('redacts MCP auth headers, query tokens, and API keys in traceSanitizer', () => {
    const headers = redactHeaders({
      Authorization: 'Bearer secret-token-123',
      'X-Api-Key': 'tvly-1234567890abcdef12345',
      'Content-Type': 'application/json'
    });
    expect(headers.Authorization).toBe('[REDACTED]');
    expect(headers['X-Api-Key']).toBe('[REDACTED]');
    expect(headers['Content-Type']).toBe('application/json');

    expect(redactUrl('https://mcp.tavily.com/mcp/?tavilyApiKey=tvly-secret999&mode=fast')).toBe(
      'https://mcp.tavily.com/mcp/?tavilyApiKey=REDACTED&mode=fast'
    );

    const sanitized = sanitizeForTrace({
      endpoint: 'https://mcp.tavily.com/mcp/?api_key=abc123456',
      token: 'my-secret',
      note: 'safe text'
    }) as Record<string, unknown>;
    expect(sanitized.endpoint).toBe('https://mcp.tavily.com/mcp/?api_key=REDACTED');
    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.note).toBe('safe text');
  });
});
