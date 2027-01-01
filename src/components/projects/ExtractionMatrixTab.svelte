<script lang="ts">
  import type { ProjectDocument } from '../../lib/types/legal';
  import { downloadTextFile } from '../../lib/utils/exportLegal';
  import {
    buildVaultExtractionMatrix,
    detectVaultContradictions,
    MATRIX_PRESETS,
    matrixToCsv,
    type MatrixPresetId
  } from '../../lib/utils/legalMatrix';

  interface Props {
    projectName: string;
    documents: ProjectDocument[];
    onOpenDocPage: (docId: string, pageNumber: number) => void;
  }

  let { projectName, documents, onOpenDocPage }: Props = $props();

  let preset = $state<MatrixPresetId>('ma_diligence');

  let matrix = $derived(buildVaultExtractionMatrix(documents, preset));
  let contradictions = $derived(detectVaultContradictions(documents));

  function exportCsv() {
    const csv = matrixToCsv(matrix);
    const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'matter';
    downloadTextFile(`${slug}-${preset}-matrix.csv`, csv, 'text/csv;charset=utf-8');
  }
</script>

<div class="matrix-wrap">
  <div class="matrix-toolbar">
    <div class="preset-group">
      <button
        type="button"
        class={['btn btn-sm', preset === 'ma_diligence' && 'btn-primary']}
        onclick={() => (preset = 'ma_diligence')}
      >
        🏢 {MATRIX_PRESETS.ma_diligence.label}
      </button>
      <button
        type="button"
        class={['btn btn-sm', preset === 'litigation_discovery' && 'btn-primary']}
        onclick={() => (preset = 'litigation_discovery')}
      >
        ⚖️ {MATRIX_PRESETS.litigation_discovery.label}
      </button>
    </div>
    <button
      type="button"
      class="btn btn-sm"
      disabled={documents.length === 0}
      onclick={exportCsv}
    >
      ⬇ Export Matrix (.csv)
    </button>
  </div>

  {#if contradictions.length > 0}
    <div class="contra-box">
      <strong>⚠️ Potential Cross-Document Contradictions &amp; Overrides Detected ({contradictions.length}):</strong>
      {#each contradictions as c}
        <div class="contra-item">
          <div>{c.summary}</div>
          <div class="contra-links">
            <button type="button" class="wiki-cite-chip wiki-cite-doc" onclick={() => onOpenDocPage(c.docA.docId, 1)}>
              📂 {c.docA.batesNumber} ({c.docA.docName})
            </button>
            <span>vs.</span>
            <button type="button" class="wiki-cite-chip wiki-cite-doc" onclick={() => onOpenDocPage(c.docB.docId, 1)}>
              📂 {c.docB.batesNumber} ({c.docB.docName})
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}

  {#if documents.length === 0}
    <div class="empty-msg">
      Upload 1 or more contracts, SOWs, invoices, pleadings, or `.eml` emails into the <strong>Discovery Vault</strong> to auto-populate this Bates-pinned Legal Extraction Matrix.
    </div>
  {:else}
    <div class="table-scroll">
      <table class="matrix-table">
        <thead>
          <tr>
            <th>Exhibit &amp; Bates</th>
            {#each matrix.columns as col}
              <th>{col.label}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each matrix.rows as row (row.docId)}
            <tr>
              <td class="doc-col">
                <strong>{row.docName}</strong>
                <div class="doc-sub"><code>{row.batesRange}</code> · {row.pageCount}p</div>
              </td>
              {#each matrix.columns as col}
                <td class={['cell-td', `risk-${row.cells[col.id]?.riskLevel || 'none'}`]}>
                  <div class="cell-val">{row.cells[col.id]?.value || '—'}</div>
                  {#if row.cells[col.id]?.batesNumber}
                    <button
                      type="button"
                      class="bates-jump"
                      onclick={() => onOpenDocPage(row.docId, row.cells[col.id]?.pageNumber || 1)}
                    >
                      {row.cells[col.id]?.batesNumber} ↗
                    </button>
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

<style>
  .matrix-wrap {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .matrix-toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .preset-group {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .contra-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1.5px solid var(--tier2-border);
    background: var(--tier2-bg);
    color: var(--tier2-text);
    font-size: 0.82rem;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .contra-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 6px;
    border-top: 1px solid var(--tier2-border);
  }

  .contra-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
  }

  .empty-msg {
    padding: 18px;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-md);
    color: var(--text-muted);
    font-size: 0.84rem;
  }

  .table-scroll {
    overflow-x: auto;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .matrix-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.78rem;
  }

  .matrix-table th,
  .matrix-table td {
    border: 1px solid var(--border-subtle);
    padding: 7px 8px;
    text-align: left;
    vertical-align: top;
  }

  .matrix-table th {
    background: var(--bg-subtle);
    font-weight: 700;
    white-space: nowrap;
  }

  .doc-col {
    min-width: 165px;
    background: var(--bg-surface);
  }

  .doc-sub {
    font-size: 0.72rem;
    color: var(--text-muted);
    margin-top: 2px;
  }

  .cell-td {
    min-width: 145px;
  }

  .cell-td.risk-critical {
    background: var(--tier1-bg);
    color: var(--tier1-text);
  }

  .cell-td.risk-high {
    background: var(--tier2-bg);
    color: var(--tier2-text);
  }

  .cell-val {
    line-height: 1.38;
  }

  .bates-jump {
    margin-top: 4px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    color: var(--brand);
    font-family: var(--font-mono);
    font-size: 0.69rem;
    padding: 1px 6px;
    border-radius: 4px;
    cursor: pointer;
  }

  .bates-jump:hover {
    border-color: var(--brand);
  }
</style>
