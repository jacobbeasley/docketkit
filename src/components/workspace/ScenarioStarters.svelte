<script lang="ts">
  interface Props {
    stateCode?: string;
    onSelect: (prompt: string) => void;
  }

  let { stateCode = '', onSelect }: Props = $props();

  interface StarterItem {
    icon: string;
    title: string;
    desc: string;
    prompt: string;
  }

  interface StarterGroup {
    id: string;
    icon: string;
    title: string;
    subtitle: string;
    items: StarterItem[];
  }

  let stateLabel = $derived(stateCode ? stateCode.toUpperCase() : '[State]');

  let groups = $derived<StarterGroup[]>([
    {
      id: 'business',
      icon: '🏢',
      title: 'Business & Commercial Law',
      subtitle: 'Contracts, NDAs, LLCs, M&A diligence, commercial disputes',
      items: [
        {
          icon: '📑',
          title: 'Contract Risk Audit & Redline',
          desc: 'Score clause risk, flag liability/indemnity/auto-renewal traps & draft redlines',
          prompt: `Review the attached or pasted contract for my side ([Buyer / Customer / Vendor]) under ${stateLabel} law. Score risk deterministically, flag high-risk clauses (liability cap, indemnification, auto-renewal, IP ownership, termination), and propose balanced fallback redline language.\n\n[Paste contract text or attach PDF/.docx above]`
        },
        {
          icon: '✍️',
          title: 'Draft a State-Tailored Contract',
          desc: 'Assemble NDA, MSA, SOW, LLC Operating, or Contractor agreement for your state',
          prompt: `Assemble a state-tailored [Mutual NDA / B2B MSA / SOW / Independent Contractor Agreement / LLC Operating Agreement] governed by ${stateLabel} law between [Party A] and [Party B]. Include all required ${stateLabel} statutory notices and save a draft to Work Product Studio.`
        },
        {
          icon: '🏛️',
          title: 'LLC / Startup Formation & Equity Review',
          desc: 'Entity choice, operating agreement, founders vesting & IP assignment',
          prompt: `Analyze startup/business formation issues in ${stateLabel} for [Company Name]: compare LLC vs. C-Corp/S-Corp considerations, 4-year founder equity vesting (1-year cliff), IP assignment from founders/contractors, and key terms for our Operating Agreement or Bylaws.`
        },
        {
          icon: '🔍',
          title: 'M&A Diligence & IP Title Audit',
          desc: 'Change-of-control traps, assignment clauses, IP chain-of-title & liabilities',
          prompt: `Audit our uploaded contracts and corporate records for M&A / investment due diligence under ${stateLabel} law: flag change-of-control or anti-assignment clauses, unverified contractor IP ownership, non-compete enforceability, and material open liabilities.`
        },
        {
          icon: '✉️',
          title: 'Commercial Breach & Demand Letter (FRE 408)',
          desc: 'Evaluate breach elements, damages/SOL & draft formal demand letter',
          prompt: `Evaluate a commercial breach of contract claim under ${stateLabel} law: [Party] breached [agreement/section] on [Date] causing $[Amount] in damages. Check the ${stateLabel} written-contract statute of limitations and draft a formal FRE 408 Pre-Litigation Demand Letter in Work Product Studio.`
        }
      ]
    },
    {
      id: 'personal',
      icon: '🏠',
      title: 'Personal, Real Estate & Consumer Law',
      subtitle: 'Leases, evictions, small claims, loans, bills of sale & injury',
      items: [
        {
          icon: '🔑',
          title: 'Residential Lease & Security Deposit Check',
          desc: 'Audit lease traps, state deposit caps, return deadlines & repair rights',
          prompt: `Review my residential lease in ${stateLabel} (attached or pasted below). Check ${stateLabel} security deposit caps and return deadlines, habitability/repair notice rules, early termination fees, and any unenforceable lease clauses.\n\n[Paste lease terms or attach PDF]`
        },
        {
          icon: '🚪',
          title: 'Eviction / Notice to Quit Response',
          desc: 'Check notice validity, cure periods, tenant defenses & court deadlines',
          prompt: `I received a [3-day / 5-day / 30-day] Notice to Pay Rent or Quit / Eviction Notice in ${stateLabel} on [Date] for [reason]. Explain statutory notice requirements, cure deadlines, potential defenses, and urgent next steps in ${stateLabel}.`
        },
        {
          icon: '🧾',
          title: 'Small Claims & Consumer Dispute (UDAP)',
          desc: 'Demand letter, small claims limits, deceptive-practice statutes & SOL',
          prompt: `Help me evaluate a consumer / small-claims dispute in ${stateLabel} involving [merchant/contractor/landlord] over $[Amount] for [brief facts]. Check ${stateLabel} consumer protection (UDAP) rules, statute of limitations, and draft a clear pre-suit demand letter.`
        },
        {
          icon: '🚗',
          title: 'Personal Loan, Promissory Note or Bill of Sale',
          desc: 'Draft state-compliant loan, promissory note, or vehicle/property bill of sale',
          prompt: `Draft a [Personal Loan Agreement / Promissory Note / Motor Vehicle Bill of Sale / Personal Property Bill of Sale] under ${stateLabel} law between [Seller/Lender] and [Buyer/Borrower] for $[Amount] on [Date]. Include applicable ${stateLabel} usury or as-is disclosure notes.`
        },
        {
          icon: '🩹',
          title: 'Personal Injury & Comparative Fault Check',
          desc: 'Negligence elements, comparative/contributory fault bar & filing SOL',
          prompt: `Analyze a potential personal injury / negligence claim in ${stateLabel} arising from [incident] on [Date] with estimated damages of $[Amount] and disputed fault of [X]%. Run the ${stateLabel} comparative fault / damages calculator and check the personal injury statute of limitations.`
        }
      ]
    },
    {
      id: 'family',
      icon: '👨‍👩‍👧',
      title: 'Family Law & Estate Planning',
      subtitle: 'Prenups, divorce/custody prep, wills, living trusts & POAs',
      items: [
        {
          icon: '💍',
          title: 'Prenuptial / Cohabitation Agreement Review',
          desc: 'Community vs. equitable property rules, disclosure & enforceability',
          prompt: `Explain ${stateLabel} rules for a [Prenuptial / Cohabitation] Agreement (community property vs. equitable distribution, full financial disclosure, independent counsel, and waiting-period requirements) and outline key provisions to review with family counsel.`
        },
        {
          icon: '📋',
          title: 'Divorce, Custody & Separation Prep',
          desc: 'Property division framework, parenting-plan checklist & marital settlement',
          prompt: `Help me organize preparation for a divorce / separation in ${stateLabel}: explain ${stateLabel} residency and property-division principles, key child-custody / parenting-plan factors, financial disclosure documents to gather, and questions for a family law attorney.`
        },
        {
          icon: '📜',
          title: 'Will, Living Trust & Estate Planning Checklist',
          desc: 'State witness/notary execution rules, probate avoidance & beneficiaries',
          prompt: `Outline estate planning fundamentals in ${stateLabel} (Last Will vs. Revocable Living Trust, ${stateLabel} witness and notarization execution rules, beneficiary designations, and probate considerations) and draft an educational checklist or starting blueprint.`
        },
        {
          icon: '🏥',
          title: 'Financial & Healthcare Power of Attorney',
          desc: 'Durable financial POA, advance directive / living will & child consent',
          prompt: `Draft a starting blueprint and ${stateLabel} execution checklist for a [Durable Financial Power of Attorney / Healthcare Power of Attorney & Living Will / Childcare & Medical Consent] naming [Agent Name] as agent, noting ${stateLabel} witness and notary requirements.`
        }
      ]
    },
    {
      id: 'employment',
      icon: '💼',
      title: 'Employment & Workplace Law',
      subtitle: 'Severance/OWBPA, non-competes, 1099 vs W-2 & wage/EEOC claims',
      items: [
        {
          icon: '📄',
          title: 'Offer Letter, Severance & OWBPA Review',
          desc: 'Equity/vesting review, release traps, 21/45-day OWBPA & 7-day revocation',
          prompt: `Review my attached or pasted [Employment Offer Letter / Severance & Release Agreement] under ${stateLabel} and federal law (including OWBPA 21/45-day consideration and 7-day revocation rights if age 40+). Flag overbroad non-disparagement, confidentiality, IP, or clawback clauses.`
        },
        {
          icon: '🚫',
          title: 'Non-Compete & Non-Solicit Enforceability',
          desc: 'Check state bans, salary thresholds & overbreadth defenses',
          prompt: `Analyze whether this [non-compete / non-solicitation] clause is enforceable in ${stateLabel}: [duration, geographic scope, role, salary]. Cite ${stateLabel} statutory bans or income thresholds and outline negotiation or defense options.`
        },
        {
          icon: '⚖️',
          title: '1099 Contractor vs. W-2 Misclassification',
          desc: 'Run state ABC / economic-realities worker classification check',
          prompt: `Run the worker classification checker for ${stateLabel} on this engagement: [describe degree of control, whether work is core to company business, independent business status, tools/hours]. Explain ABC test vs. FLSA economic-realities exposure.`
        },
        {
          icon: '🛡️',
          title: 'Workplace Discrimination, Retaliation & Wage Claim',
          desc: 'EEOC/state agency filing deadlines, Title VII/FLSA/ADA & evidence prep',
          prompt: `Outline legal frameworks and critical filing deadlines in ${stateLabel} for a potential [unpaid overtime/wage / discrimination / retaliation / wrongful termination] claim based on [brief timeline]. Include EEOC / state agency cutoffs and evidence preservation steps.`
        }
      ]
    },
    {
      id: 'litigation',
      icon: '⚖️',
      title: 'Civil Litigation, Discovery & Deadlines',
      subtitle: 'FRCP/State deadlines, Vault extraction, briefs, subpoenas & depositions',
      items: [
        {
          icon: '⏱️',
          title: 'Federal & State Court Deadline Calculator',
          desc: 'FRCP Rule 6, CA/TX/NY/FL/IL court days, mail extensions & § 1332 check',
          prompt: `Calculate the exact court deadline: [Complaint / Motion / Discovery] was served on [YYYY-MM-DD] via [personal / ECF / mail] in [Federal Court / ${stateLabel} State Court]. Run the deterministic deadline calculator (accounting for holidays and service extensions) and check 28 U.S.C. § 1332 diversity jurisdiction if applicable.`
        },
        {
          icon: '📂',
          title: 'Discovery Vault Extraction & Privilege Screen',
          desc: 'Build Bates timeline, spot contradictions & screen FRCP 26(b)(5) privilege',
          prompt: `Search all uploaded exhibits in my active Project Discovery Vault, extract a chronological timeline pinned to exact Bates numbers and page citations, flag cross-document contradictions or privilege/PII candidates, and propose saving verified facts to my project.`
        },
        {
          icon: '📜',
          title: 'Motion to Dismiss / Summary Judgment Outline',
          desc: 'Draft CREAC brief outline under FRCP 12(b)(6), 9(b), or 56',
          prompt: `Draft a structured CREAC [Motion to Dismiss (FRCP 12(b)(6)) / Motion for Summary Judgment (FRCP 56)] blueprint on [claim/defense] under ${stateLabel} / federal law, listing governing elements, evidentiary proof gaps, and citations to verify, and save it to Work Product Studio.`
        },
        {
          icon: '📨',
          title: 'Subpoena Objections (FRCP 45) & Deposition Prep',
          desc: '14-day Rule 45 objection cutoff, undue burden & impeachment outline',
          prompt: `Help with [FRCP 45 Third-Party Subpoena Objections (served on YYYY-MM-DD) / Witness Deposition & Impeachment Outline for Witness Name]. Compute the exact 14-day objection cutoff or cross-reference Vault exhibits for contradictions, and save a draft to Work Product Studio.`
        }
      ]
    },
    {
      id: 'criminal',
      icon: '🚨',
      title: 'Criminal Law, Rights & Police / Traffic Encounters',
      subtitle: 'Constitutional rights, arraignment prep, expungement & protective orders',
      items: [
        {
          icon: '🚔',
          title: 'Police Stop, Search & Miranda Rights Guide',
          desc: '4th/5th/6th Amendment protections, warrant rules & right to counsel',
          prompt: `Explain constitutional protections (4th Amendment search/seizure, 5th Amendment right to remain silent / Miranda, 6th Amendment right to counsel) in ${stateLabel} for [traffic stop / police questioning / home search / arrest scenario], including key issues a criminal defense attorney evaluates.`
        },
        {
          icon: '⚖️',
          title: 'Criminal Charge Elements & Arraignment Prep',
          desc: 'Statutory elements, burden of proof, bail/arraignment & counsel checklist',
          prompt: `Explain the general legal elements, prosecution burden of proof, common statutory defenses, and arraignment/bail process in ${stateLabel} for [charge/offense], plus urgent questions to ask a licensed criminal defense attorney or public defender.`
        },
        {
          icon: '🧹',
          title: 'Expungement & Record Sealing Eligibility',
          desc: 'State eligibility criteria, waiting periods & official .gov petition resources',
          prompt: `Research general eligibility rules, waiting periods, disqualifying offenses, and official ${stateLabel} .gov court petition procedures for expungement or criminal record sealing in ${stateLabel} for [dismissed charge / misdemeanor / felony from Year].`
        },
        {
          icon: '🛡️',
          title: 'Restraining / Protective Order Procedure',
          desc: 'Temporary vs. permanent order standards, hearing prep & evidence checklist',
          prompt: `Explain the legal standards, emergency/temporary (TRO) vs. permanent hearing timelines, burden of proof, and evidence organization checklist for [filing / responding to] a protective or restraining order in ${stateLabel}.`
        }
      ]
    }
  ]);

  let openGroupIds = $state<string[]>(['business']);

  function toggleGroup(id: string) {
    if (openGroupIds.includes(id)) {
      openGroupIds = openGroupIds.filter((x) => x !== id);
    } else {
      openGroupIds = [...openGroupIds, id];
    }
  }
