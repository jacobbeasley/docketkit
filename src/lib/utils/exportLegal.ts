import { getPlaybookById } from '../kb';
import { getCachedFederalRuleById } from '../kb/federalRules';
import { getCachedStateLawByCode } from '../kb/stateLaw';
import type { ChatSession } from '../types/ai';
import type { CaseFact, LegalArtifact, LegalProject, PrivilegeLogEntry, ProjectDocument, RiskTier } from '../types/legal';
import { renderLegalMarkdown } from './markdown';
import { buildTrackChangesDocxBytes, type RedlineComment } from './redlineDiff';

export const RISK_TIER_META: Record<
  RiskTier,
  { label: string; shortLabel: string; timeframe: string; icon: string; cssClass: string }
> = {
  1: {
    label: 'Tier 1 — Critical / Immediate Legal Action Required',
    shortLabel: 'Tier 1 · Critical',
    timeframe: 'Immediate (Rights / Imminent Cutoff / Hold)',
    icon: '🚨',
    cssClass: 'tier-1'
  },
  2: {
    label: 'Tier 2 — High Risk / Licensed Counsel Urgently Advised',
    shortLabel: 'Tier 2 · High Risk',
    timeframe: 'Prompt Counsel Review (Days–Weeks)',
    icon: '⚠️',
    cssClass: 'tier-2'
  },
  3: {
    label: 'Tier 3 — Moderate Risk / Active Matter or Negotiation',
    shortLabel: 'Tier 3 · Moderate',
    timeframe: 'Active Review & Strategy',
    icon: '⚖️',
    cssClass: 'tier-3'
  },
  4: {
    label: 'Tier 4 — Low-Moderate / Proactive Planning & Drafting',
    shortLabel: 'Tier 4 · Drafting',
    timeframe: 'Routine Review Cycle',
    icon: '📄',
    cssClass: 'tier-4'
  },
  5: {
    label: 'Tier 5 — Informational / Legal Reference Only',
    shortLabel: 'Tier 5 · Reference',
    timeframe: 'Educational Reference',
    icon: '📚',
    cssClass: 'tier-5'
  }
};

