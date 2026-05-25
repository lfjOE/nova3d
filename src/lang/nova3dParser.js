/**
 * Nova3D Parser — Validates syntax of tokenized Nova3D code line by line.
 *
 * Each non-empty, non-comment line must match one of the known statement patterns.
 */

/** @typedef {import('./nova3dLexer.js').Token} Token */
/** @typedef {import('./nova3dLexer.js').Diagnostic} Diagnostic */

const VALID_COLORS = new Set([
  'red', 'green', 'blue', 'yellow', 'white', 'black', 'orange', 'purple',
  'cyan', 'magenta', 'pink', 'gray', 'grey', 'brown', 'gold', 'silver',
]);

const VALID_LIGHT_TYPES = new Set(['point', 'directional', 'ambient']);
const VALID_RENDER_QUALITY = new Set(['low', 'medium', 'hd']);

/**
 * Helper: get non-comment tokens from a line's token array.
 */
function meaningful(tokens) {
  return tokens.filter(t => t.type !== 'COMMENT');
}

/**
 * Expect token at index to match type; returns diagnostic or null.
 */
function expectType(tokens, idx, expectedType, description) {
  if (idx >= tokens.length) {
    const last = tokens[tokens.length - 1];
    return {
      message: `Se esperaba ${description} después de '${last.value}'`,
      line: last.line,
      column: last.column + last.value.length,
      severity: 'error',
    };
  }
  if (tokens[idx].type !== expectedType) {
    return {
      message: `Se esperaba ${description}, pero se encontró '${tokens[idx].value}'`,
      line: tokens[idx].line,
      column: tokens[idx].column,
      severity: 'error',
    };
  }
  return null;
}

/**
 * Expect token at index to have a specific value; returns diagnostic or null.
 */
function expectValue(tokens, idx, expectedValue, description) {
  if (idx >= tokens.length) {
    const last = tokens[tokens.length - 1];
    return {
      message: `Se esperaba '${expectedValue}' después de '${last.value}'`,
      line: last.line,
      column: last.column + last.value.length,
      severity: 'error',
    };
  }
  if (tokens[idx].value !== expectedValue) {
    return {
      message: `Se esperaba '${expectedValue}', pero se encontró '${tokens[idx].value}'`,
      line: tokens[idx].line,
      column: tokens[idx].column,
      severity: 'error',
    };
  }
  return null;
}

/**
 * Parse a single line of tokens and return diagnostics.
 * @param {Token[]} rawTokens Tokens for this line (may include COMMENT)
 * @returns {Diagnostic[]}
 */
