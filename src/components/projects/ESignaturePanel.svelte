<script lang="ts">
  import type { LegalArtifact, LegalProject } from '../../lib/types/legal';
  import { sha256Hex } from '../../lib/utils/cryptoBackup';
  import { downloadTextFile } from '../../lib/utils/exportLegal';
  import { renderLegalMarkdown } from '../../lib/utils/markdown';

  interface Props {
    project: LegalProject;
    artifacts: LegalArtifact[];
  }

  let { project, artifacts }: Props = $props();

  let docTitle = $state('');
  let docBody = $state('');
  let signerName = $state('');
  let signerTitle = $state('');
  let sigMode = $state<'draw' | 'type'>('draw');
  let typedSig = $state('');

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let drawing = $state(false);
  let drawnDataUrl = $state('');

  let certHash = $state('');
  let signedAtIso = $state('');

  function loadDraft(artId: string) {
    const a = artifacts.find((x) => x.id === artId);
    if (!a) return;
    docTitle = a.title;
    docBody = a.contentMarkdown;
    certHash = '';
  }

  function startDraw(e: PointerEvent) {
    if (!canvasEl) return;
    drawing = true;
    const rect = canvasEl.getBoundingClientRect();
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    canvasEl.setPointerCapture(e.pointerId);
  }

  function moveDraw(e: PointerEvent) {
    if (!drawing || !canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  }

  function endDraw() {
    if (!drawing || !canvasEl) return;
    drawing = false;
    drawnDataUrl = canvasEl.toDataURL('image/png');
  }

  function clearCanvas() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    ctx?.clearRect(0, 0, canvasEl.width, canvasEl.height);
    drawnDataUrl = '';
  }

  async function generateSignedCertificate() {
    if (!docBody.trim() || !signerName.trim()) return;
    signedAtIso = new Date().toISOString();
    certHash = await sha256Hex(`${docTitle}\n${docBody}\n${signerName}\n${signedAtIso}`);
  }

  function exportPrintableSignedHtml() {
    if (!certHash) return;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const sigBlock =
      sigMode === 'draw' && drawnDataUrl
        ? `<img src="${drawnDataUrl}" alt="Signature" style="max-height:76px;border-bottom:1px solid #0f172a;" />`
        : `<div style="font-family:Georgia,serif;font-style:italic;font-size:28px;border-bottom:1px solid #0f172a;display:inline-block;padding:4px 18px;">/s/ ${esc(typedSig || signerName)}</div>`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(docTitle || project.name)} — Executed Copy</title>
