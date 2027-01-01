import type { ToolDefinition } from '../types/ai';

export const MUTATING_LEGAL_TOOLS = new Set([
  'save_work_product_draft',
  'propose_project_update'
]);

export const LEGAL_TOOLS: ToolDefinition[] = [
  {
    name: 'search_legal_kb',
    description:
      'Search DocketKit Tier 1 curated legal practice playbooks (39 monographs across 8 practice domains) by legal issue, doctrine, or lay keywords (e.g., "motion to dismiss", "uncapped indemnity", "1099 misclassification", "hearsay", "spoliation").',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Legal issue, doctrine, statute keyword, or plain-English description.'
        },
        category: {
          type: 'string',
          enum: [
            'civil_litigation',
            'contracts_commercial',
            'evidence_procedure',
            'employment_labor',
            'corporate_ip',
            'real_estate_consumer',
            'torts_liability',
            'criminal_constitutional'
          ],
          description: 'Optional practice-area filter.'
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional additional legal keywords.'
        },
        limit: {
          type: 'integer',
          description: 'Maximum results (1–6, default 4).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_legal_playbook',
    description:
      'Retrieve full details or targeted sections of a Tier 1 legal playbook by playbook_id (elements, key authorities, defenses, critical deadlines/traps, discovery checklist, drafting guidance, and counterarguments).',
    parameters: {
      type: 'object',
      properties: {
        playbook_id: {
          type: 'string',
          description: 'Exact Tier 1 playbook ID (e.g., "pleadings-rule12b6", "indemnification-liability-caps").'
        },
        sections: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'overview',
              'elements',
              'authorities',
              'defenses',
              'deadlinesAndTraps',
              'intakeQuestions',
              'discoveryChecklist',
              'draftingGuidance',
              'counterarguments',
              'escalationCriteria',
              'practiceNotes'
            ]
          },
          description: 'Optional subset of sections to keep context focused.'
        }
      },
      required: ['playbook_id']
    }
  },
  {
    name: 'search_federal_rules',
    description:
      'Search Tier 2 public-domain Federal Rules & Statutory Anchors (FRCP, FRE, FRAP, 28 U.S.C., U.S. Constitution, UCC Article 2).',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Rule number or topic (e.g., "FRCP 12(b)(6)", "FRE 803(6)", "28 U.S.C. 1332", "UCC 2-207").'
        },
        rule_set: {
          type: 'string',
          enum: ['FRCP', 'FRE', 'FRAP', 'USC', 'CONSTITUTION', 'UCC']
        },
        limit: { type: 'integer', description: 'Maximum matches (1–5, default 3).' }
      },
      required: ['query']
    }
  },
  {
    name: 'get_federal_rule',
    description:
      'Retrieve full provisions, deadline triggers, and official URL for a Tier 2 Federal Rule or statutory anchor by rule_id.',
    parameters: {
      type: 'object',
      properties: {
        rule_id: {
          type: 'string',
          description: 'Exact rule_id (e.g., "frcp-12", "fre-502", "usc-28-1332").'
        }
      },
      required: ['rule_id']
    }
  },
  {
    name: 'search_templates_and_clauses',
    description:
      'Search Tier 3 Apache-2.0 Open Legal Templates (16 contracts, briefs, memos, discovery sets, litigation hold) and Commercial Clause Playbooks (standard/pro-customer/pro-vendor fallback redlines).',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Template or clause topic (e.g., "mutual NDA", "MSA", "liability cap", "motion brief", "litigation hold", "indemnification").'
        },
        kind: {
          type: 'string',
          enum: ['all', 'template', 'clause'],
          description: 'Filter to templates, clauses, or both.'
        },
        limit: { type: 'integer', description: 'Maximum results (1–6, default 4).' }
      },
      required: ['query']
    }
  },
  {
    name: 'get_template_or_clause',
    description:
      'Fetch the full structured Markdown template (with variables and jurisdiction notes) or full clause fallback playbook (standard, pro-customer, pro-vendor, risk signals) by exact id.',
    parameters: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Exact template or clause ID (e.g., "tpl-mutual-nda", "tpl-motion-brief", "clause-liability-cap").'
        }
      },
      required: ['id']
    }
  },
  {
    name: 'lookup_legal_glossary',
    description:
      'Search Tier 4 Legal Glossary & The Indigo Book (CC0) Citation Format Rules for legal definitions, standards of review, burdens of proof, and federal citation formatting.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Legal term or citation format query (e.g., "de novo", "spoliation", "SCOTUS citation", "ABC test").'
        },
        limit: { type: 'integer', description: 'Maximum matches (1–5, default 3).' }
      },
      required: ['query']
    }
  },
  {
    name: 'lookup_state_law',
    description:
      'Query DocketKit Tier 5 50-State + D.C. (51-jurisdiction) State Law KB for state-specific statutes of limitations, comparative/contributory fault rules, non-compete laws, ABC vs. common-law worker classification, one-party vs. all-party recording consent, security deposit deadlines, civil answer deadlines, anti-SLAPP strength, privacy/UDAP statutes, small claims caps, and official .gov portal links.',
    parameters: {
      type: 'object',
      properties: {
        state: {
          type: 'string',
          description: '2-letter state code or full state name (e.g., "CA", "Texas", "NY", "VA", "DC") OR cross-state query (e.g., "all-party recording", "banned non-compete").'
        },
        limit: { type: 'integer', description: 'Max states to return for cross-state search (1–6, default 3).' }
      },
      required: ['state']
    }
  },
  {
    name: 'load_legal_skill',
    description:
      'Load a structured legal practice playbook skill on demand (progressive disclosure).',
    parameters: {
      type: 'object',
      properties: {
        skill_id: {
          type: 'string',
          enum: [
            'matter-intake-and-conflict-screen',
            'discovery-evidence-extraction',
            'external-research-and-citation-verification',
            'irac-creac-legal-analysis',
            'statutory-and-regulatory-interpretation',
            'contract-review-and-redlining',
            'brief-and-motion-writing',
            'contract-and-template-drafting',
            'deposition-and-discovery-requests',
            'legal-ethics-and-anti-hallucination-audit'
          ],
          description: 'ID of the legal skill to load.'
        }
      },
      required: ['skill_id']
    }
  },
  {
    name: 'check_legal_risk_flags',
    description:
      'Run DocketKit’s deterministic legal risk & deadline screener over matter text or contract excerpts (checks criminal custody/warrants, spoliation triggers, served summons/deadlines, severe contract traps, and privilege/PII exposure).',
    parameters: {
      type: 'object',
      properties: {
        free_text: {
          type: 'string',
          description: 'Description of matter facts, deadlines, or contract clause text to screen.'
        }
      },
      required: ['free_text']
    }
  },
  {
    name: 'run_legal_calculator',
    description:
      'Execute one of 11 deterministic, auditable legal calculators so federal FRCP deadlines, state-court deadlines (CA CCP court days, TX TRCP 99(b) Monday-after-20-days, NY CPLR, FL, IL), diversity jurisdiction, contract risk, comparative fault damages, SOL, hearsay, fair use, ABC worker classification, and settlement EV math are exact.',
    parameters: {
      type: 'object',
      properties: {
        calculator: {
          type: 'string',
          enum: [
            'frcp_deadline_calculator',
            'state_court_deadline_calculator',
            'contract_risk_scorer',
            'diversity_jurisdiction_check',
            'damages_and_interest_calculator',
            'sol_tracker_calculator',
            'discovery_proportionality_scorer',
            'hearsay_triage_tree',
            'fair_use_four_factor_matrix',
            'worker_classification_check',
            'settlement_net_recovery_calculator'
          ]
        },
        params: {
          type: 'object',
          description:
            'Parameters for the chosen calculator: frcp_deadline_calculator: {trigger_date (YYYY-MM-DD), rule_preset ("answer_21"|"waiver_us_60"|"removal_30"|"discovery_30"|"rule59_28"|"appeal_30"|"tro_14"), days, service_method ("personal_or_ecf"|"mail")}; state_court_deadline_calculator: {state_code ("CA"|"TX"|"NY"|"FL"|"IL"|...), trigger_date (YYYY-MM-DD), action_type ("answer"|"unlawful_detainer"|"motion_notice"|"motion_opposition"|"motion_reply"), service_method ("personal"|"mail"|"electronic"), days?, day_type? ("calendar"|"court"), direction? ("forward"|"backward")}; contract_risk_scorer: {uncapped_liability, no_consequential_waiver, uncapped_broad_indemnity, broad_ip_assignment, unilateral_modification, auto_renewal_trap, unfavorable_arbitration_venue, overbroad_non_compete, weak_data_security_breach_terms, personal_guarantee_or_cognovit, liability_cap_months_of_fees}; diversity_jurisdiction_check: {plaintiff_states: string[], defendant_states: string[], amount_in_controversy: number, is_removal?: boolean, forum_state?: string, includes_llc_or_partnership?: boolean}; damages_and_interest_calculator: {principal_damages, mitigation_offset?, annual_interest_rate_pct?, days_elapsed?, compound_interest?, statutory_multiplier?, plaintiff_fault_pct?, state_code?, comparative_fault_rule? ("pure_comparative"|"modified_50"|"modified_51"|"contributory")}; sol_tracker_calculator: {accrual_date (YYYY-MM-DD), limitation_years, limitation_months?, tolling_days?, state_code?}; discovery_proportionality_scorer: {estimated_doc_count, amount_in_controversy, review_cost_per_doc?, issue_centrality?}; hearsay_triage_tree: {out_of_court_statement, offered_for_truth, opposing_party_statement?, business_record_803_6?, present_sense_or_excited_803_1_2?, state_of_mind_803_3?, declarant_unavailable_804?, former_testimony_or_against_interest_804?, criminal_testimonial_statement?}; fair_use_four_factor_matrix: {highly_transformative, commercial_use, factual_or_published_work, small_portion_no_heart_of_work, substitutes_in_primary_or_licensing_market}; worker_classification_check: {state_code?, company_controls_schedule_and_methods, work_is_core_to_company_business, worker_has_independent_business_and_clients, company_provides_tools_and_expenses?, indefinite_or_exclusive_relationship?}; settlement_net_recovery_calculator: {win_probability_pct, expected_verdict, settlement_offer, contingency_fee_pct?, estimated_hourly_fees?, litigation_costs?, liens_or_subrogation?}.'
        }
      },
      required: ['calculator', 'params']
    }
  },
  {
    name: 'extract_vault_matrix',
    description:
      'Run a deterministic Multi-Document Structured Extraction Matrix ("Legal Table") and Cross-Document Contradiction Audit across ALL uploaded exhibits in the active Project Discovery Vault (M&A contract diligence or litigation discovery audit) with exact Bates citations.',
    parameters: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          enum: ['ma_diligence', 'litigation_discovery'],
          description: 'Extraction table preset ("ma_diligence" or "litigation_discovery").'
        }
      }
    }
  },
  {
    name: 'get_project_context',
    description:
      'Read the active Legal Project / Matter metadata (jurisdiction, state code, client role, parties, upcoming deadlines, Discovery Vault document inventory, existing drafts, and recent verified facts). Respects General Q&A ethical wall mode.',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'search_project_documents',
    description:
      'Search across ALL uploaded discovery exhibits, contracts, pleadings, and emails in the active Project’s IndexedDB Discovery Vault using BM25 + Bates matching. Returns exact Bates numbers, page numbers, excerpts, and [[doc:docId:pN]] citation tokens.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search phrase, clause name, person/party name, date, dollar amount, or Bates number.'
        },
        doc_type: {
          type: 'string',
          enum: ['all', 'contract', 'pleading', 'correspondence', 'evidence_exhibit', 'deposition', 'statute_case', 'other']
        },
        limit: { type: 'integer', description: 'Maximum page hits (1–12, default 6).' }
      },
      required: ['query']
    }
  },
  {
    name: 'read_project_document',
    description:
      'Read specific Bates-numbered page range(s) of a Discovery Vault document in full so you can quote verbatim and cite exact pages ([[doc:docId:pN]]).',
    parameters: {
      type: 'object',
      properties: {
        doc_id: { type: 'string', description: 'Vault document ID from get_project_context or search_project_documents.' },
        start_page: { type: 'integer', description: 'First page number (1-indexed, default 1).' },
        end_page: { type: 'integer', description: 'Last page number (inclusive, max 8 pages per call).' }
      },
      required: ['doc_id']
    }
  },
  {
    name: 'update_matter_workbench',
    description:
      'Update the live Matter Workbench sidebar (IRAC workflow phase, Risk & Urgency Tier 1–5, headline, jurisdiction, issues matrix, IRAC notes, and recommended next steps). Call as your final tool call on substantive legal analyses.',
    parameters: {
      type: 'object',
      properties: {
        workflowPhase: { type: 'string', enum: ['intake', 'research', 'analyze', 'draft', 'verify'] },
        matterHeadline: { type: 'string' },
        jurisdictionDetected: { type: 'string' },
        riskTier: { type: 'integer', enum: [1, 2, 3, 4, 5] },
        riskSummary: { type: 'string' },
        issuesMatrix: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              issue: { type: 'string' },
              strength: { type: 'string', enum: ['critical_risk', 'strong', 'contested', 'weak_or_gap'] },
              playbookId: { type: 'string' },
              ruleRef: { type: 'string' },
              note: { type: 'string' }
            },
            required: ['issue', 'strength']
          }
        },
        actionItemsAndNextSteps: { type: 'array', items: { type: 'string' } },
        iracNotes: {
          type: 'object',
          properties: {
            issue: { type: 'string' },
            rule: { type: 'string' },
            application: { type: 'string' },
            conclusion: { type: 'string' }
          }
        }
      }
    }
  },
  {
    name: 'propose_project_update',
    description:
      'Propose adding a durable verified record (party, court/contract deadline, Bates-cited evidence chronology fact, privilege log entry, or strategy note) to the active Legal Project. Displays an inline Save/Dismiss approval card — never silently mutates verified matter data.',
    parameters: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['party', 'deadline', 'evidence_fact', 'privilege_entry', 'project_note']
        },
        summary: { type: 'string', description: 'Clear concise description of the record to add.' },
        structuredData: {
          type: 'object',
          description:
            'Target-specific fields: party={name, role, counsel?}; deadline={label, date (YYYY-MM-DD), type, ruleBasis?}; evidence_fact={date, event, sourceDocId?, batesOrPage?, quote?, favorability ("favorable"|"adverse"|"neutral"|"disputed"), issueTags?: string[]}; privilege_entry={batesRange, date, author, recipients, documentDescription, privilegeClaim, basis}; project_note={category, note, pinned?}.'
        },
        reason: { type: 'string', description: 'Why saving this helps the legal matter.' }
      },
      required: ['target', 'summary', 'reason']
    }
  },
  {
    name: 'save_work_product_draft',
    description:
      'Save or update a structured Legal Work Product Draft (Brief/Motion, Research Memo, Contract Draft, Contract Redline Report, Discovery Requests, Demand Letter, Litigation Hold, Chronology, or Privilege Log) inside the active Project’s Work Product Studio for side-by-side preview, revision history, and Markdown/Word/PDF export.',
    parameters: {
      type: 'object',
      properties: {
        artifact_id: {
          type: 'string',
          description: 'Optional existing artifact ID to create a new revision of an existing draft.'
        },
        kind: {
          type: 'string',
          enum: [
            'brief_motion',
            'research_memo',
            'contract_draft',
            'contract_redline_report',
            'discovery_requests',
            'demand_letter',
            'litigation_hold',
            'chronology',
            'privilege_log',
            'other'
          ]
        },
        title: { type: 'string', description: 'Clear document title (e.g., "Acme MSA Clause Redline Report").' },
        content_markdown: {
          type: 'string',
          description: 'Full well-structured Markdown content of the legal draft (including [COUNSEL REVIEW] placeholders where jurisdiction or record verification is needed).'
        },
        template_id: { type: 'string', description: 'Optional Tier 3 template ID used as the foundation.' },
        revision_note: { type: 'string', description: 'Brief note describing this draft or revision.' }
      },
      required: ['kind', 'title', 'content_markdown']
    }
  },
  {
    name: 'assemble_state_contract_template',
    description:
      'Deterministically assemble ANY of DocketKit’s 46 Personal & Business clean-room contract templates tailored to ANY of the 51 U.S. jurisdictions (50 States + D.C.). Returns the full state-tailored contract Markdown with state statutory addendum, a complete checklist of every required template field (filled vs. missing), state compliance alerts (non-compete bans, jury waiver bans, deposit caps, community property, § 1542, witness/notary rules), and deterministic lint score. Optionally saves directly to Work Product Studio.',
    parameters: {
      type: 'object',
      properties: {
        template_id: {
          type: 'string',
          description:
            'Template ID from search_templates_and_clauses (e.g., "tpl-residential-lease", "tpl-prenuptial-agreement", "tpl-vehicle-bill-of-sale", "tpl-llc-operating-agreement", "tpl-mutual-nda", "tpl-independent-contractor", "tpl-last-will-testament").'
        },
        state_code: {
          type: 'string',
          description: '2-letter U.S. state or DC code (e.g., "CA", "TX", "NY", "FL", "DE", "DC").'
        },
        field_values: {
          type: 'object',
          description:
            'Optional key-value map of template variable keys to user-supplied strings (e.g., {"landlord_name": "Jane Doe", "monthly_rent": "$2,400"}).'
        },
        save_to_project: {
          type: 'boolean',
          description: 'If true and an active project is attached, saves the assembled state-tailored contract into Work Product Studio.'
        }
      },
      required: ['template_id', 'state_code']
    }
  },
  {
    name: 'search_all_legal_sources',
    description:
      'Unified 1-call Legal Research Omnisearch across ALL 5 DocketKit KB tiers (44 Playbooks, 51 States + D.C., 64 Federal Rules/Statutes, 46 Personal & Business Templates + 12 Clause Playbooks, 54 Glossary entries, 11 Skills) AND the active Project Discovery Vault simultaneously. Supports exact phrases ("..."), exclusions (-term), and state filters (state_code).',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Legal research query (e.g., "summary judgment FRCP 56(d)", "non-compete salary threshold", "double hearsay 805").'
        },
        state_code: {
          type: 'string',
          description: 'Optional 2-letter U.S. state code (e.g., "CA", "TX", "NY") to prioritize that state’s statutory profile.'
        },
        limit_per_source: {
          type: 'number',
          description: 'Max results per source tier (default 3, max 6).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'read_work_product_draft',
    description:
      'Read the full current Markdown content and version number of an existing Work Product Studio draft by artifact_id before revising or redlining it.',
    parameters: {
      type: 'object',
      properties: {
        artifact_id: {
          type: 'string',
          description: 'Exact artifactId from get_project_context (e.g., "art_...").'
        }
      },
      required: ['artifact_id']
    }
  },
  {
    name: 'manage_task_plan',
    description:
      'Create and track a structured multi-step execution plan for complex legal tasks (or propose a plan for user approval in Plan mode). Update each step as you complete it until all steps are done.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['create_plan', 'update_step', 'complete_plan'],
          description: 'Plan action: create_plan to initialize steps, update_step to mark progress, complete_plan when finished.'
        },
        title: {
          type: 'string',
          description: 'Short plan title (required for create_plan).'
        },
        goal: {
          type: 'string',
          description: 'One-sentence objective of the plan.'
        },
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Short step ID (e.g. "s1", "s2").' },
              title: { type: 'string', description: 'Concise imperative step title (3-8 words).' },
              detail: { type: 'string', description: 'Optional brief note on tool/deliverable.' }
            },
            required: ['title']
          },
          description: 'Ordered list of 2-8 distinct steps (for create_plan).'
        },
        step_id: {
          type: 'string',
          description: 'Step ID to update (for update_step, e.g. "s1").'
        },
        status: {
          type: 'string',
          enum: ['pending', 'in_progress', 'done', 'skipped', 'blocked'],
          description: 'New step status (for update_step).'
        },
        output_note: {
          type: 'string',
          description: 'Optional 1-line summary of what this step produced.'
        }
      },
      required: ['action']
    }
  }
];
