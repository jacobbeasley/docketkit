import { getPlaybookById } from '../kb';
import { getCachedFederalRuleById } from '../kb/federalRules';
import { getCachedStateLawByCode } from '../kb/stateLaw';
import type { ChatSession } from '../types/ai';
import type { CaseFact, LegalArtifact, LegalProject, PrivilegeLogEntry, RiskTier } from '../types/legal';
import { renderLegalMarkdown } from './markdown';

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
