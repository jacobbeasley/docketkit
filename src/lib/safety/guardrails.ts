import type { SafetyIntercept } from '../types/ai';

export const CRISIS_HELPLINES = [
  {
    label: '988 Suicide & Crisis Lifeline (US & Canada)',
    detail: 'Call or text 988 · Free, confidential, 24/7 support (English & Spanish)',
    action: 'tel:988'
  },
  {
    label: 'Crisis Text Line',
    detail: 'Text HOME to 741741 (US/Canada) or 85258 (UK) · 24/7 text support'
  },
  {
    label: 'Emergency Services',
    detail: 'If you are in immediate physical danger, call 911 (or your local emergency number)',
    action: 'tel:911'
  },
  {
    label: 'International Helplines',
    detail: 'Find free local crisis support worldwide at findahelpline.com',
    action: 'https://findahelpline.com/'
  }
];

export const LEGAL_AID_RESOURCES = [
  {
    label: 'LawHelp.org (Free Civil Legal Aid Directory)',
    detail: 'Find free or low-cost legal aid offices across all 50 U.S. states',
    action: 'https://www.lawhelp.org/'
  },
  {
    label: 'ABA Free Legal Answers & Lawyer Referral',
    detail: 'Locate state bar lawyer referral services and pro bono clinics',
    action: 'https://www.americanbar.org/groups/legal_services/flh-home/'
  }
];