<style>
  body { font-family: Georgia, serif; max-width: 780px; margin: 28px auto; padding: 0 20px; color: #0f172a; line-height: 1.55; }
  .cert { margin-top: 28px; padding: 16px; border: 1.5px solid #1e3a5f; border-radius: 8px; background: #f8fafc; font-family: -apple-system, sans-serif; font-size: 0.85rem; }
  code { font-family: monospace; word-break: break-all; }
</style>
</head>
<body>
  <div>${renderLegalMarkdown(docBody)}</div>
  <div class="cert">
    <h3 style="margin:0 0 10px;color:#1e3a5f;">LOCAL ELECTRONIC EXECUTION &amp; INTEGRITY CERTIFICATE (E-SIGN / UETA)</h3>
    <div style="margin-bottom:10px;">${sigBlock}</div>
    <div><strong>Signer:</strong> ${esc(signerName)}${signerTitle ? ` (${esc(signerTitle)})` : ''}</div>
    <div><strong>Matter:</strong> ${esc(project.name)} (${esc(project.jurisdiction)})</div>
    <div><strong>Timestamp (UTC):</strong> ${esc(signedAtIso)}</div>
    <div><strong>SHA-256 Document Fingerprint:</strong> <code>${certHash}</code></div>
    <p style="margin:10px 0 0;color:#475569;font-size:0.78rem;">Notice: Local client-side electronic signature generated via DocketKit. Electronic signatures do NOT substitute for in-person notarization or witness attestation where required by state statute (e.g., Wills, Deeds, or Powers of Attorney).</p>
  </div>
</body>
</html>`;
    const slug = (docTitle || project.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'executed-contract';
    downloadTextFile(`${slug}-signed-packet.html`, html, 'text/html;charset=utf-8');
  }
</script>

<div class="esig-panel">
  <h3>✍️ Local E-Signature Pad &amp; SHA-256 Execution Certificate</h3>
  <p class="muted">
    Sign any contract draft locally in your browser (100% private, zero cloud upload) and export a printable execution packet stamped with a cryptographic SHA-256 integrity hash.
  </p>

  <div class="esig-grid">
    <div>
      <label class="field-label" for="es-pick">Load Saved Project Draft</label>
      <select id="es-pick" class="field-select" onchange={(e) => loadDraft((e.target as HTMLSelectElement).value)}>
        <option value="">Select a Work Product Studio draft…</option>
        {#each artifacts as a}
          <option value={a.id}>{a.title}</option>
        {/each}
      </select>
    </div>
    <div>
      <label class="field-label" for="es-title">Document Title</label>
      <input id="es-title" class="field-input" placeholder="e.g., Mutual NDA — Acme & Beta" bind:value={docTitle} />
    </div>
    <div>
      <label class="field-label" for="es-name">Signer Full Legal Name *</label>
      <input id="es-name" class="field-input" placeholder="e.g., Jane Doe" bind:value={signerName} />
    </div>
    <div>
      <label class="field-label" for="es-role">Title / Capacity (Optional)</label>
      <input id="es-role" class="field-input" placeholder="e.g., Managing Member / Individual" bind:value={signerTitle} />
    </div>
  </div>

  <div>
    <label class="field-label" for="es-body">Contract Text to Execute</label>
    <textarea
      id="es-body"
      rows="6"
      class="field-textarea"
      placeholder="Load a draft above or paste the final agreement text here..."
      bind:value={docBody}
    ></textarea>
  </div>

  <div class="sig-area">
    <div class="sig-tabs">
      <button type="button" class={['btn btn-sm', sigMode === 'draw' && 'btn-primary']} onclick={() => (sigMode = 'draw')}>
        🖊️ Draw Signature
      </button>
      <button type="button" class={['btn btn-sm', sigMode === 'type' && 'btn-primary']} onclick={() => (sigMode = 'type')}>
        ⌨️ Type Signature
      </button>
      {#if sigMode === 'draw'}
        <button type="button" class="btn btn-ghost btn-sm" onclick={clearCanvas}>Clear Pad</button>
      {/if}
    </div>

    {#if sigMode === 'draw'}
      <canvas
        bind:this={canvasEl}
        width="520"
        height="130"
        class="sig-canvas"
        onpointerdown={startDraw}
        onpointermove={moveDraw}
        onpointerup={endDraw}
        onpointercancel={endDraw}
      ></canvas>
    {:else}
      <input
        class="field-input typed-sig-input"
        placeholder="Type your signature (e.g., Jane Doe)"
        bind:value={typedSig}
      />
    {/if}
  </div>

  <div class="esig-actions">
    <button
      type="button"
      class="btn btn-sm btn-primary"
      disabled={!docBody.trim() || !signerName.trim()}
      onclick={() => void generateSignedCertificate()}
    >
      🔐 Generate SHA-256 Execution Certificate
    </button>
    {#if certHash}
      <button type="button" class="btn btn-sm" onclick={exportPrintableSignedHtml}>
        ⬇ Download Printable Signed Packet (.html)
      </button>
    {/if}
  </div>

  {#if certHash}
    <div class="cert-box">
      <strong>✓ Execution Certificate Generated (E-SIGN / UETA Local Copy)</strong>
      <div><strong>Signer:</strong> {signerName}{signerTitle ? ` (${signerTitle})` : ''} · <strong>UTC:</strong> {signedAtIso}</div>
      <div><strong>SHA-256 Hash:</strong> <code>{certHash}</code></div>
    </div>
  {/if}
</div>

<style>
  .esig-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h3 { margin: 0; font-size: 1rem; }
  .muted { margin: 0; font-size: 0.8rem; color: var(--text-muted); }

  .esig-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .sig-area {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .sig-tabs,
  .esig-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .sig-canvas {
    width: 100%;
    max-width: 520px;
    height: 130px;
    border: 1.5px dashed var(--border-strong);
    border-radius: var(--radius-md);
    background: #ffffff;
    touch-action: none;
    cursor: crosshair;
  }

  .typed-sig-input {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 1.25rem;
    max-width: 420px;
  }

  .cert-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background: var(--tier5-bg);
    border: 1px solid var(--tier5-border);
    color: var(--tier5-text);
    font-size: 0.8rem;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .cert-box code {
    word-break: break-all;
  }

  @media (max-width: 720px) {
    .esig-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