</script>

<div class="starters-wrap">
  <div class="starters-head">
    <h3>Legal Analysis, Discovery &amp; Drafting Workspace</h3>
    <p>
      Drop PDFs, Word <code>.docx</code> contracts, or emails anywhere, or pick a workflow below to populate the prompt box — edit your details, then click <strong>Send</strong>.
    </p>
  </div>

  <div class="accordion-stack">
    {#each groups as group (group.id)}
      <section class={['acc-section', openGroupIds.includes(group.id) && 'open']}>
        <button
          type="button"
          class="acc-trigger"
          aria-expanded={openGroupIds.includes(group.id)}
          onclick={() => toggleGroup(group.id)}
        >
          <span class="acc-icon" aria-hidden="true">{group.icon}</span>
          <span class="acc-meta">
            <span class="acc-title">{group.title}</span>
            <span class="acc-sub">{group.subtitle}</span>
          </span>
          <span class="acc-count">{group.items.length}</span>
          <span class="acc-chev" aria-hidden="true">{openGroupIds.includes(group.id) ? '▾' : '▸'}</span>
        </button>

        {#if openGroupIds.includes(group.id)}
          <div class="acc-body">
            {#each group.items as item}
              <button
                type="button"
                class="starter-card"
                onclick={() => onSelect(item.prompt)}
                title="Populate prompt box (does not auto-send)"
              >
                <div class="st-head">
                  <span class="st-icon" aria-hidden="true">{item.icon}</span>
                  <span class="st-title">{item.title}</span>
                </div>
                <span class="st-desc">{item.desc}</span>
              </button>
            {/each}
          </div>
        {/if}
      </section>
    {/each}
  </div>
</div>

<style>
  .starters-wrap {
    max-width: 820px;
    margin: 14px auto 20px;
    padding: 0 6px;
  }

  .starters-head {
    text-align: center;
    margin-bottom: 14px;
  }

  h3 {
    margin: 0 0 5px;
    font-size: 1.1rem;
  }

  p {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-muted);
  }

  .accordion-stack {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .acc-section {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    overflow: hidden;
  }

  .acc-section.open {
    border-color: var(--brand-border);
  }

  .acc-trigger {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 13px;
    border: none;
    background: var(--bg-page);
    color: var(--text-primary);
    cursor: pointer;
    text-align: left;
    transition: background-color 0.12s ease;
  }

  .acc-trigger:hover {
    background: var(--bg-subtle);
  }

  .acc-section.open .acc-trigger {
    border-bottom: 1px solid var(--border-subtle);
    background: var(--brand-soft);
  }

  .acc-icon {
    font-size: 1.1rem;
    flex-shrink: 0;
  }

  .acc-meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .acc-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .acc-sub {
    font-size: 0.74rem;
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .acc-count {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .acc-chev {
    font-size: 0.88rem;
    color: var(--text-muted);
    flex-shrink: 0;
    width: 14px;
    text-align: center;
  }

  .acc-body {
    padding: 10px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 8px;
  }

  .starter-card {
    text-align: left;
    padding: 10px 11px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: border-color 0.14s ease, background-color 0.14s ease;
  }

  .starter-card:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .st-head {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .st-icon {
    font-size: 1rem;
    flex-shrink: 0;
  }

  .st-title {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.25;
  }

  .st-desc {
    font-size: 0.75rem;
    line-height: 1.35;
    color: var(--text-muted);
  }
</style>
