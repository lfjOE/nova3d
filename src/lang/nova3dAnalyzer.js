/**
 * Nova3D Analyzer — Integrates Lexer + Parser + Semantic checks.
 *
 * Exports a single `analyze(code)` function that returns all diagnostics.
 */

import { tokenize } from './nova3dLexer.js';
import { parse } from './nova3dParser.js';

/** @typedef {import('./nova3dLexer.js').Diagnostic} Diagnostic */

/**
 * Perform semantic analysis: check that referenced objects are declared.
 * @param {import('./nova3dLexer.js').Token[][]} tokensByLine
 * @returns {Diagnostic[]}
 */
function semanticCheck(tokensByLine) {
  const diagnostics = [];
  /** @type {Set<string>} declared object names */
  const declared = new Set();

  // Statements that declare objects
  const declarators = new Set(['cube', 'sphere', 'plane']);
  // Statements that reference objects by name at position 1
  const referencers = new Set(['position', 'rotate', 'scale', 'color', 'material', 'texture']);

  for (const lineTokens of tokensByLine) {
    const tokens = lineTokens.filter(t => t.type !== 'COMMENT');
    if (tokens.length === 0) continue;

    const cmd = tokens[0].value;

    // Track declarations
    if (declarators.has(cmd) && tokens.length >= 2 && tokens[1].type === 'IDENTIFIER') {
      declared.add(tokens[1].value);
    }
    // Camera and light also declare named objects
    if ((cmd === 'camera' || cmd === 'light') && tokens.length >= 2 && tokens[1].type === 'IDENTIFIER') {
      declared.add(tokens[1].value);
    }

    // Check references
    if (referencers.has(cmd) && tokens.length >= 2 && tokens[1].type === 'IDENTIFIER') {
      if (!declared.has(tokens[1].value)) {
        diagnostics.push({
          message: `Objeto '${tokens[1].value}' no ha sido declarado antes de esta línea`,
          line: tokens[1].line,
          column: tokens[1].column,
          severity: 'warning',
        });
      }
    }

    // animate <obj> orbit <target> — check both obj and target
    if (cmd === 'animate') {
      if (tokens.length >= 2 && tokens[1].type === 'IDENTIFIER' && !declared.has(tokens[1].value)) {
        diagnostics.push({
          message: `Objeto '${tokens[1].value}' no ha sido declarado antes de esta línea`,
          line: tokens[1].line,
          column: tokens[1].column,
          severity: 'warning',
        });
      }
      if (tokens.length >= 4 && tokens[3].type === 'IDENTIFIER' && !declared.has(tokens[3].value)) {
        diagnostics.push({
          message: `Objeto objetivo '${tokens[3].value}' no ha sido declarado antes de esta línea`,
          line: tokens[3].line,
          column: tokens[3].column,
          severity: 'warning',
        });
      }
    }
  }

  return diagnostics;
}

/**
 * Analyze Nova3D source code and return all diagnostics.
 * @param {string} code
 * @returns {Diagnostic[]}
 */
export function analyze(code) {
  if (!code || !code.trim()) return [];

  // 1. Lexical analysis
  const { tokens: tokensByLine, diagnostics: lexDiagnostics } = tokenize(code);

  // 2. Syntactic analysis
  const parseDiagnostics = parse(tokensByLine);

  // 3. Semantic analysis
  const semanticDiagnostics = semanticCheck(tokensByLine);

  // Combine and sort by line, then column
  const all = [...lexDiagnostics, ...parseDiagnostics, ...semanticDiagnostics];
  all.sort((a, b) => a.line - b.line || a.column - b.column);

  // Deduplicate by line+column+message
  const seen = new Set();
  return all.filter(d => {
    const key = `${d.line}:${d.column}:${d.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
