import { getPlaybookById } from '../kb';
import { getCachedFederalRuleById } from '../kb/federalRules';
import { getCachedGlossaryById } from '../kb/legalGlossary';
import { getSkillById } from '../kb/skills';
import { getCachedStateLawByCode } from '../kb/stateLaw';
import { getCachedClauseById, getCachedTemplateById } from '../kb/templatesAndClauses';
import type { WebCitationRef } from '../types/legal';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncateChipLabel(text: string, maxLen = 44): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace >= Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s|:,;-]+$/, '')}…`;
}

function renderInline(text: string, webRefs?: WebCitationRef[]): string {
  let out = escapeHtml(text);

  // Tier 1 Playbooks (or Skills): [[kb:id]]
  out = out.replace(/\[\[kb:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const pb = getPlaybookById(id);
    if (pb) {
      return `<button type="button" class="wiki-cite-chip" data-cite-kind="kb" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(pb.jurisdictionScope)}">⚖️ ${escapeHtml(pb.title)}</button>`;
    }
    const skill = getSkillById(id);
    if (skill) {
      return `<button type="button" class="wiki-cite-chip" data-cite-kind="skill" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(skill.standardRef)}">📋 ${escapeHtml(skill.title)}</button>`;
    }
    return `<button type="button" class="wiki-cite-chip" data-cite-kind="kb" data-cite-id="${escapeHtml(id)}">⚖️ ${escapeHtml(id)}</button>`;
  });

  // Tier 2 Federal Rules & Statutes: [[rule:id]]
  out = out.replace(/\[\[rule:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const rule = getCachedFederalRuleById(id);
    const label = rule ? `${rule.ruleNumber}: ${rule.title}` : id.toUpperCase();
    const hint = rule ? rule.officialUrl : 'Open Federal Rules & Statutes';
    return `<button type="button" class="wiki-cite-chip wiki-cite-rule" data-cite-kind="rule" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(hint)}">📜 ${escapeHtml(label)}</button>`;
  });

  // Tier 3 Templates & Commercial Clauses: [[tpl:id]] / [[clause:id]]
  out = out.replace(/\[\[tpl:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const tpl = getCachedTemplateById(id);
    const label = tpl ? tpl.title : id.replace(/^tpl-/, '').replace(/-/g, ' ');
    return `<button type="button" class="wiki-cite-chip wiki-cite-tpl" data-cite-kind="tpl" data-cite-id="${escapeHtml(id)}" title="Open Legal Template in Library">📄 ${escapeHtml(label)}</button>`;
  });

  out = out.replace(/\[\[clause:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const cl = getCachedClauseById(id);
    const label = cl ? cl.title : id.replace(/^clause-/, '').replace(/-/g, ' ');
    return `<button type="button" class="wiki-cite-chip wiki-cite-tpl" data-cite-kind="clause" data-cite-id="${escapeHtml(id)}" title="Open Clause Playbook in Library">📑 ${escapeHtml(label)}</button>`;
  });

  // Tier 4 Legal Glossary: [[gloss:id]]
  out = out.replace(/\[\[gloss:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const g = getCachedGlossaryById(id);
    const label = g ? g.term : id.replace(/^gloss-/, '').replace(/-/g, ' ');
    return `<button type="button" class="wiki-cite-chip" data-cite-kind="gloss" data-cite-id="${escapeHtml(id)}" title="Open Legal Glossary entry">📖 ${escapeHtml(label)}</button>`;
  });

  // Tier 5 State Law: [[state:ca]]
  out = out.replace(/\[\[state:([a-z]{2})\]\]/gi, (_, code: string) => {
    const upper = code.toUpperCase();
    const st = getCachedStateLawByCode(upper);
    const label = st ? `${st.stateName} (${upper})` : `State Law: ${upper}`;
    return `<button type="button" class="wiki-cite-chip wiki-cite-state" data-cite-kind="state" data-cite-id="${escapeHtml(upper)}" title="Open ${escapeHtml(label)} in 50-State Directory">🏛️ ${escapeHtml(label)}</button>`;
  });

  // Discovery Vault Document Page Citation: [[doc:doc_123:p4]] or [[doc:doc_123]]
  out = out.replace(/\[\[doc:([a-z0-9_-]+)(?::p(\d+))?\]\]/gi, (_, docId: string, page?: string) => {
    const pageNum = page ? Number(page) : 1;
    const suffix = page ? ` p.${page}` : '';
    return `<button type="button" class="wiki-cite-chip wiki-cite-doc" data-cite-kind="doc" data-cite-id="${escapeHtml(docId)}" data-cite-page="${pageNum}" title="Open exhibit in Project Discovery Vault">📂 Exhibit${escapeHtml(suffix)}</button>`;
  });

  // External MCP Web Source Citation: [[web:web-1]]
  out = out.replace(/\[\[web:([a-z0-9_-]+)\]\]/gi, (_, refId: string) => {
    const found = webRefs?.find((w) => w.id.toLowerCase() === refId.toLowerCase());
    if (found && /^https?:\/\//i.test(found.url)) {
      return `<a class="wiki-cite-chip wiki-cite-web" href="${escapeHtml(found.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(found.title)} — ${escapeHtml(found.url)}">🌐 ${escapeHtml(truncateChipLabel(found.title, 44))}</a>`;
    }
    return `<span class="wiki-cite-chip wiki-cite-web">🌐 ${escapeHtml(refId)}</span>`;
  });

  // Inline code, bold, italic
  out = out.replace(/`([^`]+)`/g, '<code class="md-code">$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  return out;
}

/**
 * Lightweight, XSS-safe Legal Markdown-to-HTML converter supporting tables,
 * blockquotes, code blocks, headings, lists, and clickable DocketKit citation chips.
 */
export function renderLegalMarkdown(markdown: string, webRefs?: WebCitationRef[]): string {
  if (!markdown) return '';
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let inUl = false;
  let inOl = false;
  let inCode = false;
  let codeLines: string[] = [];
  let tableRows: string[][] = [];

  const closeLists = () => {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const header = tableRows[0];
    const body = tableRows.slice(1);
    const ths = header.map((c) => `<th>${renderInline(c, webRefs)}</th>`).join('');
    const trs = body
      .map((row) => `<tr>${row.map((c) => `<td>${renderInline(c, webRefs)}</td>`).join('')}</tr>`)
      .join('');
    html.push(`<div class="md-table-wrap"><table class="md-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
    tableRows = [];
  };

  for (const rawLine of lines) {
    if (rawLine.trim().startsWith('```')) {
      closeLists();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        html.push(`<pre class="md-pre"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        inCode = false;
        codeLines = [];
      }
      continue;
    }
    if (inCode) {
      codeLines.push(rawLine);
      continue;
    }

    const line = rawLine.trim();

    // Markdown pipe table detection
    if (line.startsWith('|') && line.endsWith('|') && line.length > 2) {
      closeLists();
      const cells = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) {
        continue; // Separator row
      }
      tableRows.push(cells);
      continue;
    } else if (tableRows.length > 0) {
      flushTable();
    }

    if (!line) {
      closeLists();
      continue;
    }

    if (line.startsWith('> ')) {
      closeLists();
      html.push(`<blockquote class="md-quote">${renderInline(line.slice(2), webRefs)}</blockquote>`);
      continue;
    }

    if (/^---+$/.test(line)) {
      closeLists();
      html.push('<hr />');
      continue;
    }

    const h4 = line.match(/^####\s+(.+)$/);
    if (h4) {
      closeLists();
      html.push(`<h4 class="md-h4">${renderInline(h4[1], webRefs)}</h4>`);
      continue;
    }

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      closeLists();
      html.push(`<h4 class="md-h4">${renderInline(h3[1], webRefs)}</h4>`);
      continue;
    }

    const h2 = line.match(/^##?\s+(.+)$/);
    if (h2) {
      closeLists();
      html.push(`<h3 class="md-h3">${renderInline(h2[1], webRefs)}</h3>`);
      continue;
    }

    const ul = line.match(/^[-*•]\s+(.+)$/);
    if (ul) {
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul class="md-list">');
        inUl = true;
      }
      html.push(`<li>${renderInline(ul[1], webRefs)}</li>`);
      continue;
    }

    const ol = line.match(/^\d+[.)]\s+(.+)$/);
    if (ol) {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol class="md-list md-ol">');
        inOl = true;
      }
      html.push(`<li>${renderInline(ol[1], webRefs)}</li>`);
      continue;
    }

    closeLists();
    html.push(`<p class="md-p">${renderInline(line, webRefs)}</p>`);
  }

  closeLists();
  flushTable();
  if (inCode && codeLines.length > 0) {
    html.push(`<pre class="md-pre"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }
  return html.join('\n');
}