export function generateMatterBriefMarkdown(
  session: ChatSession,
  project: LegalProject | null
): string {
  const wb = session.workbench;
  const tierInfo = wb.riskTier ? RISK_TIER_META[wb.riskTier] : null;
  const lines: string[] = [];

  lines.push('# Legal Matter Analysis & IRAC Handoff Brief');
  lines.push(
    '> **NOTICE (NOT LEGAL ADVICE):** Prepared with **DocketKit** using a user-connected AI model. This work product is **unverified by a licensed attorney**. Independently Shepardize/KeyCite all citations and verify court deadlines and state statutes before relying on or filing.'
  );
  lines.push(`- **Prepared:** ${new Date().toLocaleString()}`);
  lines.push(`- **Session:** ${session.title}`);
  if (project) {
    lines.push(`- **Project / Matter:** ${project.name} (${project.matterType})`);
    lines.push(`- **Jurisdiction:** ${project.jurisdiction} | **Client Role:** ${project.clientRole}`);
  } else if (wb.jurisdictionDetected) {
    lines.push(`- **Jurisdiction Detected:** ${wb.jurisdictionDetected}`);
  }
  if (tierInfo) {
    lines.push(`- **Provisional Risk & Urgency Tier:** ${tierInfo.label}`);
  }
  lines.push('');

  if (wb.riskSummary) {
    lines.push(`## Executive Risk Summary\n${wb.riskSummary}\n`);
  }

  if (wb.iracNotes.issue || wb.iracNotes.rule || wb.iracNotes.application || wb.iracNotes.conclusion) {
    lines.push('## IRAC Summary');
    if (wb.iracNotes.issue) lines.push(`- **Issue:** ${wb.iracNotes.issue}`);
    if (wb.iracNotes.rule) lines.push(`- **Rule:** ${wb.iracNotes.rule}`);
    if (wb.iracNotes.application) lines.push(`- **Application:** ${wb.iracNotes.application}`);
    if (wb.iracNotes.conclusion) lines.push(`- **Conclusion:** ${wb.iracNotes.conclusion}`);
    lines.push('');
  }

  if (wb.issuesMatrix.length > 0) {
    lines.push('## Legal Issues Matrix');
    for (const item of wb.issuesMatrix) {
      lines.push(`- **[${item.strength.toUpperCase()}] ${item.issue}**${item.note ? ` — ${item.note}` : ''}`);
    }
    lines.push('');
  }

  if (wb.calculatorResults.length > 0) {
    lines.push('## Deterministic Calculator Outputs');
    for (const c of wb.calculatorResults) {
      lines.push(`- **${c.name}:** ${c.score} — ${c.interpretation}`);
    }
    lines.push('');
  }

  if (wb.actionItemsAndNextSteps.length > 0) {
    lines.push('## Recommended Next Steps for Counsel Review');
    for (const step of wb.actionItemsAndNextSteps) {
      lines.push(`- [ ] ${step}`);
    }
    lines.push('');
  }

  const refs: string[] = [];
  for (const id of wb.citedKbIds) {
    const pb = getPlaybookById(id);
    if (pb) refs.push(`- Playbook: ${pb.title} (${pb.jurisdictionScope})`);
  }
  for (const id of wb.citedRuleIds) {
    const r = getCachedFederalRuleById(id);
    if (r) refs.push(`- Rule: ${r.ruleNumber} — ${r.title} (${r.officialUrl})`);
  }
  for (const code of wb.citedStateCodes) {
    const st = getCachedStateLawByCode(code);
    if (st) refs.push(`- State Law: ${st.stateName} (${st.stateCode}) — ${st.officialResources[0]?.url ?? ''}`);
  }
  for (const w of wb.citedWebRefs) {
    refs.push(`- External MCP Reference: ${w.title} (${w.url})`);
  }
  if (refs.length > 0) {
    lines.push('## Cited Authorities & Sources');
    lines.push(...refs);
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports a Work Product Draft (brief, memo, contract, redline report) as a clean
 * Microsoft Word-compatible `.doc` HTML file with legal typography — zero npm deps!
 */
export function exportArtifactAsWordDoc(artifact: LegalArtifact, projectName?: string): void {
  const bodyHtml = renderLegalMarkdown(artifact.contentMarkdown);
  const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head>
<meta charset="utf-8" />
<title>${artifact.title.replace(/</g, '&lt;')}</title>
<style>
  @page { margin: 1in; }
  body { font-family: Georgia, 'Times New Roman', serif; font-size: 11.5pt; line-height: 1.5; color: #111; }
  .banner { border: 1px solid #991b1b; background: #fef2f2; color: #7f1d1d; padding: 8pt 10pt; margin-bottom: 14pt; font-family: Arial, sans-serif; font-size: 9pt; }
  h1, h2, h3, h4 { color: #1b365d; }
  table { border-collapse: collapse; width: 100%; margin: 10pt 0; font-size: 10pt; }
  th, td { border: 1px solid #cbd5e1; padding: 5pt 7pt; text-align: left; }
  th { background: #f1f5f9; }
  blockquote { border-left: 3pt solid #1b365d; margin: 8pt 0; padding: 4pt 10pt; background: #f8fafc; }
</style>
</head>
<body>
  <div class="banner">
    <strong>UNVERIFIED AI WORK PRODUCT — REVIEW BY LICENSED COUNSEL REQUIRED.</strong>
    Prepared in DocketKit${projectName ? ` · Matter: ${projectName.replace(/</g, '&lt;')}` : ''} · Status: ${artifact.status.toUpperCase()} · Exported: ${new Date().toLocaleString()}. Verify all citations, local rules, and statutory text before relying or filing.
  </div>
  ${bodyHtml}
</body>
</html>`;

  const slug = artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'draft';
  downloadTextFile(`${slug}.doc`, htmlDoc, 'application/msword;charset=utf-8');
}

function csvCell(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportChronologyCsv(projectName: string, facts: CaseFact[]): void {
  const header = ['Date', 'Event', 'Bates / Page', 'Favorability', 'Issue Tags', 'Quote', 'Status'];
  const rows = facts.map((f) => [
    f.date,
    f.event,
    f.batesOrPage || '',
    f.favorability,
    f.issueTags.join('; '),
    f.quote || '',
    f.verificationStatus
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'matter';
  downloadTextFile(`${slug}-chronology.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportPrivilegeLogCsv(projectName: string, entries: PrivilegeLogEntry[]): void {
  const header = ['Bates Range', 'Date', 'Author', 'Recipients', 'Description', 'Privilege Claim', 'Basis'];
  const rows = entries.map((e) => [
    e.batesRange,
    e.date,
    e.author,
    e.recipients,
    e.documentDescription,
    e.privilegeClaim,
    e.basis
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'matter';
  downloadTextFile(`${slug}-privilege-log.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportTrackChangesDocx(options: {
  title: string;
  originalText: string;
  revisedText: string;
  comments?: RedlineComment[];
  projectName?: string;
}): void {
  const bytes = buildTrackChangesDocxBytes(options);
  const blob = new Blob([bytes.slice()], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = options.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'redline';
  a.href = url;
  a.download = `${slug}-redline.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates a court-ready printable Bates-stamped Exhibit Packet HTML file
 * with cover index table, per-page corner Bates stamps, and CSS page breaks.
 */
export function buildBatesPacketHtml(projectName: string, documents: ProjectDocument[]): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const indexRows = documents
    .map(
      (d, idx) =>
        `<tr><td>Ex. ${idx + 1}</td><td>${esc(d.name)}</td><td>${esc(d.docType)}</td><td><code>${esc(d.batesStart)}</code> – <code>${esc(d.batesEnd)}</code></td><td>${d.pageCount}</td></tr>`
    )
    .join('\n');

  const pageBlocks = documents
    .flatMap((d, dIdx) =>
      d.pages.map(
        (pg) => `<section class="bates-page">
  <header class="bates-head">
    <span>Exhibit ${dIdx + 1}: ${esc(d.name)} (Page ${pg.pageNumber} of ${d.pageCount})</span>
    <span class="bates-stamp">${esc(pg.batesNumber)}</span>
  </header>
  <pre class="bates-body">${esc(pg.text)}</pre>
  <footer class="bates-foot">
    <span>${esc(projectName)} · DocketKit Discovery Packet</span>
    <span class="bates-stamp">${esc(pg.batesNumber)}</span>
  </footer>
</section>`
      )
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Bates Exhibit Packet — ${esc(projectName)}</title>
<style>
  @page { margin: 0.75in; }
  body { font-family: Georgia, serif; color: #111; margin: 20px; }
  h1 { color: #1b365d; margin-bottom: 6px; }
  table { border-collapse: collapse; width: 100%; margin: 14px 0 28px; font-family: Arial, sans-serif; font-size: 10pt; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; }
  .bates-page { page-break-before: always; border: 1px solid #cbd5e1; padding: 18px; margin-bottom: 24px; }
  .bates-head, .bates-foot { display: flex; justify-content: space-between; align-items: center; font-family: Arial, sans-serif; font-size: 9pt; color: #475569; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
  .bates-foot { border-bottom: none; border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 12px; margin-bottom: 0; }
  .bates-stamp { font-family: Consolas, monospace; font-weight: 800; color: #1b365d; border: 1.5px solid #1b365d; padding: 2px 7px; border-radius: 3px; }
  .bates-body { white-space: pre-wrap; font-family: Georgia, serif; font-size: 10.5pt; line-height: 1.5; margin: 0; }
</style>
</head>
<body>
  <h1>Bates-Stamped Discovery Exhibit Packet</h1>
  <p><strong>Matter:</strong> ${esc(projectName)} · <strong>Generated:</strong> ${new Date().toLocaleString()} · <strong>Exhibits:</strong> ${documents.length}</p>
  <table>
    <thead><tr><th>Exhibit</th><th>Document Name</th><th>Type</th><th>Bates Range</th><th>Pages</th></tr></thead>
    <tbody>${indexRows}</tbody>
  </table>
  ${pageBlocks}
</body>
</html>`;
}

export function exportBatesPacketHtml(projectName: string, documents: ProjectDocument[]): void {
  const html = buildBatesPacketHtml(projectName, documents);
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'matter';
  downloadTextFile(`${slug}-bates-packet.html`, html, 'text/html;charset=utf-8');
}
