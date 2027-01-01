/**
 * Deterministic Deposition & Witness Impeachment Outline Builder +
 * Standalone Offline Client Intake Questionnaire Generator (HTML + JSON import).
 */

import type { LegalProject, ProjectDocument } from '../types/legal';
import { detectVaultContradictions } from './legalMatrix';

export interface DepositionOutlineInput {
  project: LegalProject;
  documents: ProjectDocument[];
  witnessName: string;
  witnessRole: string;
  examinationType: 'cross_impeachment' | 'direct_friendly' | 'corporate_30b6';
}

/**
 * Generates a structured, Bates-pinned Deposition / Examination Outline directly
 * from the active Project's Chronology, Proof Matrix, and Vault Contradictions.
 */
export function buildDepositionOutlineMarkdown(input: DepositionOutlineInput): string {
  const { project, documents, witnessName, witnessRole, examinationType } = input;
  const contradictions = detectVaultContradictions(documents);
  const modeLabel =
    examinationType === 'cross_impeachment'
      ? 'Cross-Examination & Impeachment Outline (Leading Questions)'
      : examinationType === 'corporate_30b6'
        ? 'FRCP 30(b)(6) Corporate Representative Deposition Outline'
        : 'Direct Examination Outline (Open-Ended / Foundation Questions)';

  const lines: string[] = [
    `# DEPOSITION & WITNESS EXAMINATION OUTLINE`,
    ``,
    `> **WORK PRODUCT NOTICE (NOT LEGAL ADVICE):** Draft examination outline generated locally via DocketKit. Verify all Bates citations, local deposition rules (FRCP 30), and evidentiary foundations with licensed trial counsel.`,
    ``,
    `- **Matter:** ${project.name} (${project.jurisdiction})`,
    `- **Witness:** ${witnessName || '[Witness Name]'} (${witnessRole || 'Fact Witness'})`,
    `- **Examination Mode:** ${modeLabel}`,
    `- **Exhibits Available in Vault:** ${documents.length}`,
    ``,
    `## 1. Standard Admonitions & Foundation`,
    `- Confirm witness is under oath, understands the duty to tell the truth, and has no medical/other impediment to testifying accurately today.`,
    `- Confirm documents reviewed to prepare for today's deposition (FRE 612 refresh-recollection inquiry).`,
    `- Establish witness's exact title, dates of employment/involvement, reporting chain, and document-retention practices.`,
    ``
  ];

  // Section 2: Impeachment Traps from Cross-Document Contradictions
  lines.push(`## 2. Priority Contradictions & Impeachment Modules (${contradictions.length} Detected)`);
  if (contradictions.length === 0) {
    lines.push(
      `- *No automatic cross-document contradictions detected yet. Upload contrasting exhibits (e.g., MSA vs. Amendment, SOW vs. Invoice, Email vs. Prior Testimony) into Discovery Vault to auto-populate impeachment loops.*`
    );
  } else {
    contradictions.forEach((c, idx) => {
      lines.push(
        `### Impeachment Loop ${idx + 1}: ${c.summary}`,
        `1. **Commit:** Lock witness into their current position before showing the exhibit.`,
        `2. **Credit:** Establish authenticity and business-record foundation for **${c.docA.docName} (${c.docA.batesNumber})** and **${c.docB.docName} (${c.docB.batesNumber})**.`,
        `3. **Confront:** Direct witness to exact excerpts:`,
        `   - *Baseline (${c.docA.batesNumber}):* "${c.docA.snippet}..."`,
        `   - *Conflicting Exhibit (${c.docB.batesNumber}):* "${c.docB.snippet}..."`,
        ``
      );
    });
  }

  // Section 3: Chronological Fact Verification
  lines.push(`## 3. Chronological Fact & Exhibit Walkthrough (${project.facts.length} Logged Facts)`);
  if (project.facts.length === 0) {
    lines.push(`- *Add key dates in Chronology & Proof to auto-populate date-by-date examination questions.*`);
  } else {
    const sortedFacts = [...project.facts].sort((a, b) => a.date.localeCompare(b.date));
    sortedFacts.forEach((f, idx) => {
      const bates = f.batesOrPage ? ` [${f.batesOrPage}]` : '';
      const qStem =
        examinationType === 'cross_impeachment'
          ? `Isn't it true that on ${f.date}, ${f.event}?`
          : `Please tell us what occurred on ${f.date} regarding: ${f.event}`;
      lines.push(`${idx + 1}. **${f.date}${bates}** *(Posture: ${f.favorability})* — ${qStem}`);
    });
  }
  lines.push(``);

  // Section 4: Proof Matrix Gap Closers
  const gaps = (project.proofMatrix ?? []).filter((e) => e.status === 'gap' || e.status === 'contested');
  lines.push(`## 4. Elements of Proof & Admissions Needed (${gaps.length} Open/Contested Elements)`);
  if (gaps.length === 0) {
    lines.push(`- *Seed claim elements in Chronology & Proof → Case Proof Matrix to auto-generate targeted admission questions.*`);
  } else {
    gaps.forEach((el, idx) => {
      lines.push(
        `${idx + 1}. **${el.claimOrDefense} — ${el.elementName}** *(Status: ${el.status})*`,
        `   - *Target Exhibits:* ${el.batesRefs.length ? el.batesRefs.join(', ') : 'TBD'}`,
        `   - *Objective:* Elicit clear admission or lock in testimony regarding "${el.supportingFacts || el.elementName}".`
      );
    });
  }
  lines.push(``);

  // Section 5: Exhibit Index for Marking
  lines.push(`## 5. Pre-Marked Exhibit Checklist`);
  if (documents.length === 0) {
    lines.push(`- *No Vault exhibits uploaded yet.*`);
  } else {
    documents.forEach((d, idx) => {
      lines.push(`- **Depo Exhibit ${idx + 1}:** ${d.name} (\`${d.batesStart}..${d.batesEnd}\`, ${d.pageCount}p)`);
    });
  }

  return lines.join('\n');
}