export function parseLine(rawTokens) {
  const tokens = meaningful(rawTokens);
  if (tokens.length === 0) return [];

  const first = tokens[0];
  const diagnostics = [];

  // Helper to push if not null
  const check = (d) => { if (d) diagnostics.push(d); return !!d; };

  switch (first.value) {
    // scene "NombreDeEscena"
    case 'scene': {
      if (check(expectType(tokens, 1, 'STRING', 'un nombre de escena entre comillas (ej: "Mi Escena")'))) break;
      if (tokens.length > 2) {
        diagnostics.push({
          message: `Tokens inesperados después del nombre de escena`,
          line: tokens[2].line, column: tokens[2].column, severity: 'warning',
        });
      }
      break;
    }

    // cube <name> size <number>
    case 'cube': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'un nombre para el cubo'))) break;
      if (check(expectValue(tokens, 2, 'size', "'size'"))) break;
      if (check(expectType(tokens, 3, 'NUMBER', 'un valor numérico para size'))) break;
      break;
    }

    // sphere <name> radius <number>
    case 'sphere': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'un nombre para la esfera'))) break;
      if (check(expectValue(tokens, 2, 'radius', "'radius'"))) break;
      if (check(expectType(tokens, 3, 'NUMBER', 'un valor numérico para radius'))) break;
      break;
    }

    // position <name> (x,y,z)
    case 'position': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (check(expectType(tokens, 2, 'VECTOR', 'un vector (x,y,z)'))) break;
      break;
    }

    // rotate <name> (x,y,z)
    case 'rotate': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (check(expectType(tokens, 2, 'VECTOR', 'un vector (x,y,z)'))) break;
      break;
    }

    // scale <name> (x,y,z)
    case 'scale': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (check(expectType(tokens, 2, 'VECTOR', 'un vector (x,y,z)'))) break;
      break;
    }

    // color <name> <color>
    case 'color': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (tokens.length < 3) {
        diagnostics.push({
          message: `Se esperaba un color después de '${tokens[1].value}'`,
          line: tokens[1].line,
          column: tokens[1].column + tokens[1].value.length,
          severity: 'error',
        });
        break;
      }
      if (tokens[2].type !== 'IDENTIFIER' && tokens[2].type !== 'KEYWORD') {
        diagnostics.push({
          message: `Se esperaba un nombre de color, pero se encontró '${tokens[2].value}'`,
          line: tokens[2].line, column: tokens[2].column, severity: 'error',
        });
        break;
      }
      if (!VALID_COLORS.has(tokens[2].value)) {
        diagnostics.push({
          message: `Color '${tokens[2].value}' no reconocido. Colores válidos: ${[...VALID_COLORS].join(', ')}`,
          line: tokens[2].line, column: tokens[2].column, severity: 'warning',
        });
      }
      break;
    }

    // camera <name> position (x,y,z)
    case 'camera': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'un nombre para la cámara'))) break;
      if (check(expectValue(tokens, 2, 'position', "'position'"))) break;
      if (check(expectType(tokens, 3, 'VECTOR', 'un vector (x,y,z)'))) break;
      break;
    }

    // light <name> type <type> intensity <number>
    case 'light': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'un nombre para la luz'))) break;
      if (check(expectValue(tokens, 2, 'type', "'type'"))) break;
      if (tokens.length < 4) {
        diagnostics.push({
          message: `Se esperaba un tipo de luz (point, directional, ambient)`,
          line: tokens[2].line,
          column: tokens[2].column + tokens[2].value.length,
          severity: 'error',
        });
        break;
      }
      if (!VALID_LIGHT_TYPES.has(tokens[3].value)) {
        diagnostics.push({
          message: `Tipo de luz '${tokens[3].value}' no válido. Tipos válidos: point, directional, ambient`,
          line: tokens[3].line, column: tokens[3].column, severity: 'error',
        });
        break;
      }
      if (check(expectValue(tokens, 4, 'intensity', "'intensity'"))) break;
      if (check(expectType(tokens, 5, 'NUMBER', 'un valor numérico para intensity'))) break;
      break;
    }

    // render <quality>
    case 'render': {
      if (tokens.length < 2) {
        diagnostics.push({
          message: `Se esperaba la calidad de renderizado (low, medium, hd)`,
          line: first.line, column: first.column + first.value.length, severity: 'error',
        });
        break;
      }
      if (!VALID_RENDER_QUALITY.has(tokens[1].value)) {
        diagnostics.push({
          message: `Calidad '${tokens[1].value}' no válida. Calidades válidas: low, medium, hd`,
          line: tokens[1].line, column: tokens[1].column, severity: 'error',
        });
      }
      break;
    }

    // animate <obj> orbit <target> speed <number>
    case 'animate': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto a animar'))) break;
      if (check(expectValue(tokens, 2, 'orbit', "'orbit'"))) break;
      if (check(expectType(tokens, 3, 'IDENTIFIER', 'el nombre del objeto objetivo'))) break;
      if (check(expectValue(tokens, 4, 'speed', "'speed'"))) break;
      if (check(expectType(tokens, 5, 'NUMBER', 'un valor numérico para speed'))) break;
      break;
    }

    // gravity enabled/disabled
    case 'gravity': {
      if (tokens.length < 2) {
        diagnostics.push({
          message: `Se esperaba 'enabled' o 'disabled' después de 'gravity'`,
          line: first.line, column: first.column + first.value.length, severity: 'error',
        });
        break;
      }
      if (tokens[1].value !== 'enabled' && tokens[1].value !== 'disabled') {
        diagnostics.push({
          message: `Se esperaba 'enabled' o 'disabled', pero se encontró '${tokens[1].value}'`,
          line: tokens[1].line, column: tokens[1].column, severity: 'error',
        });
      }
      break;
    }

    // material <name> <type>
    case 'material': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (tokens.length < 3) {
        diagnostics.push({
          message: `Se esperaba el tipo de material después de '${tokens[1].value}'`,
          line: tokens[1].line,
          column: tokens[1].column + tokens[1].value.length,
          severity: 'error',
        });
      }
      break;
    }

    // shadow enabled/disabled
    case 'shadow': {
      if (tokens.length < 2) {
        diagnostics.push({
          message: `Se esperaba 'enabled' o 'disabled' después de 'shadow'`,
          line: first.line, column: first.column + first.value.length, severity: 'error',
        });
        break;
      }
      if (tokens[1].value !== 'enabled' && tokens[1].value !== 'disabled') {
        diagnostics.push({
          message: `Se esperaba 'enabled' o 'disabled', pero se encontró '${tokens[1].value}'`,
          line: tokens[1].line, column: tokens[1].column, severity: 'error',
        });
      }
      break;
    }

    // texture <name> "file.jpg"
    case 'texture': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'el nombre del objeto'))) break;
      if (check(expectType(tokens, 2, 'STRING', 'la ruta de la textura entre comillas'))) break;
      break;
    }

    // plane (just a declaration like cube/sphere but simpler)
    case 'plane': {
      if (check(expectType(tokens, 1, 'IDENTIFIER', 'un nombre para el plano'))) break;
      break;
    }

    default: {
      // If the first token is an identifier or anything else, it's an unknown statement
      diagnostics.push({
        message: `Instrucción desconocida '${first.value}'. Palabras clave válidas: scene, cube, sphere, position, rotate, scale, color, camera, light, render, animate`,
        line: first.line,
        column: first.column,
        severity: 'error',
      });
      break;
    }
  }

  return diagnostics;
}

/**
 * Parse all lines and return diagnostics.
 * @param {Token[][]} tokensByLine
 * @returns {Diagnostic[]}
 */
export function parse(tokensByLine) {
  const diagnostics = [];
  for (const lineTokens of tokensByLine) {
    diagnostics.push(...parseLine(lineTokens));
  }
  return diagnostics;
}
