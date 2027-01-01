<script lang="ts">
  interface Props {
    onSelect: (prompt: string) => void;
  }

  let { onSelect }: Props = $props();

  const STARTERS = [
    {
      icon: '📑',
      title: 'Contract Risk Audit & Redline',
      tag: 'Contracts',
      prompt:
        'Review this SaaS vendor clause for a buyer: "Customer shall indemnify Vendor without limit for any breach of this Agreement. Vendor’s liability shall not exceed 1 month of fees, with no exclusion of Customer’s consequential damages. Agreement auto-renews for 3 years unless cancelled 120 days prior. Vendor retains ownership of all deliverables and may use Customer Data to train AI models." Score the risk deterministically, cite clause playbooks, and save a Redline Report draft.'
    },
    {
      icon: '🏛️',
      title: '50-State Law & DuckDuckGo Check',
      tag: 'State Law + MCP',
      prompt:
        'Compare California vs. Texas law on employee non-competes, all-party vs. one-party call recording consent, comparative fault, and security deposit return deadlines. Cite the State Law KB and use DuckDuckGo state search if MCP is enabled.'
    },
    {
      icon: '⏱️',
      title: 'FRCP Deadline & Diversity Jurisdiction',
      tag: 'Procedure',
      prompt:
        'A California plaintiff served a federal complaint on May 29, 2026 against a Delaware corporation headquartered in Texas demanding exactly $75,000. Run the FRCP Rule 6(a) 21-day Answer deadline calculator (check Juneteenth!) and check whether 28 U.S.C. § 1332 diversity jurisdiction is satisfied.'
    },
    {
      icon: '📂',
      title: 'Discovery Extraction & Privilege Screen',
      tag: 'Discovery',
      prompt:
        'Search all uploaded exhibits in my active Project Discovery Vault, extract a chronological timeline pinned to exact Bates numbers and page citations, flag any hearsay or privilege-log candidates, and propose saving key facts to my project.'
    },
    {
      icon: '⚖️',
      title: 'Draft Mutual NDA from Template',
      tag: 'Drafting',
      prompt:
        'Draft a balanced Mutual NDA between Acme Robotics, Inc. (Delaware) and Summit Labs LLC (Colorado) for evaluating a joint hardware integration, 3-year survival (indefinite for trade secrets), governed by Delaware law, and save it to my Work Product Studio.'
    },
    {
      icon: '📜',
      title: 'Draft Rule 12(b)(6) Brief Outline',
      tag: 'Brief Writing',
      prompt:
        'Draft a structured CREAC Federal Motion to Dismiss (FRCP 12(b)(6)) blueprint arguing that a bare-bones fraud claim fails FRCP 9(b) particularity and Twombly/Iqbal plausibility, grounded in Federal Rules and saved to my Work Product Studio.'
    },
    {
      icon: '📨',
      title: 'Rule 45 Third-Party Subpoena Objections',
      tag: 'Subpoena / FRCP 45',
      prompt:
        'We were served as a nonparty with a broad FRCP 45 document subpoena 5 days ago demanding 5 years of customer records. Calculate our exact 14-day FRCP 45(d)(2)(B) objection cutoff, outline undue-burden & cost-shifting grounds, and draft written objections in Work Product Studio.'
    },
    {
      icon: '🏢',
      title: 'M&A Diligence & IP Title Audit',
      tag: 'Corporate / M&A',
      prompt:
        'We are preparing for a reverse-triangular merger acquisition. Audit our top legal diligence risks: (1) a key customer contract barring assignment upon ">50% change of control", (2) core app code written by an independent contractor with no signed IP assignment, and (3) a California employee non-compete.'
    }
  ];
</script>

<div class="starters-wrap">
  <div class="starters-head">
    <h3>Legal Analysis, Discovery &amp; Drafting Workspace</h3>
    <p>
      Drop PDFs, Word <code>.docx</code> contracts, or emails anywhere in this window, or start from a common workflow:
    </p>
  </div>
  <div class="starters-grid">
    {#each STARTERS as s}
      <button type="button" class="starter-card" onclick={() => onSelect(s.prompt)}>
        <div class="st-top">
          <span class="st-icon" aria-hidden="true">{s.icon}</span>
          <span class="badge badge-brand">{s.tag}</span>
        </div>
        <div class="st-title">{s.title}</div>
      </button>
    {/each}
  </div>
</div>

<style>
  .starters-wrap {
    max-width: 780px;
    margin: 20px auto;
    padding: 0 6px;
  }

  .starters-head {
    text-align: center;
    margin-bottom: 16px;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 1.15rem;
  }

  p {
    margin: 0;
    font-size: 0.87rem;
    color: var(--text-muted);
  }

  .starters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
  }

  .starter-card {
    text-align: left;
    padding: 12px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: border-color 0.14s ease, transform 0.1s ease;
  }

  .starter-card:hover {
    border-color: var(--brand);
    transform: translateY(-1px);
  }

  .st-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .st-icon {
    font-size: 1.25rem;
  }

  .st-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--text-primary);
  }
</style>
