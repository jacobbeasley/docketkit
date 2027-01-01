import { projectsStore } from '../stores/projects.svelte';
import type { ChatAttachment } from '../types/ai';
import type { LegalProject } from '../types/legal';

export const SAMPLE_MATTER_NAME = 'Apex Cloud SaaS Breach & Billing Dispute (CA)';

interface SampleDocSpec {
  name: string;
  mimeType: string;
  docType: 'contract' | 'other' | 'correspondence';
  text: string;
}

const SAMPLE_DOCUMENTS: SampleDocSpec[] = [
  {
    name: '01_Apex_Master_SaaS_Agreement_2025.txt',
    mimeType: 'text/plain',
    docType: 'contract',
    text: `MASTER SAAS SUBSCRIPTION AGREEMENT (MSA)
Effective Date: January 15, 2025
Parties: Apex Cloud Systems LLC ("Vendor") and Meridian Health Analytics Inc. ("Customer").

Section 4.1 Fees. Annual Subscription Fee shall be $60,000 per year ($5,000/month), payable quarterly net 30 days.
Section 4.2 Fee Modifications. Any fee increase or overage surcharge requires a mutually executed written Statement of Work (SOW) signed by authorized officers of both parties.
Section 7.2 Term & Auto-Renewal. Initial term is 12 months. This Agreement automatically renews for successive 12-month terms unless either party provides written notice of non-renewal at least 60 days prior to expiration.
Section 9.1 Limitation of Liability. EXCEPT FOR BREACH OF CONFIDENTIALITY OR INDEMNIFICATION, NEITHER PARTY'S AGGREGATE LIABILITY SHALL EXCEED THE FEES PAID BY CUSTOMER IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM ($60,000).
Section 10.1 Indemnification. Vendor shall defend and indemnify Customer against third-party intellectual property infringement claims arising from the SaaS Platform.
Section 11.2 Termination for Cause. Either party may terminate for material breach if the breaching party fails to cure within thirty (30) days after written notice.
Section 14.1 Governing Law & Venue. This Agreement is governed by the laws of the State of California without regard to conflict-of-law principles. Exclusive venue lies in the state or federal courts of San Francisco County, California.`
  },
  {
    name: '02_SOW_Amendment_1_Fee_Cap.txt',
    mimeType: 'text/plain',
    docType: 'contract',
    text: `STATEMENT OF WORK AMENDMENT #1 — HARD ANNUAL FEE CAP
Execution Date: April 15, 2025
Parties: Apex Cloud Systems LLC and Meridian Health Analytics Inc.

1. Precedence. This Amendment #1 expressly supersedes Section 4.1 and Section 4.2 of the Master SaaS Agreement dated January 15, 2025.
2. Hard Annual Billing Cap. Notwithstanding API call volume or storage utilization, Customer's total maximum annual fees for calendar year 2025 shall NOT exceed $60,000 ($5,000/month). No unilateral overage fees, burst surcharges, or tier upgrades may be billed without Customer's prior written consent.
3. No Suspension During Good-Faith Billing Dispute. Vendor shall NOT suspend or throttle Customer's production SaaS access while any disputed invoice amount is under good-faith written review.

Signed:
/s/ Jordan Patel, VP of Billing, Apex Cloud Systems LLC (April 15, 2025)
/s/ Elena Rostova, CFO, Meridian Health Analytics Inc. (April 15, 2025)`
  },
  {
    name: '03_Apex_Invoice_904_Overbill.txt',
    mimeType: 'text/plain',
    docType: 'other',
    text: `APEX CLOUD SYSTEMS LLC — INVOICE #904 (PAST DUE NOTICE)
Invoice Date: October 1, 2025
Bill To: Meridian Health Analytics Inc., 500 Market St, San Francisco, CA 94105
Due Date: October 11, 2025

LINE ITEMS:
1. Q4 Base Platform Subscription: $15,000.00
2. Enterprise API Overage Tier Surcharge (Unilateral Reclassification): $37,500.00
3. Annualized True-Up Balance: $45,000.00

TOTAL AMOUNT DUE: $97,500.00

NOTICE OF SUSPENSION: Failure to remit $97,500.00 in full within ten (10) calendar days will result in immediate suspension of Meridian Health Analytics Inc.'s production environment and API endpoints.`
  },
  {
    name: '04_Privileged_GC_Strategy_Email.eml',
    mimeType: 'message/rfc822',
    docType: 'correspondence',
    text: `From: General Counsel <gc@meridian-analytics.example>
To: Elena Rostova <elena@meridian-analytics.example>
Date: October 3, 2025
Subject: ATTORNEY-CLIENT PRIVILEGED & CONFIDENTIAL — Apex Invoice #904 Overbill ($37,500 Discrepancy)

ATTORNEY-CLIENT PRIVILEGED / WORK PRODUCT — DO NOT FORWARD OUTSIDE LEGAL

Elena,
I reviewed Apex's Invoice #904 demanding $97,500 against SOW Amendment #1 (signed by Jordan Patel on April 15, 2025). The $37,500 "Enterprise API Overage Tier" surcharge directly violates the $60,000 hard annual cap in Amendment #1 Section 2, and their 10-day suspension threat breaches Section 3 (No Suspension During Good-Faith Billing Dispute).

Before we send the formal California breach & TRO warning letter, please verify the vendor tax record on file (dummy test SSN 123-45-6789 / contact 415-555-0199) is redacted from any external discovery production.

Recommended next steps:
1. Serve written Notice of Good-Faith Billing Dispute under Amendment #1 Section 3 today.
2. Tender undisputed $15,000 Q4 base fee to establish clean hands.
3. Prepare ex parte TRO papers in San Francisco Superior Court if Apex refuses to withdraw the suspension threat.

— Office of the General Counsel`
  }
];

