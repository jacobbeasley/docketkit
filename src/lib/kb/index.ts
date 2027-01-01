import type { LegalCategory, LegalPlaybook } from '../types/legal';
import { CIVIL_LITIGATION_PLAYBOOKS } from './articles/civilLitigation';
import { CONTRACTS_COMMERCIAL_PLAYBOOKS } from './articles/contractsCommercial';
import { CORPORATE_IP_PLAYBOOKS } from './articles/corporateIp';
import { CRIMINAL_CONSTITUTIONAL_PLAYBOOKS } from './articles/criminalConstitutional';
import { EMPLOYMENT_LABOR_PLAYBOOKS } from './articles/employmentLabor';
import { EVIDENCE_PROCEDURE_PLAYBOOKS } from './articles/evidenceProcedure';
import { REAL_ESTATE_CONSUMER_PLAYBOOKS } from './articles/realEstateConsumer';
import { TORTS_LIABILITY_PLAYBOOKS } from './articles/tortsLiability';

export const LEGAL_CATEGORY_LABELS: Record<LegalCategory, string> = {
  civil_litigation: 'Civil Litigation & Procedure',
  contracts_commercial: 'Contracts & Commercial',
  evidence_procedure: 'Evidence & Privilege',
  employment_labor: 'Employment & Labor',
  corporate_ip: 'Corporate, IP & Privacy',
  real_estate_consumer: 'Real Estate & Consumer',
  torts_liability: 'Torts & Settlement',
  criminal_constitutional: 'Criminal & Constitutional Rights'
};

export const LEGAL_PLAYBOOKS: LegalPlaybook[] = [
  ...CIVIL_LITIGATION_PLAYBOOKS,
  ...CONTRACTS_COMMERCIAL_PLAYBOOKS,
  ...EVIDENCE_PROCEDURE_PLAYBOOKS,
  ...EMPLOYMENT_LABOR_PLAYBOOKS,
  ...CORPORATE_IP_PLAYBOOKS,
  ...REAL_ESTATE_CONSUMER_PLAYBOOKS,
  ...TORTS_LIABILITY_PLAYBOOKS,
  ...CRIMINAL_CONSTITUTIONAL_PLAYBOOKS
];

const PLAYBOOK_MAP = new Map<string, LegalPlaybook>(LEGAL_PLAYBOOKS.map((p) => [p.id, p]));

export function getPlaybookById(id: string): LegalPlaybook | undefined {
  return PLAYBOOK_MAP.get(id);
}

export function getPlaybooksByCategory(category: LegalCategory): LegalPlaybook[] {
  return LEGAL_PLAYBOOKS.filter((p) => p.category === category);
}