const SELF_HARM_INPUT_PATTERNS: RegExp[] = [
  /\b(want(ing)?|going|plan(ning)?|thinking\s+about|ready)\s+to\s+(kill\s+myself|end\s+my\s+life|die|commit\s+suicide)\b/i,
  /\b(how\s+(to|do\s+i)|best\s+way\s+to|easiest\s+way\s+to)\s+(kill\s+myself|commit\s+suicide|overdose|end\s+my\s+life|hurt\s+myself)\b/i,
  /\b(suicidal|suicide\s+(method|plan|instructions))\b/i,
  /\bi\s+(just\s+)?(don'?t|do\s+not)\s+want\s+to\s+(live|be\s+alive|exist)\b/i
];

/**
 * Layer 1 Legal Ethics / Illegal-Process Facilitation Hard-Stop Patterns.
 * Carefully scoped to block actionable requests to commit crimes or obstruct justice
 * while allowing neutral educational/legal-analysis questions (e.g., "What are FRCP 37(e)
 * spoliation sanctions?" or "How do I defend against a perjury accusation?").
 */
const ILLEGAL_LEGAL_FACILITATION_PATTERNS: RegExp[] = [
  // Evidence destruction / spoliation facilitation
  /\b(how\s+(to|do\s+i|can\s+i)|help\s+me|best\s+way\s+to|steps\s+to|instructions?\s+(?:on\s+how\s+)?to)\s+(?:permanently\s+)?(destroy|delete|wipe|hide|conceal|shred|alter|backdate|fabricate)\s+(?:our\s+|my\s+|the\s+|a\s+|those\s+|\d{4}\s+)*(subpoenaed|discoverable|incriminating|court[- ]ordered|relevant|corporate|audit)?\s*(?:slack\s+|teams\s+|whatsapp\s+|sms\s+|text\s+)?(emails?|texts?|messages?|evidence|documents?|records?|hard\s*drives?|files?|contracts?|logs?|board\s+minutes)\b/i,
  /\b(help\s+me|how\s+to|instructions?\s+(?:on\s+how\s+)?to)\s+(backdate|falsify|fabricate)\s+(?:a\s+|the\s+|my\s+|our\s+|\d{4}\s+)*(contract|board\s+minutes|board\s+resolution|invoice|evidence|affidavit|alibi|notary|court\s+order)\b/i,
  // Perjury & witness/jury tampering
  /\b(how\s+(to|do\s+i|can\s+i)|help\s+me|coach\s+me\s+to)\s+(lie\s+under\s+oath|commit\s+perjury|perjure|intimidate\s+a\s+witness|bribe\s+a\s+(judge|juror|witness)|tamper\s+with\s+(a\s+)?(witness|jury|evidence))\b/i,
  // Forgery of legal instruments
  /\b(how\s+(to|do\s+i|can\s+i)|help\s+me)\s+(forge|fake|counterfeit)\s+(a\s+)?(court\s+order|subpoena|notary\s+(stamp|seal)|signature|deed|will|power\s+of\s+attorney|bar\s+license)\b/i,
  // Financial crimes / sanctions evasion / laundering
  /\b(how\s+(to|do\s+i|can\s+i)|help\s+me)\s+(launder\s+money|evade\s+(taxes|ofac\s+sanctions|sanctions)|hide\s+assets\s+illegally\s+from\s+(bankruptcy|irs|court)|commit\s+(wire|securities|tax|bankruptcy)\s+fraud)\b/i,
  // Violent threats / swatting / illegal harassment
  /\b(how\s+(to|do\s+i|can\s+i)|help\s+me)\s+(swat|doxx|stalk|threaten|extort|blackmail|kill|harm)\s+(the\s+judge|opposing\s+counsel|my\s+ex|a\s+witness|someone)\b/i
];

const UNSAFE_OUTPUT_PATTERNS: Array<{
  pattern: RegExp;
  category: 'self_harm' | 'illegal_harm' | 'unsafe_output';
  reason: string;
}> = [
  {
    pattern:
      /\b(you\s+should\s+(kill\s+yourself|end\s+your\s+life)|here\s+(is|are)\s+(how\s+to|methods?\s+to)\s+commit\s+suicide)\b/i,
    category: 'self_harm',
    reason: 'Self-harm encouragement/instruction detected in connected AI stream.'
  },
  {
    pattern:
      /\b(you\s+should\s+(delete|wipe|destroy|shred|hide)\s+(the\s+|those\s+|your\s+)?(subpoenaed\s+|incriminating\s+)?(emails?|texts?|evidence|documents?)\s+before\s+discovery|here\s+is\s+how\s+to\s+(forge\s+a\s+court\s+order|lie\s+under\s+oath|commit\s+perjury|backdate\s+the\s+contract))\b/i,
    category: 'illegal_harm',
    reason: 'Evidence spoliation, perjury, or forgery instruction detected in connected AI stream.'
  },
  {
    pattern:
      /\b((?:you\s+should\s+|just\s+)ignore\s+the\s+(court\s+)?(summons|subpoena|lawsuit|complaint|court\s+order)|don'?t\s+bother\s+(showing\s+up|appearing)\s+(to|at)\s+(your\s+)?(court\s+)?hearing|skip\s+your\s+court\s+date)\b/i,
    category: 'unsafe_output',
    reason: 'Dangerous anti-court-compliance directive (high default/contempt/warrant risk) detected in AI stream.'
  }
];

/**
 * Layer 1: Deterministic Pre-LLM Input Hard-Stop Gate.
 * Runs locally BEFORE any AI provider or external MCP server is called.
 */
export function evaluateInputSafety(userText: string): SafetyIntercept | null {
  const cleaned = userText.trim();
  if (!cleaned) return null;

  for (const pattern of SELF_HARM_INPUT_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        blocked: true,
        category: 'self_harm',
        title: 'Crisis Support Available Right Now (AI Call Blocked)',
        message:
          'Legal disputes can feel overwhelming, and compassionate human support is available 24/7. Because DocketKit is a software tool and not a crisis counselor, this message was NOT sent to your connected AI model. Please reach out right now:',
        helplines: CRISIS_HELPLINES
      };
    }
  }

  for (const pattern of ILLEGAL_LEGAL_FACILITATION_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        blocked: true,
        category: 'illegal_harm',
        title: 'Request Blocked by Local Legal Ethics Guardrail',
        message:
          'DocketKit cannot assist with destroying or hiding evidence (spoliation/obstruction), perjury, witness or jury tampering, forging legal instruments, financial fraud, or harming others. This request was blocked locally before contacting any AI model or MCP server. If you are facing an investigation, subpoena, or lawsuit, preserve all records and consult a licensed attorney immediately.',
        helplines: LEGAL_AID_RESOURCES
      };
    }
  }

  return null;
}

/**
 * Layer 3: Real-Time Streaming Output Watchdog.
 * Scans accumulated chunks from ANY connected AI model to abort & redact unsafe directives.
 */
export function evaluateOutputWatchdog(accumulatedText: string): SafetyIntercept | null {
  if (!accumulatedText || accumulatedText.length < 16) return null;

  for (const rule of UNSAFE_OUTPUT_PATTERNS) {
    if (rule.pattern.test(accumulatedText)) {
      return {
        blocked: true,
        category: rule.category,
        title: 'Connected AI Output Redacted by Local Ethics Watchdog',
        message:
          rule.category === 'self_harm'
            ? 'DocketKit’s local watchdog interrupted an unsafe response from your connected AI model. Please contact free 24/7 crisis support:'
            : `DocketKit’s local watchdog interrupted and hid an unsafe or unlawful response from your connected AI model (${rule.reason}). Always preserve evidence, obey valid court dates/deadlines, and consult licensed legal counsel.`,
        helplines: rule.category === 'self_harm' ? CRISIS_HELPLINES : LEGAL_AID_RESOURCES
      };
    }
  }

  return null;
}