function makeAttachmentFromSpec(spec: SampleDocSpec, idx: number): ChatAttachment {
  return {
    id: `sample_att_${Date.now()}_${idx}`,
    name: spec.name,
    kind: 'text_file',
    mimeType: spec.mimeType,
    sizeBytes: spec.text.length,
    extractedText: spec.text,
    pages: [{ pageNumber: 1, text: spec.text }]
  };
}

/**
 * Creates (or selects if already present) a realistic fictional legal dispute matter
 * with 4 Bates-stamped Vault exhibits, parties, deadlines, chronology, house playbook,
 * proof matrix, and a sample Work Product Studio draft.
 */
export async function loadSampleLegalMatter(): Promise<{
  project: LegalProject;
  alreadyExisted: boolean;
}> {
  const existing = projectsStore.projects.find((p) => p.name === SAMPLE_MATTER_NAME);
  if (existing) {
    projectsStore.selectProject(existing.id);
    return { project: existing, alreadyExisted: true };
  }

  const project = projectsStore.createProject({
    name: SAMPLE_MATTER_NAME,
    matterType: 'litigation',
    jurisdiction: 'California (San Francisco Superior Court / N.D. Cal.)',
    jurisdictionStateCode: 'CA',
    clientRole: 'Plaintiff / Customer (Meridian Health Analytics Inc.)',
    batesPrefix: 'APEX',
    summary:
      'Sample fictional commercial SaaS contract dispute: Vendor (Apex Cloud Systems LLC) issued Invoice #904 for $97,500 ($37,500 unauthorized overage surcharge) and threatened 10-day service suspension despite a signed SOW Amendment #1 capping annual fees at $60,000 and prohibiting suspension during good-faith billing disputes.'
  });

  // 1. Parties
  projectsStore.addParty(project.id, {
    name: 'Meridian Health Analytics Inc.',
    role: 'Client / Customer (Plaintiff)'
  });
  projectsStore.addParty(project.id, {
    name: 'Apex Cloud Systems LLC',
    role: 'Opposing Party / SaaS Vendor (Defendant)'
  });
  projectsStore.addParty(project.id, {
    name: 'Jordan Patel (VP of Billing, Apex)',
    role: 'Key Fact Witness (Signed SOW Amendment #1)'
  });

  // 2. Deadlines (relative to today so they always look fresh & actionable)
  const plusDays = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  projectsStore.addDeadline(project.id, {
    label: 'Serve Written Good-Faith Billing Dispute Notice (Amendment #1 § 3)',
    date: plusDays(3),
    type: 'filing',
    status: 'upcoming',
    ruleBasis: 'SOW Amendment #1 § 3 (Prevents 10-Day Service Suspension)'
  });
  projectsStore.addDeadline(project.id, {
    label: '30-Day Contractual Cure Period Expires (MSA § 11.2)',
    date: plusDays(30),
    type: 'renewal_notice',
    status: 'upcoming',
    ruleBasis: 'MSA § 11.2 Termination for Cause'
  });
  projectsStore.addDeadline(project.id, {
    label: 'California Breach of Written Contract SOL (4 Years)',
    date: plusDays(365 * 4),
    type: 'sol',
    status: 'upcoming',
    ruleBasis: 'Cal. Civ. Proc. Code § 337'
  });

  // 3. Vault Exhibits (Bates-stamped APEX-00001 through APEX-00004)
  for (let i = 0; i < SAMPLE_DOCUMENTS.length; i++) {
    const spec = SAMPLE_DOCUMENTS[i];
    await projectsStore.addAttachmentToVault(
      project.id,
      makeAttachmentFromSpec(spec, i),
      spec.docType
    );
  }

  // 4. Chronology Facts
  projectsStore.addFact(project.id, {
    date: '2025-01-15',
    event: 'Parties execute Master SaaS Agreement ($60,000/yr base fee, CA governing law, 30-day cure period).',
    batesOrPage: 'APEX-00001',
    favorability: 'neutral',
    issueTags: ['contract_formation', 'governing_law'],
    verificationStatus: 'verified'
  });
  projectsStore.addFact(project.id, {
    date: '2025-04-15',
    event: 'Apex VP Jordan Patel executes SOW Amendment #1 imposing a $60,000 hard annual fee cap and barring suspension during good-faith billing disputes.',
    batesOrPage: 'APEX-00002',
    favorability: 'favorable',
    issueTags: ['fee_cap', 'no_suspension'],
    verificationStatus: 'verified'
  });
  projectsStore.addFact(project.id, {
    date: '2025-10-01',
    event: 'Apex issues Invoice #904 demanding $97,500 (including $37,500 unauthorized API Overage surcharge) and threatening production suspension in 10 days.',
    batesOrPage: 'APEX-00003',
    favorability: 'adverse',
    issueTags: ['breach', 'damages', 'injunctive_relief'],
    verificationStatus: 'verified'
  });

  // 5. House Contract Playbook
  projectsStore.addHousePlaybookRule(project.id, {
    clauseTopic: 'Annual Fee Cap & Overage Surcharges',
    preferredPosition: 'Hard annual cap ($60,000) with zero unilateral overages or tier reclassifications.',
    fallbackPosition: 'Pre-approved written overage rate schedule with 30-day advance usage alert.',
    walkAwayRedLine: 'Unilateral overage billing or suspension threats during active billing disputes.'
  });
  projectsStore.addHousePlaybookRule(project.id, {
    clauseTopic: 'Limitation of Liability',
    preferredPosition: 'Mutual 12-month fee cap with carve-outs for IP indemnity, confidentiality, and gross negligence.',
    fallbackPosition: 'Super-cap at 2x annual fees for data breach and confidentiality.',
    walkAwayRedLine: 'Unilateral vendor cap below 6 months of fees or no IP indemnity carve-out.'
  });

  // 6. Element-by-Element Proof Matrix (California Breach of Contract)
  projectsStore.addProofElement(project.id, {
    claimOrDefense: 'Breach of Written Contract (Cal. Civ. Code § 3300)',
    elementName: '1. Existence of Valid Written Contract & Modification',
    burdenOfProof: 'Preponderance of Evidence',
    supportingFacts: 'Executed MSA (Jan 15, 2025) and bilaterally signed SOW Amendment #1 (Apr 15, 2025) capping annual fees at $60,000.',
    batesRefs: ['APEX-00001', 'APEX-00002'],
    status: 'proven'
  });
  projectsStore.addProofElement(project.id, {
    claimOrDefense: 'Breach of Written Contract (Cal. Civ. Code § 3300)',
    elementName: '2. Plaintiff Performance / Tender of Undisputed Fees',
    burdenOfProof: 'Preponderance of Evidence',
    supportingFacts: 'Meridian paid Q1–Q3 installments timely and is tendering the undisputed $15,000 Q4 base fee.',
    batesRefs: ['APEX-00004'],
    status: 'proven'
  });
  projectsStore.addProofElement(project.id, {
    claimOrDefense: 'Breach of Written Contract (Cal. Civ. Code § 3300)',
    elementName: '3. Defendant Material Breach & Anticipatory Repudiation',
    burdenOfProof: 'Preponderance of Evidence',
    supportingFacts: 'Invoice #904 adds $37,500 unauthorized surcharge ($97,500 total) and threatens 10-day suspension violating Amendment #1 §§ 2–3.',
    batesRefs: ['APEX-00002', 'APEX-00003'],
    status: 'proven'
  });
  projectsStore.addProofElement(project.id, {
    claimOrDefense: 'Breach of Written Contract (Cal. Civ. Code § 3300)',
    elementName: '4. Resulting Damages / Irreparable Harm (TRO Basis)',
    burdenOfProof: 'Preponderance of Evidence',
    supportingFacts: '$37,500 unlawful overcharge plus imminent production outage harm if SaaS endpoints are suspended.',
    adverseFacts: 'Need CFO declaration quantifying daily revenue loss for ex parte TRO bond calculation.',
    batesRefs: ['APEX-00003'],
    status: 'contested'
  });

  // 7. Sample Work Product Studio Draft
  await projectsStore.saveArtifactDraft({
    projectId: project.id,
    kind: 'demand_letter',
    title: 'Draft Notice of Billing Dispute & Demand to Withdraw Suspension Threat (CA)',
    contentMarkdown: `# NOTICE OF GOOD-FAITH BILLING DISPUTE & DEMAND TO WITHDRAW SUSPENSION THREAT

> **[COUNSEL REVIEW REQUIRED — SAMPLE EDUCATIONAL DRAFT]**

**VIA CERTIFIED MAIL & EMAIL**  
**To:** Apex Cloud Systems LLC, Attn: Jordan Patel, VP of Billing  
**Re:** Master SaaS Agreement (Jan. 15, 2025) & SOW Amendment #1 (Apr. 15, 2025) — Disputed Invoice #904 ($97,500.00)  
**Governing Law:** California [[state:CA]] · Contract Breach Framework [[kb:contract-formation-breach]]

## 1. Formal Notice of Good-Faith Billing Dispute
Meridian Health Analytics Inc. ("Meridian") formally disputes **Invoice #904** dated October 1, 2025 (APEX-00003) to the extent it demands **$37,500.00** in unauthorized "Enterprise API Overage Tier" charges and an annualized total of **$97,500.00**.

## 2. Express Contractual Fee Cap (SOW Amendment #1)
On April 15, 2025, both parties executed **SOW Amendment #1** (APEX-00002), which expressly supersedes Section 4.1 and Section 4.2 of the Master SaaS Agreement (APEX-00001). Section 2 establishes an unconditional **$60,000.00 hard annual billing cap** for 2025 and prohibits unilateral overage surcharges.

## 3. Prohibition Against Service Suspension
Section 3 of SOW Amendment #1 strictly prohibits Apex from suspending or throttling Meridian's production SaaS access during a good-faith billing dispute. Meridian is contemporaneously remitting the undisputed **$15,000.00** Q4 base subscription installment.

## 4. Demand for Written Confirmation
Please confirm in writing within **48 hours** that Apex has:
1. Withdrawn the 10-day suspension threat in Invoice #904; and
2. Reissued a corrected invoice honoring the $60,000.00 annual cap.

Absent prompt written confirmation, Meridian reserves all rights under California law (Cal. Civ. Code § 3300; Cal. Civ. Proc. Code § 527) to seek immediate injunctive relief in San Francisco Superior Court.`,
    revisionNote: 'Initial sample draft seeded with Bates citations & CA authorities'
  });

  return { project, alreadyExisted: false };
}
