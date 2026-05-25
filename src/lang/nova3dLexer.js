/**
 * Nova3D Lexer — Tokenizes Nova3D source code.
 *
 * Token types:
 *   KEYWORD, IDENTIFIER, NUMBER, STRING, VECTOR, COMMENT, NEWLINE, EOF, UNKNOWN
 */

const KEYWORDS = new Set([
  'scene', 'cube', 'sphere', 'plane', 'camera', 'light', 'render',
  'position', 'rotate', 'scale', 'animate', 'gravity', 'material', 'color',
  'size', 'radius', 'type', 'intensity', 'orbit', 'speed',
  'point', 'directional', 'ambient',
  'low', 'medium', 'hd',
  'enabled', 'disabled',
  'shadow', 'texture', 'metallic',
]);

/**
 * @typedef {{ type: string, value: string, line: number, column: number }} Token
 * @typedef {{ message: string, line: number, column: number, severity: 'error'|'warning' }} Diagnostic
 */

/**
 * Tokenize a single line of Nova3D source.
 * @param {string} lineText
 * @param {number} lineNumber 1-based
 * @returns {{ tokens: Token[], diagnostics: Diagnostic[] }}
 */
export function tokenizeLine(lineText, lineNumber) {
  const tokens = [];
  const diagnostics = [];
  let i = 0;

  while (i < lineText.length) {
    // Skip whitespace
    if (lineText[i] === ' ' || lineText[i] === '\t' || lineText[i] === '\r') {
      i++;
      continue;
    }

    // Comment — rest of line
    if (lineText[i] === '#') {
      tokens.push({ type: 'COMMENT', value: lineText.slice(i), line: lineNumber, column: i + 1 });
      break;
    }

    // String literal "..."
    if (lineText[i] === '"') {
      const start = i;
      i++; // skip opening quote
      while (i < lineText.length && lineText[i] !== '"') {
        i++;
      }
      if (i >= lineText.length) {
        diagnostics.push({
          message: 'String sin cerrar — falta comilla de cierre "',
          line: lineNumber,
          column: start + 1,
          severity: 'error',
        });
        tokens.push({ type: 'STRING', value: lineText.slice(start), line: lineNumber, column: start + 1 });
      } else {
        i++; // skip closing quote
        tokens.push({ type: 'STRING', value: lineText.slice(start, i), line: lineNumber, column: start + 1 });
      }
      continue;
    }

    // Vector (x,y,z)
    if (lineText[i] === '(') {
      const start = i;
      i++; // skip (
      while (i < lineText.length && lineText[i] !== ')') {
        i++;
      }
      if (i >= lineText.length) {
        diagnostics.push({
          message: 'Vector sin cerrar — falta paréntesis de cierre )',
          line: lineNumber,
          column: start + 1,
          severity: 'error',
        });
        tokens.push({ type: 'VECTOR', value: lineText.slice(start), line: lineNumber, column: start + 1 });
      } else {
        i++; // skip )
        const raw = lineText.slice(start, i);
        // Validate vector format
        const inner = raw.slice(1, -1);
        const parts = inner.split(',');
        if (parts.length !== 3 || parts.some(p => isNaN(Number(p.trim())) || p.trim() === '')) {
          diagnostics.push({
            message: `Vector inválido ${raw} — se esperaba formato (x,y,z) con 3 números`,
            line: lineNumber,
            column: start + 1,
            severity: 'error',
          });
        }
        tokens.push({ type: 'VECTOR', value: raw, line: lineNumber, column: start + 1 });
      }
      continue;
    }

    // Number (int or float, possibly negative)
    if (/[0-9]/.test(lineText[i]) || (lineText[i] === '-' && i + 1 < lineText.length && /[0-9]/.test(lineText[i + 1]))) {
      const start = i;
      if (lineText[i] === '-') i++;
      while (i < lineText.length && /[0-9]/.test(lineText[i])) i++;
      if (i < lineText.length && lineText[i] === '.') {
        i++;
        while (i < lineText.length && /[0-9]/.test(lineText[i])) i++;
      }
      tokens.push({ type: 'NUMBER', value: lineText.slice(start, i), line: lineNumber, column: start + 1 });
      continue;
    }

    // Identifier or keyword
    if (/[a-zA-Z_]/.test(lineText[i])) {
      const start = i;
      while (i < lineText.length && /[a-zA-Z0-9_]/.test(lineText[i])) i++;
      const word = lineText.slice(start, i);
      const type = KEYWORDS.has(word) ? 'KEYWORD' : 'IDENTIFIER';
      tokens.push({ type, value: word, line: lineNumber, column: start + 1 });
      continue;
    }

    // Unknown character
    diagnostics.push({
      message: `Carácter inesperado '${lineText[i]}'`,
      line: lineNumber,
      column: i + 1,
      severity: 'error',
    });
    i++;
  }

  return { tokens, diagnostics };
}

/**
 * Tokenize entire Nova3D source code.
 * @param {string} source
 * @returns {{ tokens: Token[][], diagnostics: Diagnostic[] }}
 */
export function tokenize(source) {
  const lines = source.split('\n');
  const allTokens = [];
  const allDiagnostics = [];

  for (let i = 0; i < lines.length; i++) {
    const { tokens, diagnostics } = tokenizeLine(lines[i], i + 1);
    allTokens.push(tokens);
    allDiagnostics.push(...diagnostics);
  }

  return { tokens: allTokens, diagnostics: allDiagnostics };
}
