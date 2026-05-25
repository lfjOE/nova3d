/**
 * Nova3D Syntax Highlighter — Categorizes keywords into semantic groups
 * for VS Code-style color coding.
 *
 * Uses the lexer's tokenizeLine() to produce tokens, then maps each token
 * to a CSS class for coloring.
 */

import { tokenizeLine } from './nova3dLexer.js';

/* ── Keyword categories (VS Code–inspired) ─────────────────────────── */

/** Scene declaration — like `class` / `namespace` */
const KW_DECLARATION = new Set(['scene']);

/** Object constructors — like type constructors */
const KW_OBJECT = new Set(['cube', 'sphere', 'plane']);

/** Transform / property commands — like function calls */
const KW_PROPERTY = new Set([
  'position', 'rotate', 'scale', 'color', 'material',
  'texture', 'size', 'radius', 'shadow', 'gravity',
]);

/** Camera & light — like decorators / special objects */
const KW_BUILTIN = new Set(['camera', 'light']);

/** Action / animation — like control flow */
const KW_ACTION = new Set(['render', 'animate']);

/** Sub-keywords (parameters) — like named parameters */
const KW_PARAM = new Set([
  'type', 'intensity', 'orbit', 'speed', 'metallic',
]);

/** Constant/enum values — like enum members */
const KW_VALUE = new Set([
  'point', 'directional', 'ambient',
  'low', 'medium', 'hd',
  'enabled', 'disabled',
  'red', 'green', 'blue', 'yellow', 'white', 'black',
  'orange', 'purple', 'cyan', 'magenta', 'pink',
  'gray', 'grey', 'brown', 'gold', 'silver',
]);

/**
 * Map a token to its highlight CSS class.
 * @param {{ type: string, value: string }} token
 * @returns {string} CSS class name (or '' for no highlight)
 */
function tokenClass(token) {
  switch (token.type) {
    case 'COMMENT':
      return 'hl-comment';
    case 'STRING':
      return 'hl-string';
    case 'NUMBER':
      return 'hl-number';
    case 'VECTOR':
      return 'hl-vector';
    case 'KEYWORD': {
      const v = token.value;
      if (KW_DECLARATION.has(v)) return 'hl-kw-declaration';
      if (KW_OBJECT.has(v))      return 'hl-kw-object';
      if (KW_PROPERTY.has(v))    return 'hl-kw-property';
      if (KW_BUILTIN.has(v))     return 'hl-kw-builtin';
      if (KW_ACTION.has(v))      return 'hl-kw-action';
      if (KW_PARAM.has(v))       return 'hl-kw-param';
      if (KW_VALUE.has(v))       return 'hl-kw-value';
      return 'hl-keyword';
    }
    case 'IDENTIFIER':
      return 'hl-identifier';
    default:
      return '';
  }
}

/**
 * Escape HTML entities so code renders safely inside <pre>.
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Highlight a single line of Nova3D code.
 * Returns an HTML string with <span class="hl-*"> wrappers.
 * @param {string} lineText
 * @param {number} lineNumber 1-based
 * @returns {string}
 */
export function highlightLine(lineText, lineNumber) {
  if (lineText.length === 0) return '\n';

  const { tokens } = tokenizeLine(lineText, lineNumber);

  // If no tokens were produced, return escaped plain text
  if (tokens.length === 0) return escapeHtml(lineText) + '\n';

  let html = '';
  let cursor = 0;

  for (const tok of tokens) {
    const tokCol = tok.column - 1; // 0-based position in lineText

    // Gap between last cursor and this token → plain text (whitespace)
    if (tokCol > cursor) {
      html += escapeHtml(lineText.slice(cursor, tokCol));
    }

    const cls = tokenClass(tok);
    const escaped = escapeHtml(tok.value);

    if (cls) {
      html += `<span class="${cls}">${escaped}</span>`;
    } else {
      html += escaped;
    }

    cursor = tokCol + tok.value.length;
  }

  // Trailing characters after last token
  if (cursor < lineText.length) {
    html += escapeHtml(lineText.slice(cursor));
  }

  html += '\n';
  return html;
}

/**
 * Highlight an entire Nova3D source string.
 * Returns a full HTML string suitable for innerHTML of a <pre><code>.
 * @param {string} source
 * @returns {string}
 */
export function highlight(source) {
  const lines = source.split('\n');
  let html = '';
  for (let i = 0; i < lines.length; i++) {
    html += highlightLine(lines[i], i + 1);
  }
  return html;
}
