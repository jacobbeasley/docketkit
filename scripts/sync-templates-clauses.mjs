#!/usr/bin/env node
/**
 * Generates Tier 3 Open Legal Templates & Commercial Clause Risk Playbook
 * into `public/data/templates-clauses.json` (Apache-2.0 clean-room educational templates).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '..', 'public', 'data', 'templates-clauses.json');

const TEMPLATES = [
  {
    id: 'tpl-mutual-nda',
    kind: 'template',
    title: 'Mutual Non-Disclosure Agreement (Mutual NDA)',
    category: 'contract',
    aliases: ['mutual NDA', 'confidentiality agreement', 'two-way NDA', 'CDA'],
    summary:
      'Balanced two-way confidentiality agreement for business evaluations, vendor pitches, partnerships, or M&A discussions featuring all standard carve-outs (public domain, prior possession, independent development, rightful third-party receipt), compelled legal disclosure (subpoena/court order with prior notice), trade-secret survival, and DTSA whistleblower notice placeholder.',
    variables: [
      { key: 'effective_date', label: 'Effective Date', placeholder: 'January 15, 2026', required: true },
      { key: 'party_a_name', label: 'Party A Legal Name', placeholder: 'Acme Corp., a Delaware corporation', required: true },
      { key: 'party_b_name', label: 'Party B Legal Name', placeholder: 'Beta LLC, a California LLC', required: true },
      { key: 'purpose', label: 'Permitted Business Purpose', placeholder: 'evaluating a potential software integration partnership', required: true },
      { key: 'term_years', label: 'Confidentiality Survival (Years)', placeholder: '3', required: true },
      { key: 'governing_state', label: 'Governing Law State', placeholder: 'Delaware', required: true },
      { key: 'venue_county', label: 'Venue County / Judicial District', placeholder: 'New Castle County', required: true }
    ],
    stateClauseHooks: ['governing_law', 'privacy_recording'],
    jurisdictionNotes: [
      'Trade secrets should survive for as long as the information remains a trade secret under applicable law (rather than expiring after a fixed 2–5 year term).',
      'If signing with an individual employee or independent contractor, include the 18 U.S.C. § 1833(b) Defend Trade Secrets Act (DTSA) whistleblower immunity notice to preserve exemplary damages/attorney fees.'
    ],
    templateMarkdown: `# MUTUAL NON-DISCLOSURE AGREEMENT

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Educational open-source template generated via DocketKit. Review and customize with licensed counsel for {{governing_state}} law before execution.

This Mutual Non-Disclosure Agreement ("**Agreement**") is entered into as of **{{effective_date}}** (the "**Effective Date**") by and between **{{party_a_name}}** and **{{party_b_name}}** (each a "**Party**" and together the "**Parties**").

## 1. Purpose
The Parties wish to explore or pursue **{{purpose}}** (the "**Purpose**") and may disclose certain non-public, confidential, or proprietary information to each other.

## 2. Definition of Confidential Information
"**Confidential Information**" means any non-public business, technical, financial, product, customer, or legal information disclosed by a Party ("**Disclosing Party**") to the other Party ("**Receiving Party**") in connection with the Purpose, whether oral, visual, written, or electronic, that is marked confidential or would reasonably be understood to be confidential given its nature and circumstances of disclosure.

## 3. Standard Exclusions
Confidential Information does not include information that the Receiving Party can demonstrate by written records: (a) is or becomes generally available to the public without breach of this Agreement; (b) was rightfully known to Receiving Party without restriction prior to disclosure; (c) is independently developed without use of or reference to Disclosing Party's Confidential Information; or (d) is rightfully received from a third party without breach of a confidentiality obligation.

## 4. Obligations of Confidentiality & Permitted Use
Receiving Party shall: (a) use Confidential Information solely for the Purpose; (b) protect Confidential Information using at least the same degree of care it uses for its own confidential information, and no less than reasonable care; and (c) restrict disclosure strictly to employees, officers, advisors, and contractors ("**Representatives**") who have a need to know and are bound by written confidentiality obligations at least as protective as this Agreement. Receiving Party remains responsible for any breach by its Representatives.

## 5. Compelled Disclosure
If Receiving Party is legally compelled by subpoena, court order, or governmental demand to disclose Confidential Information, Receiving Party shall (to the extent legally permitted) provide prompt prior written notice to Disclosing Party so Disclosing Party may seek a protective order, and shall disclose only the minimum portion legally required.

## 6. Term, Return & Survival
This Agreement applies to disclosures made during the **1-year** period following the Effective Date unless earlier terminated on 30 days' written notice. Confidentiality obligations survive for **{{term_years}} years** following the Effective Date, except that **Trade Secrets** remain protected for so long as they qualify as trade secrets under applicable law. Upon written request, Receiving Party shall promptly return or certify destruction of Confidential Information (excluding routine automated archival backups retained under ongoing confidentiality).

## 7. No License, No Warranty, Equitable Relief & DTSA Notice
All Confidential Information remains the sole property of Disclosing Party and is provided "AS IS" without warranty. Unauthorized disclosure may cause irreparable harm for which money damages are inadequate, entitling Disclosing Party to seek injunctive or equitable relief without waiving other remedies. Pursuant to the Defend Trade Secrets Act (**18 U.S.C. § 1833(b)**), an individual shall not be held criminally or civilly liable under federal or state trade secret law for disclosing a trade secret in confidence to a government official or attorney solely for reporting or investigating a suspected violation of law, or in a sealed court filing.

## 8. Governing Law, Venue & Entire Agreement
This Agreement is governed by the laws of the State of **{{governing_state}}**, without regard to conflict-of-laws principles. Exclusive venue lies in the state or federal courts located in **{{venue_county}}, {{governing_state}}**. This Agreement constitutes the entire agreement of the Parties regarding Confidential Information and may be amended only in writing signed by both Parties.

---
**IN WITNESS WHEREOF**, the Parties have executed this Agreement as of the Effective Date.

| {{party_a_name}} | {{party_b_name}} |
|---|---|
| Signature: _______________________ | Signature: _______________________ |
| Name / Title: ____________________ | Name / Title: ____________________ |
| Date: ____________________________ | Date: ____________________________ |`
  },
  {
    id: 'tpl-oneway-nda',
    kind: 'template',
    title: 'One-Way Non-Disclosure Agreement (Discloser-Protective)',
    category: 'contract',
    aliases: ['one-way NDA', 'unilateral NDA', 'recipient NDA'],
    summary: 'Unilateral confidentiality agreement protecting a single Disclosing Party sharing proprietary materials with a prospective contractor, investor, or vendor.',
    variables: [
      { key: 'effective_date', label: 'Effective Date', placeholder: 'January 15, 2026', required: true },
      { key: 'discloser_name', label: 'Disclosing Party', placeholder: 'Acme Corp.', required: true },
      { key: 'recipient_name', label: 'Receiving Party', placeholder: 'Vendor Consulting LLC', required: true },
      { key: 'purpose', label: 'Permitted Purpose', placeholder: 'security architecture review', required: true },
      { key: 'governing_state', label: 'Governing State', placeholder: 'Delaware', required: true }
    ],
    jurisdictionNotes: ['Include 18 U.S.C. § 1833(b) DTSA whistleblower notice if Recipient is an individual contractor or employee.'],
    templateMarkdown: `# UNILATERAL NON-DISCLOSURE AGREEMENT

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Review with licensed counsel in {{governing_state}} prior to execution.

Entered into on **{{effective_date}}** between **{{discloser_name}}** ("**Discloser**") and **{{recipient_name}}** ("**Recipient**").

1. **Purpose:** Discloser is providing proprietary materials solely for **{{purpose}}**.
2. **Confidential Information:** All non-public technical, financial, product, customer, and strategic information disclosed by Discloser, excluding information that is public without breach, previously known without restriction, independently developed without reference, or rightfully obtained from a third party.
3. **Strict Non-Use & Care:** Recipient will use Confidential Information exclusively for the Purpose, protect it with at least reasonable care, not reverse-engineer or copy except as necessary for the Purpose, and limit access to bound Representatives.
4. **Compelled Disclosure:** Prompt written notice (where lawful) prior to disclosing under court order or subpoena.
5. **Return / Destruction & Survival:** Return or certify destruction within 10 business days of request; obligations survive **3 years** (and indefinitely for trade secrets while protected by law).
6. **DTSA Notice (18 U.S.C. § 1833(b)):** *[Include if Recipient is an individual]* An individual shall not be held criminally or civilly liable under federal or state trade secret law for disclosing a trade secret in confidence to a government official or attorney solely for reporting/investigating a suspected violation of law, or in a sealed court filing.
7. **Governing Law:** State of **{{governing_state}}**.

**Signatures:** Discloser: ___________________  |  Recipient: ___________________`
  },
  {
    id: 'tpl-msa',
    kind: 'template',
    title: 'Master Services Agreement (Balanced B2B MSA)',
    category: 'contract',
    aliases: ['MSA', 'master services agreement', 'B2B services contract', 'vendor agreement'],
    summary: 'Balanced B2B Master Services Agreement framework pairing with Statements of Work (SOWs), including market-standard 12-month liability cap, mutual IP/third-party indemnity, clear Background vs. Foreground IP split, and 30-day cure period.',
    variables: [
      { key: 'effective_date', label: 'Effective Date', placeholder: 'February 1, 2026', required: true },
      { key: 'customer_name', label: 'Customer Legal Name', placeholder: 'Acme Enterprises, Inc.', required: true },
      { key: 'vendor_name', label: 'Vendor / Provider Legal Name', placeholder: 'Apex Solutions LLC', required: true },
      { key: 'payment_terms', label: 'Invoice Payment Terms', placeholder: 'Net 30 days', required: true },
      { key: 'liability_cap_months', label: 'Liability Cap (Months of Fees)', placeholder: '12', required: true },
      { key: 'governing_state', label: 'Governing State', placeholder: 'Delaware', required: true }
    ],
    jurisdictionNotes: [
      'Confirm whether super-caps (e.g., 2x–3x fees) are appropriate for data breach, confidentiality breach, or IP infringement indemnity.',
      'Ensure an explicit Order of Precedence governs conflicts between the MSA and individual SOWs.'
    ],
    templateMarkdown: `# MASTER SERVICES AGREEMENT

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Balanced educational MSA template via DocketKit. Have licensed counsel review for {{governing_state}} law and deal-specific regulatory compliance (HIPAA, SOC 2, DPA) before execution.

This Master Services Agreement ("**MSA**") is effective as of **{{effective_date}}** between **{{customer_name}}** ("**Customer**") and **{{vendor_name}}** ("**Provider**").

## 1. Statements of Work & Order of Precedence
Provider shall perform services and deliver work product ("**Deliverables**") described in mutually executed Statements of Work ("**SOWs**"). In any conflict, this MSA controls unless an SOW expressly references the specific MSA section it overrides.

## 2. Fees, Expenses & Payment
Customer shall pay undisputed invoices within **{{payment_terms}}** of receipt. Disputed amounts notified in good faith before the due date are paused pending prompt resolution. Taxes (excluding Provider's income taxes) are itemized separately.

## 3. Intellectual Property Rights
- **3.1 Background IP:** Each Party retains sole ownership of all pre-existing IP and general tools/methodologies developed outside this MSA ("**Background IP**").
- **3.2 Deliverables:** Upon full payment of applicable fees, Provider assigns to Customer all right, title, and interest in custom Deliverables created specifically for Customer under an SOW (excluding Provider Background IP).
- **3.3 License to Embedded Background IP:** To the extent Provider Background IP is incorporated into a Deliverable, Provider grants Customer a perpetual, worldwide, non-exclusive, royalty-free license to use it solely as embedded in the Deliverable.

## 4. Warranties
Provider warrants that Services will be performed in a professional and workmanlike manner consistent with industry standards and that Deliverables will materially conform to SOW specifications for **30 days** following delivery. EXCEPT AS EXPRESSLY STATED, BOTH PARTIES DISCLAIM ALL IMPLIED WARRANTIES INCLUDING MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.

## 5. Confidentiality & Data Security
Each Party shall protect the other's Confidential Information for 3 years post-termination (and indefinitely for trade secrets). *[Attach Data Processing Addendum (DPA) if Personal Data is processed.]*

## 6. Mutual Indemnification
- **Provider Indemnity:** Provider shall defend and indemnify Customer against third-party claims alleging that Deliverables infringe valid U.S. IP rights, or arising from Provider's gross negligence, willful misconduct, or bodily injury/property damage.
- **Customer Indemnity:** Customer shall defend and indemnify Provider against third-party claims arising from Customer-supplied materials or Customer's unlawful use of Deliverables.
- **Procedure:** Prompt written notice, sole defense control (no settlement admitting fault/imposing obligations without consent), and reasonable cooperation.

## 7. Limitation of Liability
- **7.1 Exclusion of Consequential Damages:** NEITHER PARTY SHALL BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES OR LOST PROFITS, EVEN IF ADVISED OF THEIR POSSIBILITY.
- **7.2 Aggregate Liability Cap:** EACH PARTY'S AGGREGATE LIABILITY UNDER THIS MSA SHALL NOT EXCEED THE TOTAL FEES PAID OR PAYABLE BY CUSTOMER IN THE **{{liability_cap_months}} MONTHS** PRECEDING THE EVENT GIVING RISE TO LIABILITY.
- **7.3 Carve-Outs:** The limitations above do not apply to: (a) payment obligations; (b) indemnification obligations *[COUNSEL REVIEW: consider 2x–3x super-cap]*; (c) willful misconduct or fraud; or (d) liability that cannot legally be limited under {{governing_state}} law.

## 8. Term & Termination
Either Party may terminate an SOW or this MSA for material breach uncured **30 days** after written notice. Customer may terminate an SOW for convenience upon 30 days' written notice, paying for accepted Services performed through termination.

## 9. General Provisions
Independent contractors; Force Majeure (excluding payment obligations); no assignment without consent except in merger/sale of substantially all assets; Governing Law: **{{governing_state}}**.

**Signatures:** Customer: ___________________  |  Provider: ___________________`
  },
  {
    id: 'tpl-sow',
    kind: 'template',
    title: 'Statement of Work (SOW)',
    category: 'contract',
    aliases: ['SOW', 'statement of work', 'project schedule'],
    summary: 'Structured Statement of Work defining scope, milestones, acceptance testing, assumptions, change-order process, and fee schedule under a Master Services Agreement.',
    variables: [
      { key: 'sow_number', label: 'SOW Number', placeholder: 'SOW-001', required: true },
      { key: 'msa_date', label: 'Underlying MSA Date', placeholder: 'February 1, 2026', required: true },
      { key: 'customer_name', label: 'Customer', placeholder: 'Acme Corp.', required: true },
      { key: 'vendor_name', label: 'Provider', placeholder: 'Apex Solutions LLC', required: true },
      { key: 'total_fee', label: 'Total Fixed Fee or Rate Cap', placeholder: '$85,000', required: true }
    ],
    jurisdictionNotes: ['Always tie milestone payments to objective written acceptance criteria (e.g., 10 business days to test/accept).'],
    templateMarkdown: `# STATEMENT OF WORK ({{sow_number}})

This Statement of Work is governed by the Master Services Agreement dated **{{msa_date}}** between **{{customer_name}}** and **{{vendor_name}}**.

## 1. Scope & Deliverables
| Milestone | Deliverable Description | Target Date | Acceptance Criteria | Fee |
|---|---|---|---|---|
| M1 | [Discovery & Architecture Spec] | [YYYY-MM-DD] | Written approval within 10 business days | [$XX,XXX] |
| M2 | [Implementation & Testing] | [YYYY-MM-DD] | Passes agreed test plan | [$XX,XXX] |
| M3 | [Final Handoff & Documentation] | [YYYY-MM-DD] | Production deployment complete | [$XX,XXX] |

**Total Fee Cap:** {{total_fee}} (no overages without signed written Change Order).

## 2. Change Control
Any scope, schedule, or fee change requires a mutually signed written Change Order specifying cost and timeline impact.

**Signatures:** Customer: ___________________  |  Provider: ___________________`
  },
  {
    id: 'tpl-independent-contractor',
    kind: 'template',
    title: 'Independent Contractor Agreement (1099 Consulting)',
    category: 'employment',
    aliases: ['independent contractor', '1099 agreement', 'consulting agreement', 'freelancer contract'],
    summary: 'Consulting agreement structured to protect independent contractor status (autonomy over methods/hours, non-exclusivity, own tools), explicit IP assignment + work-made-for-hire fallback, and DTSA notice.',
    variables: [
      { key: 'effective_date', label: 'Effective Date', placeholder: 'March 1, 2026', required: true },
      { key: 'company_name', label: 'Company Name', placeholder: 'Acme Inc.', required: true },
      { key: 'contractor_name', label: 'Contractor Name / Entity', placeholder: 'Jane Doe Consulting LLC', required: true },
      { key: 'services', label: 'Description of Services', placeholder: 'brand design and marketing collateral', required: true },
      { key: 'compensation', label: 'Fee / Rate', placeholder: '$150/hour capped at $15,000', required: true },
      { key: 'governing_state', label: 'Governing State', placeholder: 'Texas', required: true }
    ],
    stateClauseHooks: ['governing_law', 'worker_classification', 'non_compete'],
    jurisdictionNotes: [
      'CRITICAL: In ABC-test states (California AB 5, Massachusetts, New Jersey), contract language alone CANNOT convert an employee performing core business work into a 1099 contractor. Run worker_classification_check and lookup_state_law!',
      'In California, overly broad "work made for hire" phrasing without statutory carve-outs can trigger statutory employee status under Cal. Lab. Code § 3351.5(c) — consult CA counsel!'
    ],
    templateMarkdown: `# INDEPENDENT CONTRACTOR AGREEMENT

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Verify {{governing_state}} worker classification rules (ABC Test vs. Economic Realities) before engaging a 1099 contractor.

This Independent Contractor Agreement ("**Agreement**") is entered into effective **{{effective_date}}**, between **{{company_name}}** ("**Company**") and **{{contractor_name}}** ("**Contractor**").

## 1. Services & Independent Contractor Autonomy
Contractor will provide **{{services}}** (the "**Services**"). Contractor controls the manner, means, hours, and location of performing Services, furnishes Contractor's own tools and equipment, and is free to perform services for other clients provided no conflict or breach of confidentiality arises.

## 2. Compensation & Tax Responsibility
Company will pay **{{compensation}}** within 30 days of approved invoice. Contractor is solely responsible for all federal, state, and self-employment taxes (Form 1099-NEC) and is not eligible for employee benefits.

## 3. Intellectual Property Assignment
Upon full payment, Contractor hereby assigns to Company all right, title, and interest in Deliverables created specifically under this Agreement (excluding Contractor's pre-existing Background IP). *[COUNSEL REVIEW: Confirm state-specific statutory invention assignment carve-outs (e.g., Cal. Lab. Code § 2870) and CA work-made-for-hire cautions.]*

## 4. Confidentiality & DTSA Notice (18 U.S.C. § 1833(b))
Contractor will safeguard Company Confidential Information. Pursuant to the Defend Trade Secrets Act, Contractor shall not be held liable for confidential disclosure of a trade secret to a government official or attorney solely for reporting a suspected violation of law, or in a sealed court filing.

## 5. Termination
Either Party may terminate on 14 days' written notice; Company pays for accepted work completed through termination.

## 6. Governing Law & Entire Agreement
This Agreement is governed by the laws of **{{governing_state}}**, constitutes the entire agreement between the Parties, and may be amended only in writing signed by both Parties.

---
**IN WITNESS WHEREOF**, the Parties have executed this Agreement as of the Effective Date.

| {{company_name}} | {{contractor_name}} |
|---|---|
| Signature: _______________________ | Signature: _______________________ |
| Name / Title: ____________________ | Name / Title: ____________________ |
| Date: ____________________________ | Date: ____________________________ |`
  },
  {
    id: 'tpl-saas-terms',
    kind: 'template',
    title: 'SaaS Subscription Terms of Service (B2B Cloud)',
    category: 'contract',
    aliases: ['SaaS terms', 'terms of service', 'cloud subscription agreement', 'ToS'],
    summary: 'B2B SaaS subscription agreement covering subscription license, Customer Data ownership, AI/telemetry restrictions, SLA, suspension rights, auto-renewal notice, and liability cap.',
    variables: [
      { key: 'provider_name', label: 'SaaS Provider Name', placeholder: 'CloudCorp Inc.', required: true },
      { key: 'service_name', label: 'SaaS Product Name', placeholder: 'CloudFlow Platform', required: true },
      { key: 'renewal_notice_days', label: 'Non-Renewal Notice Days', placeholder: '30', required: true },
      { key: 'governing_state', label: 'Governing State', placeholder: 'Delaware', required: true }
    ],
    jurisdictionNotes: ['Check state automatic-renewal disclosure & cancellation statutes (CA, NY, CO, IL, etc.) especially for consumer or small-business plans.'],
    templateMarkdown: `# {{service_name}} — B2B SUBSCRIPTION TERMS OF SERVICE

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Customize with privacy counsel (DPA / CCPA / GDPR) and {{governing_state}} counsel.

1. **Access Grant:** **{{provider_name}}** grants Customer a non-exclusive, non-transferable right to access and use **{{service_name}}** during the Subscription Term solely for internal business operations.
2. **Customer Data Ownership & AI Restrictions:** Customer retains all right, title, and interest in Customer Data. Provider will process Customer Data solely to deliver and secure the Service and will **not** sell Customer Data or use Customer Data to train generalized AI models for other customers without Customer's express opt-in.
3. **Security & SLA:** Provider maintains commercially reasonable administrative, technical, and physical safeguards and targets **[99.9%]** monthly uptime per the attached SLA.
4. **Subscription Term & Renewal:** Renews for successive terms unless either party provides written non-renewal notice at least **{{renewal_notice_days}} days** before the current term expires. Price increases on renewal capped at **[5%–7%]** with at least 60 days' prior notice.
5. **Indemnification & Liability Cap:** Provider defends Customer against third-party IP infringement claims regarding the Service. Mutual consequential damages waiver; aggregate liability capped at 12 months' fees paid/payable (with agreed data-breach/IP super-cap where negotiated).
6. **Governing Law:** State of **{{governing_state}}**.`
  },
  {
    id: 'tpl-employment-offer',
    kind: 'template',
    title: 'At-Will Employment Offer Letter',
    category: 'employment',
    aliases: ['offer letter', 'employment offer', 'at-will offer'],
    summary: 'Clean at-will employment offer letter outlining role, FLSA exempt/non-exempt classification, compensation, benefits, contingencies, and at-will disclaimer.',
    variables: [
      { key: 'company_name', label: 'Employer Name', placeholder: 'Acme Corp.', required: true },
      { key: 'candidate_name', label: 'Candidate Name', placeholder: 'Alex Rivera', required: true },
      { key: 'job_title', label: 'Job Title', placeholder: 'Senior Product Manager', required: true },
      { key: 'base_salary', label: 'Base Compensation', placeholder: '$145,000/year (exempt)', required: true },
      { key: 'start_date', label: 'Target Start Date', placeholder: 'May 1, 2026', required: true },
      { key: 'state_name', label: 'Work State', placeholder: 'Colorado', required: true }
    ],
    jurisdictionNotes: [
      'Verify state pay-transparency, wage-theft notice (e.g., NY Labor Law § 195, CA Wage Theft Notice), and non-compete ban/notice statutes in the employee’s work state via lookup_state_law.',
      'Montana is NOT purely at-will after a statutory probationary period (Montana Wrongful Discharge from Employment Act).'
    ],
    templateMarkdown: `# OFFER OF EMPLOYMENT — {{company_name}}

**Date:** [YYYY-MM-DD]  |  **To:** {{candidate_name}}

Dear {{candidate_name}},

**{{company_name}}** is pleased to offer you the position of **{{job_title}}**, anticipated to begin on **{{start_date}}**, reporting to **[Manager Title]**.

- **Compensation & Classification:** **{{base_salary}}**, paid on the Company's standard payroll schedule, subject to required tax withholdings. *[Verify federal FLSA & {{state_name}} exempt salary threshold!]*
- **Benefits & Equity:** Eligible for standard company benefits per plan documents *[and separate Board-approved Equity Grant Agreement, if applicable]*.
- **At-Will Employment & Governing Law:** Your employment with {{company_name}} is governed by **{{state_name}}** law and is **at-will**, meaning either you or the Company may end the employment relationship at any time, with or without cause or advance notice (except where modified by {{state_name}} statute — for example, Montana's Wrongful Discharge from Employment Act, MCA § 39-2-901 et seq., requires an explicit written probationary period of up to 12–18 months, after which termination requires "good cause"). Stated annual compensation is for convenience only and does not imply a fixed term. Only a written agreement signed by the CEO may alter at-will status.
- **Conditions:** Contingent upon I-9 work authorization verification and signing the Company's Confidentiality & Invention Assignment Agreement *[stripped of any unenforceable non-compete under {{state_name}} law]*.

**Accepted & Agreed:** ___________________________  **Date:** _______________`
  },
  {
    id: 'tpl-severance-checklist',
    kind: 'template',
    title: 'Severance & OWBPA Release Agreement Blueprint',
    category: 'employment',
    aliases: ['severance agreement', 'separation agreement', 'OWBPA release', 'ADEA waiver'],
    summary: 'Structured separation and release checklist incorporating mandatory OWBPA / ADEA 21-day (or 45-day group RIF) consideration periods, 7-day revocation window, and NLRB/EEOC carve-outs.',
    variables: [
      { key: 'employer_name', label: 'Employer', placeholder: 'Acme Corp.', required: true },
      { key: 'employee_name', label: 'Employee', placeholder: 'Jordan Lee', required: true },
      { key: 'separation_date', label: 'Separation Date', placeholder: 'June 30, 2026', required: true },
      { key: 'severance_amount', label: 'Severance Consideration', placeholder: '8 weeks base pay ($18,000)', required: true },
      { key: 'governing_state', label: 'Governing State', placeholder: 'California', required: true }
    ],
    jurisdictionNotes: [
      'CRITICAL (Age 40+): OWBPA (29 U.S.C. § 626(f)) mandates 21 days to consider (45 days + job-title/age disclosure table for group layoffs!), explicit written advice to consult an attorney, and a 7-day post-signing revocation period.',
      'NEVER prohibit EEOC/SEC/NLRB agency reporting or testifying truthfully (protected rights carve-out required).',
      'California requires Cal. Civ. Code § 1542 waiver language and limits non-disparagement/confidentiality clauses under SB 331 (Silenced No More Act).'
    ],
    templateMarkdown: `# SEPARATION AGREEMENT & GENERAL RELEASE (BLUEPRINT)

> **CRITICAL COUNSEL CHECK:** Verify OWBPA (age 40+), final paycheck timing under {{governing_state}} law, and NLRB *McLaren Macomb* non-disparagement limits before issuing.

**Parties:** {{employer_name}} ("Employer") and {{employee_name}} ("Employee")  |  **Separation Date:** {{separation_date}}

1. **Final Wages (Unconditional):** All earned wages and accrued payable PTO will be paid by the statutory deadline in **{{governing_state}}** regardless of whether Employee signs this Agreement.
2. **Severance Consideration:** Conditioned on signing and not revoking this Agreement, Employer will pay **{{severance_amount}}** (less payroll withholdings) *[plus COBRA subsidy if applicable]*.
3. **General Release & Mandatory Agency Carve-Outs:** Releases waivable claims through the execution date, **EXPRESSLY EXCLUDING**: workers' compensation, unemployment insurance, vested retirement benefits, and the protected right to file a charge, participate in an investigation, or receive a whistleblower award from the **EEOC, NLRB, SEC, or state civil rights agencies**.
4. **OWBPA / ADEA & State Review/Revocation Protections:**
   - Advised in writing to consult with an attorney prior to signing (required for **all ages** in CA SB 331 >=5 business days, NY GOL § 5-336, IL WTA, and OR).
   - **21 calendar days** (individual age 40+) or **45 calendar days** (group layoff + OWBPA decisional-unit disclosure) to consider this Agreement.
   - **7 calendar days** following execution to revoke in writing under OWBPA (**15 calendar days** by hand delivery or certified mail for **all ages** releasing Minnesota Human Rights Act claims under **Minn. Stat. § 363A.31**). Agreement is not effective until the applicable revocation period expires.
5. **State-Specific Statutory Provisions ({{governing_state}}):** Express statutory unknown-claims waiver applies where required (**Cal. Civ. Code § 1542**, **Mont. Code Ann. § 28-1-1602**, **N.D. Cent. Code § 9-13-02**, **S.D. Codified Laws § 20-7-11**). Nothing in any confidentiality or non-disparagement clause restricts lawful reporting of unlawful employment practices or NLRA Section 7 protected concerted activity (CA SB 331, NY GOL § 5-336, WA RCW 49.44.211, CO POWR Act).`
  },
  {
    id: 'tpl-demand-letter',
    kind: 'template',
    title: 'Formal Pre-Litigation Demand Letter (FRE 408)',
    category: 'correspondence',
    aliases: ['demand letter', 'breach demand', 'collection notice', 'pre-suit demand'],
    summary: 'Firm, professional pre-litigation demand letter labeled under FRE 408, summarizing factual chronology, legal basis, itemized damages, preservation notice, and a clear cure/response deadline.',
    variables: [
      { key: 'date', label: 'Letter Date', placeholder: 'April 10, 2026', required: true },
      { key: 'recipient_name', label: 'Recipient Name & Address', placeholder: 'General Counsel, Beta Corp.', required: true },
      { key: 'sender_name', label: 'Claimant / Sender Name', placeholder: 'Acme LLC', required: true },
      { key: 'demand_amount', label: 'Demand Amount / Relief', placeholder: '$42,500.00', required: true },
      { key: 'response_deadline', label: 'Response Deadline Date', placeholder: 'April 24, 2026', required: true }
    ],
    jurisdictionNotes: [
      'Avoid threatening criminal prosecution to gain leverage in a civil dispute — doing so violates legal ethics rules (ABA Model Rule 4.4 / state extortion rules).',
      'Check if statutory pre-suit notice is mandatory (e.g., consumer UDAP 30-day demand in MA Ch. 93A / TX DTPA 60-day notice / CA CLRA 30-day notice).'
    ],
    templateMarkdown: `# FOR SETTLEMENT PURPOSES ONLY — PROTECTED UNDER FRE 408 & STATE EQUIVALENTS

**Date:** {{date}}  
**Via:** [Email & Certified Mail, Return Receipt Requested]  
**To:** {{recipient_name}}  
**From:** {{sender_name}}  
**Re:** Notice of Breach and Formal Demand for Payment / Cure

Dear {{recipient_name}},

This letter constitutes formal notice on behalf of **{{sender_name}}** regarding your material breach of **[describe agreement/obligation and date]** and demands prompt resolution prior to litigation.

## 1. Summary of Facts
- **[Date]:** [State key contractual obligation or wrongful act, citing contract section / invoice / exhibit.]
- **[Date]:** [Describe breach, prior notices given, and failure to cure.]

## 2. Legal Basis & Itemized Damages
Under **[governing law/contract section]**, {{sender_name}} has incurred direct, documented damages totaling **{{demand_amount}}**, itemized as follows:
- Principal unpaid balance / direct loss: **[Amount]**
- Contractual interest / documented incidental costs: **[Amount]**

## 3. Demand & Response Deadline
To resolve this matter amicably without litigation costs, please remit **{{demand_amount}}** (or provide a concrete written settlement proposal) no later than **5:00 p.m. on {{response_deadline}}**.

## 4. Document Preservation Notice
Because litigation is reasonably anticipated if this dispute is not resolved, please preserve all emails, text messages, invoices, accounting records, and electronic files relating to this matter.

Nothing in this letter waives any legal or equitable rights or remedies of {{sender_name}}, all of which are expressly reserved.

Sincerely,  
**{{sender_name}}**`
  },
  {
    id: 'tpl-cease-desist',
    kind: 'template',
    title: 'Cease & Desist Notice (IP / Defamation / Contract Interference)',
    category: 'correspondence',
    aliases: ['cease and desist', 'C&D letter', 'trademark infringement notice', 'copyright takedown'],
    summary: 'Measured Cease & Desist letter asserting rights cleanly without triggering unnecessary declaratory-judgment jurisdiction risks, specifying infringing conduct, requested undertakings, and deadline.',
    variables: [
      { key: 'date', label: 'Date', placeholder: 'May 5, 2026', required: true },
      { key: 'recipient', label: 'Recipient', placeholder: 'XYZ Media LLC', required: true },
      { key: 'rights_holder', label: 'Rights Holder', placeholder: 'Acme Brands Inc.', required: true },
      { key: 'right_described', label: 'Protected Right / Mark / Work', placeholder: 'ACMEFLOW registered trademark (Reg. No. 1234567)', required: true },
      { key: 'deadline_date', label: 'Compliance Deadline', placeholder: 'May 19, 2026', required: true }
    ],
    jurisdictionNotes: ['Overly aggressive C&D letters can give the recipient standing to file a preemptive Declaratory Judgment action in the recipient’s home forum — calibrate tone carefully with counsel.'],
    templateMarkdown: `# NOTICE OF UNAUTHORIZED USE AND DEMAND TO CEASE AND DESIST

**Date:** {{date}}  |  **To:** {{recipient}}  |  **From:** {{rights_holder}}

1. **Protected Rights:** **{{rights_holder}}** is the owner of **{{right_described}}**.
2. **Unauthorized Conduct:** It has come to our attention that you are currently **[describe exact infringing URLs, products, statements, or conduct with dates]**.
3. **Requested Action:** Please confirm in writing by **{{deadline_date}}** that you have: (a) permanently ceased the unauthorized use identified above; (b) removed all infringing listings/posts/materials; and (c) preserved all related records and sales/analytics data.
4. **Reservation of Rights:** {{rights_holder}} prefers to resolve this matter cooperatively, while expressly reserving all rights and remedies at law and in equity.`
  },
  {
    id: 'tpl-litigation-hold',
    kind: 'template',
    title: 'Litigation Hold & ESI Preservation Notice (FRCP 37(e))',
    category: 'compliance',
    aliases: ['litigation hold', 'preservation notice', 'ESI hold', 'spoliation prevention'],
    summary: 'Immediate custodian preservation notice suspending auto-deletion across email, Slack/Teams, mobile texts, cloud drives, and laptops to prevent FRCP 37(e) spoliation sanctions.',
    variables: [
      { key: 'date', label: 'Notice Date', placeholder: 'April 2, 2026', required: true },
      { key: 'matter_name', label: 'Matter / Dispute Name', placeholder: 'Acme v. Beta Contract Dispute', required: true },
      { key: 'custodians', label: 'Target Custodians / Departments', placeholder: 'Sales Leadership, Product Engineering, Finance', required: true },
      { key: 'date_range', label: 'Preservation Date Range', placeholder: 'January 1, 2024 to Present', required: true },
      { key: 'contact_person', label: 'Legal Hold Coordinator', placeholder: 'General Counsel / Legal Operations', required: true }
    ],
    jurisdictionNotes: ['Issue immediately once litigation is "reasonably anticipated" — failure to suspend auto-delete policies (Slack/email/text retention) is the #1 trigger of FRCP 37(e) sanctions.'],
    templateMarkdown: `# MANDATORY LITIGATION HOLD & DOCUMENT PRESERVATION NOTICE

**CONFIDENTIAL — ATTORNEY-CLIENT PRIVILEGED / WORK PRODUCT (if issued by counsel)**  
**Date:** {{date}}  |  **Matter:** {{matter_name}}  |  **To:** {{custodians}}

## 1. Immediate Duty to Preserve
Because a legal claim or dispute involving **{{matter_name}}** is pending or reasonably anticipated, you are legally required to **PRESERVE ALL potentially relevant documents and electronically stored information (ESI)** created, modified, or received from **{{date_range}}**.

## 2. Covered Data Sources (SUSPEND ALL AUTO-DELETION)
- Work and relevant personal **Email** accounts (including Sent, Drafts, Deleted Items, archives)
- **Messaging Apps** (Slack, Microsoft Teams, SMS/iMessage, WhatsApp, Signal — disable disappearing messages!)
- **Cloud Drives & Collaboration Tools** (Google Drive, SharePoint, OneDrive, Jira, Notion, Salesforce)
- **Local Devices & Physical Files** (laptops, external drives, handwritten notes, calendars, voicemails)

## 3. Prohibited Actions
**DO NOT** delete, alter, overwrite, reformat, or discard any potentially relevant files or devices, even under routine company retention schedules. IT has been instructed to suspend automated purge policies for covered accounts.

## 4. Mandatory Acknowledgment
Please reply to **{{contact_person}}** within **48 hours** confirming receipt, compliance, and identifying any additional custodians or data repositories holding relevant materials.`
  },
  {
    id: 'tpl-motion-brief',
    kind: 'template',
    title: 'Federal Motion & Memorandum of Law Blueprint (CREAC)',
    category: 'litigation_brief',
    aliases: ['motion brief', 'memorandum of law', 'motion to dismiss', 'summary judgment brief', 'CREAC brief'],
    summary: 'Court-ready structural blueprint for a Federal Motion to Dismiss (FRCP 12(b)(6)) or Motion for Summary Judgment (FRCP 56), including caption, issues presented, record-cited facts, standard of review, and CREAC argument sections.',
    variables: [
      { key: 'court_name', label: 'Court Name', placeholder: 'UNITED STATES DISTRICT COURT FOR THE NORTHERN DISTRICT OF CALIFORNIA', required: true },
      { key: 'plaintiff', label: 'Plaintiff', placeholder: 'ACME CORP.', required: true },
      { key: 'defendant', label: 'Defendant', placeholder: 'BETA INC.', required: true },
      { key: 'case_number', label: 'Case / Docket No.', placeholder: 'Case No. 3:26-cv-00123', required: true },
      { key: 'motion_title', label: 'Motion Title', placeholder: 'DEFENDANT’S MOTION TO DISMISS UNDER FED. R. CIV. P. 12(b)(6)', required: true }
    ],
    jurisdictionNotes: ['Verify exact local court rules for font size, page/word limits, Table of Contents/Authorities requirements, meet-and-confer certificate, and proposed order attachment!'],
    templateMarkdown: `# {{court_name}}

**{{plaintiff}}**, Plaintiff,  
v.  
**{{defendant}}**, Defendant.  
**{{case_number}}**

## {{motion_title}}

> **COUNSEL REVIEW REQUIRED:** Draft generated via DocketKit. Independently Shepardize/KeyCite every authority, confirm local-rule word limits, and verify every record/Bates citation before filing.

### I. INTRODUCTION & PRELIMINARY STATEMENT
[2–3 crisp paragraphs framing the dispositive legal defect, governing rule, and exact relief requested.]

### II. ISSUES PRESENTED
1. Whether [Plaintiff's Claim I] fails as a matter of law under [Controlling Rule/Statute] because [dispositive factual/legal reason].

### III. STATEMENT OF RELEVANT FACTS
*[Pin EVERY factual assertion strictly to Complaint paragraphs (Compl. ¶ __) or Bates-numbered Vault exhibits (Ex. A, BATES-00001).]*

### IV. LEGAL STANDARD
*[Insert governing standard of review — e.g., FRCP 12(b)(6) Twombly/Iqbal plausibility standard or FRCP 56 genuine dispute of material fact standard.]*

### V. ARGUMENT (CREAC)
#### A. [Assertive Point Heading Stating Why Movant Wins on Issue 1]
- **Conclusion:** [Lead with clear legal conclusion.]
- **Rule & Controlling Authority:** [State numbered legal elements with verified primary authorities.]
- **Explanation & Application:** [Apply exact record facts to each element; preemptively distinguish adverse facts/authority.]

### VI. CONCLUSION & PRAYER FOR RELIEF
For the foregoing reasons, [Movant] respectfully requests that the Court grant this Motion and enter an Order [specifying exact relief requested].

Respectfully submitted,  
Dated: [YYYY-MM-DD]  
____________________________________  
[Counsel Name, Bar No., Firm, Address, Email]`
  },
  {
    id: 'tpl-research-memo',
    kind: 'template',
    title: 'Formal Legal Research Memorandum (IRAC)',
    category: 'litigation_brief',
    aliases: ['legal memo', 'research memorandum', 'IRAC memo', 'case evaluation memo'],
    summary: 'Objective internal legal memorandum organizing Questions Presented, Brief Answers, Statement of Facts, IRAC Discussion with candid counterarguments, and Action Plan.',
    variables: [
      { key: 'to_recipient', label: 'To', placeholder: 'Managing Partner / Client Team', required: true },
      { key: 'from_author', label: 'From', placeholder: 'Legal Research Workspace (Draft)', required: true },
      { key: 'date', label: 'Date', placeholder: 'May 10, 2026', required: true },
      { key: 're_subject', label: 'Re (Matter & Issue)', placeholder: 'Enforceability of Non-Compete & Trade Secret Remedies', required: true },
      { key: 'jurisdiction', label: 'Jurisdiction', placeholder: 'California / 9th Circuit', required: true }
    ],
    jurisdictionNotes: ['Distinguish clearly between binding primary authorities in the target jurisdiction and persuasive out-of-jurisdiction authorities.'],
    templateMarkdown: `# MEMORANDUM

**TO:** {{to_recipient}}  
**FROM:** {{from_author}}  
**DATE:** {{date}}  
**RE:** {{re_subject}}  
**JURISDICTION:** {{jurisdiction}}

> **DRAFTING NOTICE:** Unverified analytical work product prepared with DocketKit — verify all primary citations and statutory text with licensed counsel.

## I. QUESTIONS PRESENTED
1. Under {{jurisdiction}} law, [precise legal question incorporating dispositive facts]?

## II. BRIEF ANSWER
[Direct, candid bottom-line assessment + key risk tier and conditions.]

## III. STATEMENT OF FACTS
[Chronological, neutral summary citing verified Vault exhibits or noting factual gaps.]

## IV. DISCUSSION (IRAC)
### A. [Issue 1]
- **Rule:** [Elements, statute, and governing standard.]
- **Application:** [Fact-by-element analysis.]
- **Counterarguments & Defenses:** [Candid assessment of opponent’s strongest arguments.]

## V. CONCLUSION & RECOMMENDED NEXT STEPS
1. [Immediate deadline/preservation step]
2. [Targeted factual investigation or discovery needed]
3. [Primary authorities requiring live verification]`
  },
  {
    id: 'tpl-discovery-requests',
    kind: 'template',
    title: 'FRCP 33 Interrogatories & FRCP 34 Requests for Production (RFP) Set',
    category: 'discovery',
    aliases: ['discovery requests', 'interrogatories', 'RFPs', 'requests for production', 'FRCP 33 34'],
    summary: 'Proportional, narrowly tailored first set of Interrogatories (<=25 limit) and Requests for Production with ESI format instructions and Privilege Log demand.',
    variables: [
      { key: 'propounding_party', label: 'Propounding Party', placeholder: 'Plaintiff Acme Corp.', required: true },
      { key: 'responding_party', label: 'Responding Party', placeholder: 'Defendant Beta Inc.', required: true },
      { key: 'date_range', label: 'Relevant Time Period', placeholder: 'January 1, 2024 through the present', required: true }
    ],
    jurisdictionNotes: ['FRCP 33 caps interrogatories at 25 (including discrete subparts); FRCP 34 requires 30-day specific written responses stating whether any documents are withheld on objections.'],
    templateMarkdown: `# FIRST SET OF INTERROGATORIES AND REQUESTS FOR PRODUCTION

**Propounding Party:** {{propounding_party}}  |  **Responding Party:** {{responding_party}}  |  **Relevant Period:** {{date_range}}

## DEFINITIONS & ESI INSTRUCTIONS
- "**COMMUNICATIONS**" includes emails, Slack/Teams messages, SMS/texts, letters, and meeting notes.
- **ESI Format (FRCP 34(b)(2)(E)):** Produce spreadsheets in native format; produce emails/documents as searchable PDF/TIFF with standard metadata load file and sequential Bates numbers.
- **Privilege Log (FRCP 26(b)(5)):** For any withheld document, provide Bates/Doc ID, date, author, recipients, document type, privilege claimed, and factual basis.

## INTERROGATORIES (FRCP 33 — MAX 25)
1. Identify each person with knowledge of [core transaction/event], stating their title, dates of involvement, and subject matter of knowledge.
2. State all facts supporting each Affirmative Defense asserted in your Answer, identifying all supporting documents by Bates number.
3. Itemize all damages, setoffs, or mitigation amounts you contend apply in this action, including the calculation methodology.

## REQUESTS FOR PRODUCTION (FRCP 34)
1. All executed agreements, amendments, SOWs, and change orders between the Parties during {{date_range}}.
2. All non-privileged Communications between [Key Custodians] concerning [disputed breach/performance issue] during {{date_range}}.
3. All invoices, payment records, accounting ledgers, and written notices of dispute or cure relating to the Agreement.`
  },
  {
    id: 'tpl-deposition-outline',
    kind: 'template',
    title: 'Witness Deposition Outline & Exhibit Impeachment Matrix',
    category: 'discovery',
    aliases: ['deposition outline', 'witness exam', 'FRCP 30 outline', 'cross examination'],
    summary: 'Structured witness examination outline with standard admonitions, background lock-in, funnel-questioning modules, and Bates-anchored exhibit impeachment blocks.',
    variables: [
      { key: 'witness_name', label: 'Deponent Name & Role', placeholder: 'Pat Smith, VP of Operations', required: true },
      { key: 'matter_name', label: 'Matter Name', placeholder: 'Acme v. Beta', required: true },
      { key: 'date', label: 'Deposition Date', placeholder: 'July 14, 2026', required: true }
    ],
    jurisdictionNotes: ['FRCP 30(d)(1) presumptively limits depositions to 1 day of 7 hours of on-the-record testimony.'],
    templateMarkdown: `# DEPOSITION OUTLINE — {{witness_name}}

**Matter:** {{matter_name}}  |  **Date:** {{date}}  |  **Time Limit:** 7 hours (FRCP 30(d)(1))

## Module 1: Standard Admonitions & Preparation
- Under oath (same force as trial); verbal answers only; ask if confused; breaks allowed (except while question pending).
- Documents reviewed to prepare for today's deposition (check FRE 612 production triggers).

## Module 2: Role, Authority & Document Retention
- Exact title, reporting chain, signing authority, email/Slack/phone devices used during relevant period, receipt of Litigation Hold.

## Module 3: Core Fact Chronology (Funnel Questioning)
1. Open-ended lock-in ("Walk me through everything that happened on [Date]...")
2. Exhaust recollection ("Is there anything else you recall?")
3. Commit to position BEFORE introducing contradicting exhibit.

## Module 4: Bates-Anchored Exhibit Impeachment
| Exhibit | Bates Ref | Key Fact to Establish / Contradict | Lock-In Question |
|---|---|---|---|
| Ex. 1 | [BATES-00001] | [Authenticity + Knowledge] | "You received this email on [Date], correct?" |
| Ex. 2 | [BATES-00014] | [Prior Inconsistent Statement] | "Your sworn answer stated X, yet Ex. 2 says Y..." |`
  },
  {
    id: 'tpl-privilege-log',
    kind: 'template',
    title: 'FRCP 26(b)(5) Privilege Log Template',
    category: 'discovery',
    aliases: ['privilege log', 'FRCP 26(b)(5)', 'withheld documents log'],
    summary: 'Court-compliant FRCP 26(b)(5) privilege log table with all required columns to avoid privilege waiver challenges.',
    variables: [
      { key: 'matter_name', label: 'Matter Name', placeholder: 'Acme v. Beta', required: true },
      { key: 'producing_party', label: 'Producing Party', placeholder: 'Acme Corp.', required: true }
    ],
    jurisdictionNotes: ['Generic labels like "Privileged email" are routinely rejected by courts; state the specific legal advice sought/rendered or anticipated litigation without revealing privileged substance.'],
    templateMarkdown: `# PRIVILEGE LOG (FED. R. CIV. P. 26(b)(5))

**Matter:** {{matter_name}}  |  **Producing Party:** {{producing_party}}

| Log # | Bates / Control ID | Date | Author (Name & Role*) | Recipients (To / CC*) | Doc Type | Privilege Claimed | Specific Basis for Withholding |
|---|---|---|---|---|---|---|---|
| 1 | [PRIV-0001] | [YYYY-MM-DD] | [J. Doe, Esq. (Outside Counsel)] | [A. Smith (CFO)] | Email | Attorney–Client Privilege | Confidential legal advice regarding contract termination exposure. |
| 2 | [PRIV-0002] | [YYYY-MM-DD] | [A. Smith (CFO)] | [J. Doe, Esq.] | Memo | Work Product (FRCP 26(b)(3)) | Fact summary prepared at counsel's direction in anticipation of litigation. |

*\*Asterisk denotes licensed legal counsel.*`
  },
  {
    id: 'tpl-subpoena-objection',
    kind: 'template',
    title: 'FRCP 45 Third-Party Subpoena Written Objection Letter',
    category: 'discovery',
    aliases: ['subpoena objection', 'FRCP 45 objection', 'Rule 45(d)(2)(B)', 'nonparty objection'],
    summary: 'Timely written objections under FRCP 45(d)(2)(B) (must be served before compliance date or within 14 days of service) pausing nonparty document production pending meet-and-confer, scope narrowing, protective order, and cost-shifting.',
    variables: [
      { key: 'date', label: 'Letter Date', placeholder: 'June 10, 2026', required: true },
      { key: 'issuing_counsel', label: 'Issuing Counsel Name & Firm', placeholder: 'Jane Roe, Esq., Roe LLP', required: true },
      { key: 'case_caption', label: 'Case Caption & Number', placeholder: 'Alpha Inc. v. Beta Corp., No. 1:26-cv-01234', required: true },
      { key: 'nonparty_name', label: 'Nonparty Recipient Name', placeholder: 'Gamma Services LLC', required: true },
      { key: 'service_date', label: 'Date Subpoena Served', placeholder: 'June 1, 2026', required: true }
    ],
    jurisdictionNotes: ['Under FRCP 45(d)(2)(B), written objections MUST be served before the earlier of the time specified for compliance or 14 days after service. Serving timely objections halts mandatory production absent a court order from the compliance district.'],
    templateMarkdown: `# WRITTEN OBJECTIONS TO NONPARTY SUBPOENA (FED. R. CIV. P. 45(d)(2)(B))

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Educational template prepared in DocketKit. Have licensed counsel review and serve prior to the 14-day FRCP 45(d)(2)(B) cutoff.

**Date:** {{date}}  
**Via Email & U.S. Mail To:** {{issuing_counsel}}  
**Re:** *{{case_caption}}* — Nonparty Subpoena Served {{service_date}} on **{{nonparty_name}}**

Dear Counsel:

Pursuant to **Federal Rule of Civil Procedure 45(d)(2)(B)**, nonparty **{{nonparty_name}}** ("Nonparty") timely serves these written objections to the Subpoena to Produce Documents, Information, or Objects served on **{{service_date}}**.

## General & Specific Objections
1. **Undue Burden & Expense on a Nonparty (FRCP 45(d)(1) & (d)(2)(B)(ii)):** The Subpoena demands broad categories of documents over an overbroad timeframe without tailoring custodians or search terms, imposing disproportionate burden on a nonparty. Nonparty reserves its right to mandatory cost-shifting for significant collection, hosting, and review expenses.
2. **Party-Accessible Sources (FRCP 26(b)(2)(C)):** Nonparty objects to producing communications or contracts equally obtainable directly from parties to the action.
3. **Privilege & Work Product (FRCP 45(d)(3)(A)(iii) & 45(e)(2)):** Nonparty objects to producing attorney–client privileged communications or work-product materials.
4. **Confidential Commercial Information & Trade Secrets (FRCP 45(d)(3)(B)(i)):** Nonparty will not produce confidential business or customer records absent entry of an appropriate Stipulated Protective Order containing an Attorneys'-Eyes-Only ("AEO") tier and satisfaction of any contractual notice obligations.
5. **Geographic & Procedural Compliance (FRCP 45(c)):** Nonparty objects to any requirement exceeding Rule 45(c)'s 100-mile compliance limits or failing to allow reasonable time to comply.

## Invitation to Meet and Confer
Subject to and without waiving these objections, **{{nonparty_name}}** is willing to meet and confer regarding (a) a narrowly tailored set of non-duplicative records, (b) reasonable production timing, (c) entry of a protective order, and (d) reimbursement of nonparty compliance costs.

Sincerely,  
**[Counsel / Representative for {{nonparty_name}}]**`
  },
  {
    id: 'tpl-dpa-privacy-addendum',
    kind: 'template',
    title: 'Commercial SaaS Data Processing & Privacy Addendum (CCPA/CPRA)',
    category: 'contract',
    aliases: ['DPA', 'data processing addendum', 'CCPA addendum', 'privacy addendum', 'breach SLA'],
    summary: 'B2B SaaS Data Processing Addendum establishing CCPA/CPRA Service Provider prohibitions (no selling/sharing personal info, no secondary AI training), subprocessor notice, 48-hour breach notice SLA, and return/deletion on termination.',
    variables: [
      { key: 'effective_date', label: 'Effective Date', placeholder: 'June 1, 2026', required: true },
      { key: 'customer_name', label: 'Customer (Business / Controller)', placeholder: 'Acme Retail Inc.', required: true },
      { key: 'vendor_name', label: 'Vendor (Service Provider / Processor)', placeholder: 'CloudWidget SaaS Corp.', required: true },
      { key: 'breach_hours', label: 'Security Breach Notice Window (Hours)', placeholder: '48', required: true },
      { key: 'governing_state', label: 'Governing Law State', placeholder: 'California', required: true }
    ],
    stateClauseHooks: ['governing_law', 'privacy_recording'],
    jurisdictionNotes: ['To qualify as a "Service Provider" under CCPA/CPRA (Cal. Civ. Code § 1798.100(d)), the contract MUST expressly prohibit selling or sharing personal information, retaining/using it outside the direct business relationship, or combining it with other sources except as permitted by regulation. Add EU SCCs if EEA personal data is transferred.'],
    templateMarkdown: `# DATA PROCESSING & PRIVACY ADDENDUM (DPA)

> **DRAFTING NOTICE (NOT LEGAL ADVICE):** Educational B2B SaaS DPA template prepared in DocketKit. Have privacy counsel verify CCPA/CPRA, {{governing_state}} privacy statutes, HIPAA (if PHI applies), and cross-border transfer clauses before execution.

This Data Processing Addendum ("**DPA**") is effective **{{effective_date}}** and forms part of the Master Services Agreement ("**Agreement**") between **{{customer_name}}** ("**Customer**") and **{{vendor_name}}** ("**Vendor**").

## 1. Roles & CCPA/CPRA Service Provider Restrictions
Customer is the Business/Controller and Vendor acts solely as a **Service Provider/Processor** with respect to any personal information processed on Customer's behalf ("**Customer Personal Data**"). Vendor SHALL NOT: (a) "sell" or "share" (as defined by CCPA/CPRA) Customer Personal Data; (b) retain, use, or disclose Customer Personal Data for any purpose other than performing the contracted Services (including **NO training of generalized AI/ML models**); or (c) combine Customer Personal Data with data from other sources except as expressly permitted by applicable privacy law.

## 2. Security Measures & Subprocessors
Vendor shall maintain documented administrative, technical, and physical safeguards appropriate to data sensitivity (including encryption in transit and at rest, MFA, and least-privilege access). Vendor shall provide at least **30 days' prior written notice** before onboarding any new Subprocessor handling Customer Personal Data and remains fully liable for Subprocessor compliance.

## 3. Security Incident Notification ({{breach_hours}}-Hour SLA)
Upon discovering any actual or reasonably suspected unauthorized access, acquisition, or disclosure of Customer Personal Data ("**Security Incident**"), Vendor shall notify Customer in writing without undue delay and no later than **{{breach_hours}} hours**, providing known scope, affected data categories, and remediation updates, and shall reasonably cooperate with Customer's statutory breach notifications.

## 4. Data Subject Rights & Deletion on Termination
Vendor shall promptly assist Customer in fulfilling verified consumer access, correction, and deletion requests. Within **30 days** following Agreement termination, Vendor shall securely return or certify permanent deletion of all Customer Personal Data.

## 5. Governing Law & Amendment
This DPA is governed by the laws of **{{governing_state}}**, supersedes conflicting privacy terms in the Agreement, and may be amended only in writing signed by both Parties.

---
**IN WITNESS WHEREOF**, the Parties have executed this DPA as of the Effective Date.

| {{customer_name}} | {{vendor_name}} |
|---|---|
| Signature: _______________________ | Signature: _______________________ |
| Name / Title: ____________________ | Name / Title: ____________________ |
| Date: ____________________________ | Date: ____________________________ |`
  }
];

const CLAUSES = [
  {
    id: 'clause-liability-cap',
    kind: 'clause',
    title: 'Aggregate Limitation of Liability Cap',
    pillar: 'liability_cap',
    aliases: ['liability cap', 'limitation of liability', '12 months fees', 'uncapped liability'],
    summary: 'Caps maximum cumulative contract damages (market standard for B2B SaaS/Services is 12 months of fees paid/payable, often with negotiated 2x–3x super-caps for data breach or IP indemnity).',
    riskSignals: ['No aggregate cap at all', 'Cap limited to 1–3 months fees or $1,000 on high-value deals', 'One-sided cap protecting only the vendor', 'Blanket carve-out for "any breach of Section X" that swallows the cap'],
    standardBalanced: 'EXCEPT FOR EXCLUDED CLAIMS, EACH PARTY’S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT SHALL NOT EXCEED THE TOTAL FEES PAID OR PAYABLE BY CUSTOMER DURING THE TWELVE (12) MONTHS IMMEDIATELY PRECEDING THE FIRST EVENT GIVING RISE TO LIABILITY.',
    proCustomerFallback: 'EACH PARTY’S GENERAL LIABILITY CAP SHALL BE THE GREATER OF (A) TWELVE (12) MONTHS’ FEES OR (B) $250,000, WITH A SUPER-CAP OF THREE TIMES (3X) ANNUAL FEES FOR DATA SECURITY BREACHES, CONFIDENTIALITY BREACHES, AND THIRD-PARTY IP INDEMNIFICATION.',
    proVendorPosition: 'VENDOR’S TOTAL CUMULATIVE LIABILITY FOR ALL CLAIMS SHALL NOT EXCEED FEES ACTUALLY PAID BY CUSTOMER IN THE SIX (6) MONTHS PRIOR TO THE CLAIM.',
    negotiationTips: ['Always verify whether indemnification and confidentiality breaches sit inside the general cap, inside a 2x–3x super-cap, or completely uncapped.', 'Never accept a unilateral cap that caps vendor liability while leaving customer liability unlimited.']
  },
  {
    id: 'clause-consequential-waiver',
    kind: 'clause',
    title: 'Consequential & Indirect Damages Waiver',
    pillar: 'liability_cap',
    aliases: ['consequential damages', 'indirect damages', 'lost profits waiver', 'Hadley v Baxendale'],
    summary: 'Excludes speculative downstream indirect, special, incidental, punitive, and lost-profit damages while clarifying whether third-party indemnity payouts and data-breach remediation count as direct damages.',
    riskSignals: ['Missing consequential damages waiver', 'One-sided waiver excluding only vendor consequential damages', 'Ambiguous wording that inadvertently blocks recovery of third-party indemnity damages'],
    standardBalanced: 'NEITHER PARTY SHALL BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOSS OF PROFITS OR REVENUE, ARISING OUT OF THIS AGREEMENT, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES; PROVIDED THAT THIS EXCLUSION DOES NOT LIMIT AMOUNTS PAYABLE TO THIRD PARTIES UNDER SECTION [INDEMNIFICATION].',
    proCustomerFallback: 'NEITHER PARTY IS LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES, EXCEPT THAT DIRECT DAMAGES EXPRESSLY INCLUDE REASONABLE DATA-BREACH NOTIFICATION, FORENSIC INVESTIGATION, AND CREDIT-MONITORING COSTS CAUSED BY VENDOR’S SECURITY BREACH.',
    proVendorPosition: 'IN NO EVENT SHALL VENDOR BE LIABLE FOR ANY INDIRECT, SPECIAL, INCIDENTAL, CONSEQUENTIAL, OR LOST-DATA DAMAGES OF ANY KIND.',
    negotiationTips: ['Clarify explicitly that third-party damages paid under an indemnification clause are NOT barred by the consequential-damages waiver.']
  },
  {
    id: 'clause-indemnification',
    kind: 'clause',
    title: 'Mutual Indemnification & Defense Procedure',
    pillar: 'indemnification',
    aliases: ['indemnity', 'hold harmless', 'IP indemnity', 'third-party claims'],
    summary: 'Allocates third-party defense and settlement costs (typically IP infringement, bodily injury/property damage, gross negligence, and willful misconduct) with clear notice and defense-control rules.',
    riskSignals: ['One-sided customer indemnity covering vendor’s own negligence', 'Broad "any breach of this Agreement" indemnity bypassing the liability cap', 'No right to approve settlements admitting fault or imposing non-monetary obligations'],
    standardBalanced: 'Each Party shall defend, indemnify, and hold harmless the other Party from third-party claims, damages, and reasonable attorney fees to the extent arising from (a) the indemnifying Party’s gross negligence, willful misconduct, or violation of law, or (b) [for Vendor] allegations that the Deliverables/Service infringe a valid third-party intellectual property right. Indemnification is conditioned on prompt written notice, sole defense control (provided no settlement admits fault or binds the indemnified Party without written consent), and reasonable cooperation.',
    proCustomerFallback: 'Vendor shall defend and indemnify Customer against third-party claims alleging IP infringement, breach of data security/privacy laws, or gross negligence/willful misconduct, without limiting Customer’s right to participate with counsel of its own choosing.',
    proVendorPosition: 'Vendor defends Customer solely against third-party U.S. patent/copyright infringement claims caused by unmodified Vendor software, subject to standard combination/modification exclusions and Vendor’s option to procure rights, modify, or refund unused prepaid fees.',
    negotiationTips: ['Narrow "any breach" indemnities strictly to third-party claims — first-party breach claims belong under standard contract damages + liability cap.', 'Require written consent before any settlement that admits fault or imposes ongoing injunctions.']
  },
  {
    id: 'clause-ip-ownership',
    kind: 'clause',
    title: 'Background IP vs. Custom Deliverables Assignment',
    pillar: 'ip_ownership',
    aliases: ['IP assignment', 'background IP', 'foreground IP', 'work made for hire'],
    summary: 'Separates pre-existing tools/frameworks (Background IP) from custom paid Deliverables (Foreground IP) to avoid accidentally assigning a company’s core technology.',
    riskSignals: ['Clause assigning "all IP conceived, reduced to practice, or used in connection with Services" without carving out pre-existing Background IP', 'Vendor retaining exclusive ownership of custom deliverables customer paid to build', 'No license back to Background IP embedded in deliverables'],
    standardBalanced: 'Each Party retains sole ownership of its Background IP. Upon full payment, Provider assigns to Customer all right, title, and interest in custom Deliverables created exclusively for Customer, and grants Customer a perpetual, worldwide, royalty-free license to use any Provider Background IP embedded in the Deliverables.',
    proCustomerFallback: 'All custom Deliverables are owned exclusively by Customer upon creation and payment; Provider shall not incorporate third-party copyleft open-source code or Provider Background IP without prior written disclosure and a perpetual royalty-free embedded license.',
    proVendorPosition: 'Provider retains all IP in its platform, templates, and generalized improvements, granting Customer a perpetual, non-exclusive license to use Deliverables internally.',
    negotiationTips: ['Never assign pre-existing tools or generalized libraries — always define and carve out Background IP explicitly.']
  },
  {
    id: 'clause-auto-renewal',
    kind: 'clause',
    title: 'Term, Auto-Renewal & Price-Increase Cap',
    pillar: 'termination_renewal',
    aliases: ['auto-renewal', 'evergreen clause', 'renewal notice window', 'price increase cap'],
    summary: 'Prevents surprise multi-year lock-ins and uncapped renewal price hikes through reasonable notice windows (30 days), reminder notices, and CPI/5% price caps.',
    riskSignals: ['90–120 day advance opt-out window before auto-renewal', 'Silent multi-year evergreen renewal with uncapped unilateral price hikes', 'No termination for uncured material breach'],
    standardBalanced: 'This Agreement renews for successive one-year terms unless either Party gives written notice of non-renewal at least thirty (30) days before the end of the then-current term. Any renewal fee increase shall be notified at least sixty (60) days prior and shall not exceed the lesser of 5% or CPI.',
    proCustomerFallback: 'No automatic renewal: renewal occurs only upon mutually signed written order form. Customer may terminate for convenience on 30 days’ written notice with pro-rata refund of prepaid unused fees.',
    proVendorPosition: 'Automatically renews for successive periods matching the Initial Term unless Customer provides written non-renewal notice at least 60 days prior to expiration.',
    negotiationTips: ['Match renewal notice deadlines with required vendor price-increase notice (e.g., vendor must give 60 days price notice so customer has 30 days to decide whether to non-renew!).']
  },
  {
    id: 'clause-arbitration-governing-law',
    kind: 'clause',
    title: 'Governing Law, Venue & Dispute Resolution',
    pillar: 'governing_law_disputes',
    aliases: ['arbitration', 'governing law', 'forum selection', 'jury waiver', 'prevailing party fees'],
    summary: 'Balances governing law, neutral venue, escalation before filing, and small-claims/injunctive carve-outs.',
    riskSignals: ['Mandatory distant foreign venue or arbitration for low-value disputes', 'One-sided prevailing-party attorney fee shifting', 'Arbitration clause lacking injunctive-relief carve-out for IP/confidentiality breaches', 'Waiver of pre-dispute jury trial (unenforceable in CA courts under Grafton Partners without arbitration)'],
    standardBalanced: 'Governed by the laws of [Neutral State, e.g., Delaware] without conflict-of-laws rules. Before filing suit, senior executives shall negotiate in good faith for 15 days. Exclusive venue lies in the state or federal courts of [Agreed Jurisdiction], with injunctive relief available to protect IP or Confidential Information.',
    proCustomerFallback: 'Governed by Customer’s home state law and courts; no mandatory arbitration or class waiver; each Party bears its own attorney fees except as awarded by statute.',
    proVendorPosition: 'Final and binding arbitration administered by JAMS/AAA in Vendor’s home city under Vendor’s state law, with injunctive relief carved out for IP protection.',
    negotiationTips: ['Remember: in California state courts, pre-dispute bench-trial jury waivers are unenforceable (Grafton Partners), though valid FAA arbitration clauses remain enforceable.']
  },
  {
    id: 'clause-data-privacy-ai',
    kind: 'clause',
    title: 'Data Security, Breach Notice & AI Model Training Restriction',
    pillar: 'data_privacy',
    aliases: ['data privacy', 'security breach notice', 'AI training ban', 'DPA', 'SOC 2'],
    summary: 'Requires commercially reasonable security controls, timely breach notification (48–72 hours), and explicit bans on training third-party AI models on confidential customer data.',
    riskSignals: ['Broad perpetual license for vendor to use customer data "to improve products and train models"', 'No specific breach notification window ("promptly" with no hours specified)', 'Zero security standards or subprocessor oversight'],
    standardBalanced: 'Vendor shall maintain industry-standard security safeguards (e.g., SOC 2 Type II / ISO 27001), notify Customer within 72 hours of confirming a Security Incident affecting Customer Data, and shall NOT sell Customer Data or use Customer Data to train foundation or cross-customer AI models without Customer’s explicit written opt-in.',
    proCustomerFallback: 'Vendor notifies Customer within 48 hours of discovering a suspected or confirmed Security Incident, cooperates in remediation, bears reasonable notification/forensic costs, and strictly segregates Customer Data from all AI training pipelines.',
    proVendorPosition: 'Vendor maintains reasonable technical safeguards, notifies Customer without undue delay upon confirming a breach, and may use strictly aggregated, de-identified telemetry to maintain service reliability.',
    negotiationTips: ['Distinguish aggregated operational telemetry (e.g., latency metrics) from confidential customer content/prompts.']
  },
  {
    id: 'clause-non-compete-solicit',
    kind: 'clause',
    title: 'Non-Compete & Non-Solicitation Risk Guardrails',
    pillar: 'non_compete_solicit',
    aliases: ['non-compete', 'non-solicit', 'restrictive covenant', 'blue pencil'],
    summary: 'Highlights severe state-law invalidity traps (banned in CA, MN, OK, ND; salary-threshold restricted in CO, WA, IL, MA, OR, DC, VA, MD, etc.) and narrower enforceable alternatives.',
    riskSignals: ['Blanket non-compete applied to CA/MN/OK/ND workers (void and can trigger affirmative statutory penalties in CA!)', 'Duration > 12–24 months or nationwide/global geographic scope unrelated to actual duties', 'Non-solicit barring responses to general public job postings'],
    standardBalanced: 'During the Term and for twelve (12) months thereafter, neither Party shall knowingly directly solicit for employment any employee of the other Party with whom it had material contact under this Agreement (excluding general public job advertisements not targeted at such personnel). [No employee non-compete where prohibited by state law.]',
    proCustomerFallback: 'Remove all non-compete covenants entirely; rely strictly on Confidentiality/NDA, Trade Secret protection (DTSA), and narrowly tailored 12-month direct employee non-solicitation with general-posting carve-out.',
    proVendorPosition: '12-month narrowly tailored non-solicitation of directly serviced customer accounts and project personnel, limited strictly to states where enforceable under applicable statutory thresholds.',
    negotiationTips: ['ALWAYS call lookup_state_law for the worker’s primary state of residence/work before drafting or enforcing any restrictive covenant.']
  },
  {
    id: 'clause-unilateral-mod',
    kind: 'clause',
    title: 'Amendment & No Unilateral Modification',
    pillar: 'payment_force_majeure',
    aliases: ['unilateral modification', 'amendment', 'clickwrap change', 'materially degrade'],
    summary: 'Prevents one party from silently rewriting binding contract terms via a website URL update during a paid term.',
    riskSignals: ['"Vendor may modify these Terms at any time in its sole discretion by posting an updated URL"', 'Online terms overriding negotiated signed order forms'],
    standardBalanced: 'This Agreement may be amended only by a writing signed by authorized representatives of both Parties. Any updates to incorporated online policies (such as Security or SLA policies) shall not materially degrade Customer’s core rights or security protections during an active Subscription Term.',
    proCustomerFallback: 'No unilateral updates to incorporated URLs take effect until the next mutually signed renewal term; if a mandatory legal change materially degrades service, Customer may terminate for pro-rata refund.',
    proVendorPosition: 'Vendor may update standard product documentation and online terms prospectively upon 30 days’ written notice, without materially reducing core security or functionality.',
    negotiationTips: ['Watch for hidden hyperlinks ("subject to Vendor’s Terms at vendor.com/legal, updated from time to time") that silently undo negotiated MSA redlines!']
  },
  {
    id: 'clause-force-majeure',
    kind: 'clause',
    title: 'Force Majeure & Termination Out',
    pillar: 'payment_force_majeure',
    aliases: ['force majeure', 'act of god', 'impossibility', 'excused delay'],
    summary: 'Excuses non-performance during extraordinary events beyond reasonable control while preserving fee-payment duties and adding a termination exit if disruption lasts >30–60 days.',
    riskSignals: ['Force majeure excusing Vendor indefinitely with no right for Customer to terminate or receive pro-rata refund', 'Routine supply-chain cost increases or vendor software bugs listed as force majeure'],
    standardBalanced: 'Neither Party is liable for delay or failure (other than payment obligations) caused by events beyond its reasonable control (natural disasters, war, government orders, widespread utility/internet outages), provided the affected Party gives prompt notice and uses reasonable mitigation efforts. If the event continues for more than thirty (30) consecutive days, the unaffected Party may terminate affected Services with a pro-rata refund of prepaid unused fees.',
    proCustomerFallback: 'Exclude vendor-preventable cyberattacks, staffing shortages, and general economic downturns from Force Majeure; allow termination + refund after 15–30 days of continuous outage.',
    proVendorPosition: 'Excuse delays caused by third-party cloud infrastructure outages, cyberattacks despite reasonable safeguards, labor disputes, or government actions.',
    negotiationTips: ['Always add a 30-day termination escape hatch + pro-rata fee refund so you are not trapped paying for an unavailable service.']
  },
  {
    id: 'clause-liquidated-damages',
    kind: 'clause',
    title: 'Liquidated Damages vs. Unenforceable Penalty Guardrails',
    pillar: 'liability_cap',
    aliases: ['liquidated damages', 'penalty clause', 'early termination fee', 'SLA credits'],
    summary: 'Distinguishes enforceable liquidated damages (reasonable pre-estimate of hard-to-quantify harm) from void punitive penalties (fixed windfall lump sums grossly disproportionate to actual loss).',
    riskSignals: ['Flat punitive early-termination penalty (e.g., $500,000 fixed penalty regardless of remaining contract value or actual harm)', 'Liquidated damages stacked ON TOP of unlimited actual/consequential damages rather than sole remedy'],
    standardBalanced: 'If Vendor fails to meet the Uptime SLA, Customer shall receive the tiered Service Credits set forth in Exhibit A as a reasonable pre-estimate of administrative disruption (not a penalty); provided that chronic failure (3+ consecutive months below SLA) entitles Customer to terminate for cause with a pro-rata refund of prepaid unused fees.',
    proCustomerFallback: 'Delete fixed early-termination penalties entirely; limit early termination without cause to actual documented wind-down costs capped at 30 days of fees.',
    proVendorPosition: 'If Customer terminates a multi-year discounted subscription early for convenience, Customer pays 50% of remaining committed subscription fees reflecting upfront onboarding and capacity allocation.',
    negotiationTips: ['Under common law and UCC § 2-718, a liquidated-damages figure grossly disproportionate to anticipated actual damages is void as an unenforceable penalty — flag flat six-figure termination penalties immediately.']
  },
  {
    id: 'clause-assignment-change-of-control',
    kind: 'clause',
    title: 'Assignment & M&A Change-of-Control Carve-Out',
    pillar: 'ip_ownership',
    aliases: ['assignment', 'change of control', 'anti-assignment', 'M&A consent', 'successor'],
    summary: 'Prevents a vendor or counterparty from blocking an acquisition, merger, or corporate reorganization via an overly rigid anti-assignment clause.',
    riskSignals: ['"Neither party may assign this Agreement (including by merger, acquisition, or change of control) without prior written consent" — creates deal-blocking M&A hold-up leverage!', 'Asymmetric clause letting Vendor freely assign while forbidding Customer from assigning in a merger'],
    standardBalanced: 'Neither Party may assign this Agreement without the other Party’s prior written consent (not to be unreasonably withheld), EXCEPT that either Party may assign this Agreement without consent to an Affiliate or to a successor in interest in connection with a merger, acquisition, corporate reorganization, or sale of all or substantially all of its assets (provided the assignee is not a direct competitor and assumes all obligations in writing).',
    proCustomerFallback: 'Permit Customer free assignment to Affiliates and M&A successors upon written notice; require Vendor to obtain Customer’s consent before assigning to a competitor or materially less creditworthy entity.',
    proVendorPosition: 'Allow Vendor free assignment in M&A/financing; require Customer consent for assignment to a direct Vendor competitor or if seat/usage volume materially expands.',
    negotiationTips: ['Always verify whether a "deemed assignment upon change of control (>50% voting stock)" clause exists during M&A diligence — it can force renegotiating key customer/vendor deals before closing.']
  },
  {
    id: 'clause-commercial-lease-cam-nnn',
    kind: 'clause',
    title: 'Commercial Lease CAM / Triple-Net (NNN) Pass-Throughs & Audit Rights',
    pillar: 'payment_force_majeure',
    aliases: ['CAM', 'NNN', 'triple net', 'operating expenses', 'commercial lease', 'expense cap', 'audit rights'],
    summary: 'Controls how landlords pass through Common Area Maintenance (CAM), property taxes, and insurance in commercial leases, preventing hidden capital-expenditure or administrative-fee bloat.',
    riskSignals: ['Uncapped CAM pass-throughs including landlord capital replacements (roof/HVAC), leasing commissions, or executive overhead', 'No annual reconciliation statement or tenant right to audit operating expense books'],
    standardBalanced: 'Tenant pays its Pro Rata Share of Operating Expenses (CAM, real estate taxes, and property insurance), provided that: (a) controllable CAM increases are capped at 5% per year on a non-cumulative basis; (b) Operating Expenses exclude structural/capital replacements (unless amortized over useful life to reduce operating costs), leasing commissions, landlord financing costs, and fines; and (c) Tenant has 90 days after annual reconciliation to audit books, with Landlord reimbursing audit costs if overcharges exceed 5%.',
    proCustomerFallback: 'Cap controllable CAM at 3–4% non-cumulative, exclude all capital expenditures and management fees above 3% of gross rents, and provide a 180-day audit window with reimbursement if overcharges exceed 3%.',
    proVendorPosition: 'Include all customary building operating, maintenance, security, tax, insurance, and 5% management/administrative fees, with a 60-day audit window conducted by a non-contingency CPA.',
    negotiationTips: ['In NNN leases, always define "controllable vs. uncontrollable" CAM expenses and explicitly exclude structural roof/foundation replacements and landlord legal/brokerage fees.']
  },
  {
    id: 'clause-real-estate-earnest-money-contingencies',
    kind: 'clause',
    title: 'Real Estate Earnest Money Escrow, Inspection, Financing & Appraisal Contingencies',
    pillar: 'termination_renewal',
    aliases: ['earnest money', 'inspection contingency', 'financing contingency', 'appraisal contingency', 'real estate PSA', 'escrow deposit'],
    summary: 'Protects buyer earnest money deposits during due diligence, inspection, loan underwriting, and appraisal while giving sellers clear cure periods and liquidated-damages remedies upon unjustified buyer default.',
    riskSignals: ['Non-refundable "hard" earnest money from Day 1 with no inspection, title, or financing contingency', 'Missing escrow holder instructions or ambiguous notice deadline causing inadvertent contingency waiver'],
    standardBalanced: 'Buyer shall deposit Earnest Money with the named Escrow/Title Company within three (3) business days of Effective Date. Buyer’s obligation to close is conditioned upon satisfactory physical/environmental inspection, clear marketable title, financing commitment, and appraisal at or above Purchase Price within the stated contingency periods. If Buyer timely terminates in writing under an unsatisfied contingency, Escrow Holder shall promptly refund the Earnest Money in full.',
    proCustomerFallback: 'Keep all contingencies active until affirmative written removal (no passive/automatic waiver), require Seller to cure title defects or credit repair costs, and limit Seller’s sole remedy for buyer breach to retention of Earnest Money.',
    proVendorPosition: 'Set tight 10-day inspection and 21-day financing windows with automatic waiver if Buyer does not object in writing, and convert Earnest Money to non-refundable liquidated damages upon expiration of due diligence.',
    negotiationTips: ['Always verify whether the governing state uses passive contingency expiration vs. affirmative written removal (e.g., California CAR forms require written contingency removal).']
  }
];

// Load modular personal & business contract template batches from data-sources/templates/*.json
const MODULAR_DIR = path.resolve(__dirname, '..', 'data-sources', 'templates');
const DEFAULT_LEGACY_HOOKS = {
  'tpl-oneway-nda': ['governing_law', 'privacy_recording'],
  'tpl-msa': ['governing_law', 'auto_renewal', 'jury_waiver'],
  'tpl-sow': ['governing_law'],
  'tpl-saas-terms': ['governing_law', 'auto_renewal', 'privacy_recording', 'jury_waiver'],
  'tpl-employment-offer': ['governing_law', 'worker_classification', 'non_compete'],
  'tpl-severance-checklist': ['governing_law', 'non_compete', 'settlement_1542'],
  'tpl-demand-letter': ['governing_law'],
  'tpl-cease-desist': ['governing_law'],
  'tpl-litigation-hold': ['governing_law'],
  'tpl-motion-brief': ['governing_law'],
  'tpl-research-memo': ['governing_law'],
  'tpl-discovery-requests': ['governing_law'],
  'tpl-deposition-outline': ['governing_law'],
  'tpl-privilege-log': ['governing_law'],
  'tpl-subpoena-objection': ['governing_law']
};
const allTemplates = TEMPLATES.map((t) => ({
  audience: t.category === 'litigation_brief' || t.category === 'discovery' ? 'both' : 'business',
  ...(t.stateClauseHooks ? {} : { stateClauseHooks: DEFAULT_LEGACY_HOOKS[t.id] || ['governing_law'] }),
  ...t
}));
const existingIds = new Set(allTemplates.map((t) => t.id));

if (fs.existsSync(MODULAR_DIR)) {
  const files = fs
    .readdirSync(MODULAR_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(MODULAR_DIR, file), 'utf8');
    const batch = JSON.parse(raw);
    if (!Array.isArray(batch)) {
      throw new Error(`Expected JSON array in ${file}`);
    }
    for (const tpl of batch) {
      if (!tpl.id || !tpl.title || !tpl.templateMarkdown || !Array.isArray(tpl.variables)) {
        throw new Error(`Invalid template entry in ${file}: ${tpl?.id || 'unknown'}`);
      }
      if (existingIds.has(tpl.id)) {
        // Modular file overrides legacy stub if same ID
        const idx = allTemplates.findIndex((x) => x.id === tpl.id);
        if (idx >= 0) allTemplates[idx] = tpl;
      } else {
        allTemplates.push(tpl);
        existingIds.add(tpl.id);
      }
    }
  }
}

const dataset = {
  source: 'DocketKit Open Legal Templates & Commercial Clause Playbook (Personal + Business, 51-Jurisdiction Ready)',
  attribution:
    'Apache-2.0 clean-room educational templates and clause fallback playbooks authored for DocketKit. Not legal advice; customize with licensed counsel for governing jurisdiction.',
  dateGenerated: new Date().toISOString().slice(0, 10),
  templateCount: allTemplates.length,
  clauseCount: CLAUSES.length,
  templates: allTemplates,
  clauses: CLAUSES
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
console.log(
  `Generated ${OUT_PATH}: ${dataset.templateCount} templates + ${dataset.clauseCount} commercial clause playbooks.`
);
