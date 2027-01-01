<script lang="ts">
  import type { LegalProject, ProjectDocument } from '../../lib/types/legal';
  import { downloadTextFile } from '../../lib/utils/exportLegal';
  import { redactLegalText, type RedactionResult } from '../../lib/utils/redactor';

  interface Props {
    project: LegalProject;
    vaultDocs: ProjectDocument[];
  }

  let { project, vaultDocs }: Props = $props();

  let sourceLabel = $state('exhibit');
  let rawText = $state('');
  let redactSsn = $state(true);
  let redactEin = $state(true);
  let redactFinancial = $state(true);
  let redactDob = $state(true);
  let redactEmailPhone = $state(false);
  let redactPrivilege = $state(true);
  let customTermsRaw = $state('');

  let result = $derived<RedactionResult | null>(
    rawText.trim()
      ? redactLegalText(rawText, {
          redactSsn,
          redactEin,
          redactFinancial,
          redactDob,
          redactEmailPhone,
          redactPrivilegeBlocks: redactPrivilege,
          customTerms: customTermsRaw.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean)
        })
      : null
  );

  function loadVaultDoc(docId: string) {
    const d = vaultDocs.find((x) => x.id === docId);
    if (!d) return;
    sourceLabel = d.name.replace(/\.[^.]+$/, '');
    rawText = d.extractedText;
  }
</script>

<div class="red-panel">
  <h3>🔒 1-Click PII &amp; Privilege Redaction Scrubber (FRCP 5.2 &amp; 26(b)(5))</h3>
  <p class="muted">
    Deterministically scrub SSNs, EINs, financial accounts, DOBs, attorney-client privileged blocks, and custom confidential terms before discovery production or cloud-AI upload.
  </p>

  <div class="red-top">
    {#if vaultDocs.length > 0}
      <select class="field-select doc-sel" onchange={(e) => loadVaultDoc((e.target as HTMLSelectElement).value)}>
        <option value="">Load a Discovery Vault exhibit…</option>
        {#each vaultDocs as d}
          <option value={d.id}>{d.batesStart} — {d.name}</option>
        {/each}
      </select>
    {/if}
    <input
      class="field-input custom-in"
      placeholder="Custom confidential terms to redact (comma-separated, e.g. Project Apollo, Minor Name)"
      bind:value={customTermsRaw}
    />
  </div>

  <div class="chk-row">
    <label class="chk"><input type="checkbox" bind:checked={redactSsn} /> SSNs</label>
    <label class="chk"><input type="checkbox" bind:checked={redactEin} /> Tax IDs / EINs</label>
    <label class="chk"><input type="checkbox" bind:checked={redactFinancial} /> Bank / Card #s</label>
    <label class="chk"><input type="checkbox" bind:checked={redactDob} /> Dates of Birth</label>
    <label class="chk"><input type="checkbox" bind:checked={redactPrivilege} /> Privileged Blocks</label>
    <label class="chk"><input type="checkbox" bind:checked={redactEmailPhone} /> Emails &amp; Phones</label>
  </div>

  <div class="red-split">
    <div>
      <label class="field-label" for="red-src">Original Exhibit Text</label>
      <textarea
        id="red-src"
        rows="10"
        class="field-textarea mono"
        placeholder="Load a Vault exhibit above or paste text containing SSNs, account numbers, or privileged notes..."
        bind:value={rawText}
      ></textarea>
    </div>
    <div>
      <label class="field-label" for="red-out">
        Redacted Output ({result ? `${result.totalRedactions} redaction${result.totalRedactions === 1 ? '' : 's'}` : '0'})
      </label>
      <textarea
        id="red-out"
        rows="10"
        readonly
        class="field-textarea mono"
        value={result?.redactedText || ''}
      ></textarea>
    </div>
  </div>

  {#if result}
    <div class="red-actions">
      <button
        type="button"
        class="btn btn-sm btn-primary"
        onclick={() =>
          downloadTextFile(
            `${sourceLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-REDACTED.txt`,
            result.redactedText,
            'text/plain;charset=utf-8'
          )}
      >
        ⬇ Download Redacted Copy (.txt)
      </button>
      <button
        type="button"
        class="btn btn-sm"
        disabled={result.totalRedactions === 0}
        onclick={() =>
          downloadTextFile(
            `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-redaction-log.csv`,
            result.logCsv,
            'text/csv;charset=utf-8'
          )}
      >
        ⬇ Download FRCP 26(b)(5) Redaction Log (.csv)
      </button>
    </div>
  {/if}
</div>

<style>
  .red-panel { display: flex; flex-direction: column; gap: 10px; }
  h3 { margin: 0; font-size: 1rem; }
  .muted { margin: 0; font-size: 0.8rem; color: var(--text-muted); }
  .red-top, .chk-row, .red-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .doc-sel { max-width: 260px; }
  .custom-in { flex: 1; min-width: 220px; }
  .chk { display: inline-flex; align-items: center; gap: 5px; font-size: 0.8rem; cursor: pointer; }
  .red-split { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .mono { font-family: var(--font-mono); font-size: 0.78rem; }
  @media (max-width: 780px) { .red-split { grid-template-columns: 1fr; } }
</style>