// ================= OFFLINE CLIENT INTAKE QUESTIONNAIRE =================

export type IntakePresetId =
  | 'general_dispute'
  | 'contract_review_draft'
  | 'residential_lease'
  | 'family_prenup';

export interface IntakeQuestionnairePayload {
  format: 'docketkit_client_intake_v1';
  preset: IntakePresetId;
  submittedAt: string;
  clientName: string;
  opposingParty: string;
  governingState: string;
  keyDate: string;
  amountAtIssue: string;
  summaryOfFacts: string;
  goalsAndQuestions: string;
}

const INTAKE_PRESET_TITLES: Record<IntakePresetId, { title: string; dateLabel: string; amountLabel: string }> = {
  general_dispute: {
    title: 'Civil Litigation & Dispute Client Intake Form',
    dateLabel: 'Date Incident / Breach Occurred',
    amountLabel: 'Estimated Amount in Dispute ($)'
  },
  contract_review_draft: {
    title: 'Commercial Contract Review / Drafting Intake Form',
    dateLabel: 'Target Execution / Renewal Date',
    amountLabel: 'Total Contract Value / Annual Fees ($)'
  },
  residential_lease: {
    title: 'Residential Lease & Landlord-Tenant Intake Form',
    dateLabel: 'Lease Start / Move-In Date',
    amountLabel: 'Monthly Rent & Security Deposit ($)'
  },
  family_prenup: {
    title: 'Family / Prenuptial Agreement Intake Form',
    dateLabel: 'Target Marriage / Effective Date',
    amountLabel: 'Approximate Combined Assets / Separate Property Notes'
  }
};

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Generates a 100% standalone, offline single-file HTML Client Intake Questionnaire.
 * The recipient fills it out in any browser (zero server/cloud) and clicks "Download Intake JSON"
 * to hand back for instant 1-click import into DocketKit!
 */
export function buildOfflineIntakeFormHtml(params: {
  projectName: string;
  governingState: string;
  preset: IntakePresetId;
}): string {
  const meta = INTAKE_PRESET_TITLES[params.preset];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escHtml(meta.title)} — ${escHtml(params.projectName)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 24px; box-shadow: 0 4px 16px rgba(15,23,42,0.06); }
  h1 { margin: 0 0 6px; font-size: 1.35rem; color: #1e3a5f; }
  .notice { background: #fefce8; border: 1px solid #eab308; padding: 10px 12px; border-radius: 8px; font-size: 0.84rem; margin: 12px 0 18px; }
  label { display: block; font-weight: 600; font-size: 0.86rem; margin: 12px 0 4px; }
  input, textarea { width: 100%; box-sizing: border-box; padding: 9px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.92rem; font-family: inherit; }
  .btn { margin-top: 18px; background: #1e3a5f; color: #fff; border: none; padding: 11px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 0.92rem; }
  .btn:hover { background: #162c48; }
</style>
</head>
<body>
<div class="card">
  <h1>${escHtml(meta.title)}</h1>
  <div style="color:#475569;font-size:0.86rem;">Matter: <strong>${escHtml(params.projectName)}</strong> · 100% Offline Form (No Data Sent Over Internet)</div>
  <div class="notice"><strong>Privacy Notice:</strong> Completing this questionnaire does not by itself create an attorney-client relationship. Save the generated JSON file and return it securely to your counsel / DocketKit workspace.</div>

  <label>Your Full Legal Name / Company Name</label>
  <input id="clientName" placeholder="e.g., Jane Doe / Acme LLC" />

  <label>Counterparty / Opposing Party Name(s)</label>
  <input id="opposingParty" placeholder="e.g., Beta Corp., John Smith" />

  <label>Governing U.S. State</label>
  <input id="governingState" value="${escHtml(params.governingState)}" />

  <label>${escHtml(meta.dateLabel)}</label>
  <input id="keyDate" type="date" />

  <label>${escHtml(meta.amountLabel)}</label>
  <input id="amountAtIssue" placeholder="e.g., $25,000" />

  <label>Key Facts, Timeline &amp; Important Documents</label>
  <textarea id="summaryOfFacts" rows="5" placeholder="Describe key dates, agreements signed, communications, and deadlines..."></textarea>

  <label>Primary Goals &amp; Questions for Review</label>
  <textarea id="goalsAndQuestions" rows="3" placeholder="What outcome or contract protections matter most to you?"></textarea>

  <button class="btn" onclick="downloadIntake()">⬇ Download Completed Intake (.intake.json)</button>
</div>
<script>
function downloadIntake() {
  const payload = {
    format: 'docketkit_client_intake_v1',
    preset: ${JSON.stringify(params.preset)},
    submittedAt: new Date().toISOString(),
    clientName: document.getElementById('clientName').value.trim(),
    opposingParty: document.getElementById('opposingParty').value.trim(),
    governingState: document.getElementById('governingState').value.trim(),
    keyDate: document.getElementById('keyDate').value.trim(),
    amountAtIssue: document.getElementById('amountAtIssue').value.trim(),
    summaryOfFacts: document.getElementById('summaryOfFacts').value.trim(),
    goalsAndQuestions: document.getElementById('goalsAndQuestions').value.trim()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'client-intake.docketkit.intake.json';
  a.click();
}
</script>
</body>
</html>`;
}
