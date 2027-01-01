import type { LegalCategory, LegalPlaybook } from '../types/legal';
import { LEGAL_PLAYBOOKS } from './index';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had',
  'do', 'does', 'did', 'my', 'me', 'i', 'it', 'its', 'this', 'that', 'can', 'could',
  'would', 'should', 'how', 'what', 'when', 'where', 'about', 'under', 'into', 'some'
]);

const LEGAL_SYNONYMS: Record<string, string[]> = {
  'motion to dismiss': ['frcp', '12', 'twombly', 'iqbal', 'pleadings', 'dismissal'],
  'sued': ['summons', 'complaint', 'answer', 'pleadings', 'default', 'jurisdiction'],
  'summons': ['answer', '21', 'pleadings', 'default', 'removal', 'service'],
  'diversity': ['1332', '75000', 'jurisdiction', 'removal', 'citizenship', 'llc'],
  'remove to federal': ['removal', '1441', '1446', 'diversity', 'jurisdiction'],
  'delete emails': ['spoliation', 'ediscovery', 'preservation', 'litigation', 'hold', '37'],
  'litigation hold': ['spoliation', 'preservation', 'ediscovery', '37'],
  'summary judgment': ['frcp', '56', 'msj', 'genuine', 'dispute', 'celotex'],
  'restraining order': ['tro', 'preliminary', 'injunction', '65', 'irreparable'],
  'breach of contract': ['contract', 'formation', 'material', 'breach', 'cure', 'damages'],
  'redline': ['indemnification', 'liability', 'cap', 'consequential', 'contract', 'saas'],
  'unlimited liability': ['indemnification', 'liability', 'cap', 'consequential', 'trap'],
  'nda': ['confidentiality', 'non-disclosure', 'trade', 'secrets', 'dtsa', 'residuals'],
  'saas': ['software', 'licensing', 'subscription', 'auto-renewal', 'data', 'ai'],
  'purchase order': ['ucc', '2-207', 'battle', 'forms', 'goods', 'warranty'],
  'arbitration': ['faa', 'jams', 'aaa', 'forum', 'selection', 'class', 'waiver'],
  'choice of law': ['forum', 'selection', 'governing', 'law', '925', 'arbitration'],
  'forum selection': ['choice', 'governing', 'law', '925', 'atlantic', 'marine'],
  'hearsay': ['fre', '801', '802', '803', '804', 'business', 'records', 'opposing'],
  'business records': ['hearsay', '803', '902', 'authentication', 'custodian'],
  'settlement offer': ['408', 'settlement', 'demand', 'batna', 'release', 'rule', '68'],
  'expert witness': ['daubert', '702', 'frye', 'reliability', 'report'],
  'privileged': ['privilege', 'attorney-client', 'work', 'product', '502', 'clawback', 'log'],
  'fired': ['wrongful', 'termination', 'at-will', 'retaliation', 'severance', 'discrimination'],
  'harassment': ['discrimination', 'title', 'vii', 'eeoc', 'hostile', 'work'],
  '1099': ['misclassification', 'independent', 'contractor', 'abc', 'flsa', 'employee'],
  'overtime': ['flsa', 'exempt', 'wage', 'misclassification', 'labor'],
  'non compete': ['non-compete', 'restrictive', 'covenant', 'trade', 'secrets', 'dtsa'],
  'non-compete': ['non-compete', 'restrictive', 'covenant', 'trade', 'secrets', 'dtsa'],
  'layoff': ['severance', 'owbpa', 'adea', 'release', '45', '21'],
  'severance': ['owbpa', 'adea', 'release', 'separation', 'nlrb', '21', '7'],
  'owbpa': ['severance', 'adea', '21', '45', '7', 'revocation', 'release'],
  'adea': ['severance', 'owbpa', 'age', 'discrimination', '21', '7'],
  'bankruptcy': ['automatic', 'stay', '362', 'chapter', 'creditor', 'proof', 'claim'],
  'automatic stay': ['bankruptcy', '362', 'foreclosure', 'collection', 'sanctions'],
  'appeal': ['frap', '30', 'jurisdictional', 'jmol', '50', 'de', 'novo', 'stay'],
  'notice of appeal': ['frap', '4', '30', 'jurisdictional', 'appellate'],
  'insurance': ['duty', 'defend', 'reservation', 'rights', 'tender', 'cumis', 'policy'],
  'duty to defend': ['insurance', 'coverage', 'reservation', 'rights', 'tender'],
  'due diligence': ['m&a', 'acquisition', 'change', 'control', 'assignment', 'piia', 'cap'],
  'change of control': ['assignment', 'due', 'diligence', 'merger', 'm&a'],
  'rule 45': ['subpoena', 'third-party', 'nonparty', '14', 'objection', 'quash', '100'],
  'third party subpoena': ['frcp', '45', 'nonparty', '14', 'quash', 'burden'],
  'double hearsay': ['805', 'hearsay', 'within', 'business', 'records', '803'],
  'llc': ['entity', 'formation', 'fiduciary', 'corp', 'veil', 'piercing'],
  'work for hire': ['ip', 'assignment', 'copyright', 'contractor', 'reid', '204'],
  'work made for hire': ['ip', 'assignment', 'copyright', 'contractor', '204', '101'],
  'freelancer': ['contractor', 'ip', 'assignment', 'work', 'hire', '204', '1099'],
  'fair use': ['copyright', '107', 'warhol', 'transformative', 'dmca'],
  'dmca': ['copyright', 'takedown', '512', 'fair', 'use'],
  'trademark': ['lanham', 'confusion', 'brand', 'logo', 'cease', 'desist'],
  'data breach': ['privacy', 'ccpa', 'cpra', 'notification', 'ransomware', 'security'],
  'recording call': ['recording', 'consent', 'wiretap', 'privacy', 'all-party'],
  'landlord': ['lease', 'habitability', 'security', 'deposit', 'eviction', 'tenant'],
  'eviction': ['unlawful', 'detainer', 'security', 'deposit', 'lease', 'notice'],
  'security deposit': ['deposit', 'landlord', 'tenant', 'eviction', 'small', 'claims'],
  'debt collector': ['fdcpa', 'validation', 'zombie', 'debt', 'collection'],
  'scam': ['udap', 'consumer', 'deceptive', 'fraud', 'warranty', 'ftc'],
  'slip and fall': ['negligence', 'personal', 'injury', 'comparative', 'fault', 'tort'],
  'car accident': ['negligence', 'comparative', 'fault', 'contributory', 'damages'],
  'libel': ['defamation', 'slander', 'anti-slapp', 'actual', 'malice', '230'],
  'slander': ['defamation', 'libel', 'anti-slapp', 'opinion'],
  'fraud': ['misrepresentation', '9(b)', 'inducement', 'scienter', 'economic', 'loss'],
  'police search': ['fourth', 'amendment', 'warrant', 'probable', 'cause', 'riley'],
  'arrested': ['miranda', 'fifth', 'sixth', 'amendment', 'counsel', 'silence'],
  'subpoena': ['frcp', '45', 'grand', 'jury', 'quash', 'investigation', 'preservation'],
  'free speech': ['first', 'amendment', 'due', 'process', 'state', 'action', 'scrutiny']
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandQueryTokens(rawQuery: string): string[] {
  const lowered = rawQuery.toLowerCase();
  const base = tokenize(lowered);
  const expanded = new Set<string>(base);

  for (const [phrase, syns] of Object.entries(LEGAL_SYNONYMS)) {
    if (lowered.includes(phrase)) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

interface IndexedPlaybook {
  playbook: LegalPlaybook;
  titleTokens: Set<string>;
  aliasTokens: Set<string>;
  allTokenFreq: Map<string, number>;
  docLen: number;
}

const INDEXED_PLAYBOOKS: IndexedPlaybook[] = LEGAL_PLAYBOOKS.map((playbook) => {
  const titleTokens = new Set(tokenize(playbook.title));
  const aliasTokens = new Set(tokenize(playbook.aliases.join(' ')));
  const fullText = [
    playbook.title,
    playbook.title,
    ...playbook.aliases,
    playbook.summary,
    ...playbook.elementsOrTest,
    ...playbook.keyAuthorities,
    ...playbook.criticalDeadlinesAndTraps,
    ...playbook.practiceNotes
  ].join(' ');
  const tokens = tokenize(fullText);
  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  return {
    playbook,
    titleTokens,
    aliasTokens,
    allTokenFreq: freq,
    docLen: tokens.length || 1
  };
});

const AVG_DOC_LEN =
  INDEXED_PLAYBOOKS.reduce((sum, d) => sum + d.docLen, 0) / Math.max(INDEXED_PLAYBOOKS.length, 1);

const DOC_FREQ = new Map<string, number>();
for (const doc of INDEXED_PLAYBOOKS) {
  for (const tok of doc.allTokenFreq.keys()) {
    DOC_FREQ.set(tok, (DOC_FREQ.get(tok) ?? 0) + 1);
  }
}

export interface LegalKBSearchMatch {
  playbook: LegalPlaybook;
  score: number;
}

export function searchLegalKB(
  query: string,
  options?: {
    category?: LegalCategory;
    keywords?: string[];
    limit?: number;
  }
): LegalKBSearchMatch[] {
  const limit = options?.limit ?? 6;
  const combinedQuery = [query, ...(options?.keywords ?? [])].join(' ').trim();
  const lowered = combinedQuery.toLowerCase();

  let candidates = INDEXED_PLAYBOOKS;
  if (options?.category) {
    candidates = candidates.filter((d) => d.playbook.category === options.category);
  }
  if (!combinedQuery) {
    return candidates.slice(0, limit).map((d) => ({ playbook: d.playbook, score: 1 }));
  }

  const queryTokens = expandQueryTokens(combinedQuery);
  const N = INDEXED_PLAYBOOKS.length;
  const k1 = 1.5;
  const b = 0.75;

  const results: LegalKBSearchMatch[] = [];
  for (const doc of candidates) {
    let score = 0;

    const titleLow = doc.playbook.title.toLowerCase();
    if (lowered && titleLow.includes(lowered)) score += 16;
    for (const alias of doc.playbook.aliases) {
      const al = alias.toLowerCase();
      if (lowered.includes(al) || al.includes(lowered)) score += 14;
    }

    for (const tok of queryTokens) {
      const tf = doc.allTokenFreq.get(tok) ?? 0;
      if (tf > 0) {
        const df = DOC_FREQ.get(tok) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.docLen) / AVG_DOC_LEN)));
      }
      if (doc.titleTokens.has(tok)) score += 4.5;
      if (doc.aliasTokens.has(tok)) score += 4.0;
      if (tok.length >= 3) {
        for (const t of doc.titleTokens) {
          if (t.startsWith(tok) && t !== tok) {
            score += 2.0;
            break;
          }
        }
      }
    }

    if (score > 0.25) {
      results.push({ playbook: doc.playbook, score: Number(score.toFixed(2)) });
    }
  }

  results.sort((a, b) => b.score - a.score || a.playbook.defaultMaxTier - b.playbook.defaultMaxTier);
  return results.slice(0, limit);
}
