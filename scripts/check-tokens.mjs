#!/usr/bin/env node
/*
 * Comprobador de tokens (AGENTS.md, regla 2: "Solo tokens").
 *
 * Falla si fuera de src/tokens/ aparece un color o una medida escrita a mano,
 * una variable que no existe en src/tokens/tokens.css, un color de la paleta
 * usado directamente (en vez de un rol --color-*) o un comentario que desactive
 * Stylelint.
 *
 * Uso:
 *   node scripts/check-tokens.mjs            # todo src/
 *   node scripts/check-tokens.mjs a.css b.tsx
 *
 * Lo usan el hook de Claude Code (.claude/hooks/check-tokens-hook.mjs),
 * el pre-commit (lefthook.yml) y la CI (.github/workflows/tokens.yml).
 * No lo edites para hacer pasar un cambio: define el token en Figma y en src/tokens/.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const TOKENS_DIR = path.join(SRC, 'tokens');
const TOKENS_CSS = path.join(TOKENS_DIR, 'tokens.css');
const EXTENSIONS = new Set(['.css', '.ts', '.tsx']);

const LENGTH_UNITS =
  'px|rem|em|ex|ch|pt|pc|cm|mm|in|vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|cqw|cqh|cqi|cqb';
const LENGTH_RE = new RegExp(`(?<![\\w-])-?\\d*\\.?\\d+(${LENGTH_UNITS})\\b`, 'g');
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/g;
const COLOR_FN_RE = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|light-dark)\(/g;
const VAR_RE = /var\(\s*(--[\w-]+)(?![\w$-])/g;
const DISABLE_RE = /stylelint-(disable|enable)/;
const ALLOWED_COLOR_VALUES = new Set(['currentcolor', 'none', 'transparent', 'inherit', 'initial', 'unset']);
// Atributos SVG/JSX y propiedades de estilo que llevan color.
const COLOR_PROP_RE =
  /\b(fill|stroke|color|stopColor|floodColor|lightingColor|background|backgroundColor|borderColor|outlineColor)\s*(=|:)\s*\{?\s*(['"`])([^'"`]*)\3/g;

/* ---------- Tokens ---------- */

function loadTokens() {
  const css = readFileSync(TOKENS_CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const raw = new Map();
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw.set(m[1], m[2].trim());

  const resolve = (value, seen = new Set()) =>
    value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (all, name) =>
      raw.has(name) && !seen.has(name) ? resolve(raw.get(name), new Set([...seen, name])) : all,
    );

  const resolved = new Map([...raw].map(([name, value]) => [name, resolve(value).toLowerCase()]));
  // Paleta: variables cuyo valor es un color literal. Solo las usan los roles.
  const palette = new Set([...raw].filter(([, v]) => /^#[0-9a-f]{3,8}$/i.test(v)).map(([n]) => n));
  return { names: new Set(raw.keys()), resolved, palette };
}

// Familia de tokens que corresponde a cada propiedad CSS.
const FAMILIES = [
  [/radius/, /^--radius-/],
  [/font-size/, /^--font-size-/],
  [/(border|outline)(-\w+)?-width|outline-offset/, /^--(border-width|focus-)/],
  [/color|fill|stroke|background|shadow/, /^--color-/],
  [/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)/, /^--space-/],
];

function suggest(tokens, literal, property = '') {
  let value = literal.toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(value)) value = `#${[...value.slice(1)].map((c) => c + c).join('')}`;
  const prop = property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const family = FAMILIES.find(([re]) => re.test(prop))?.[1];
  const all = [...tokens.resolved].filter(([name, v]) => v === value && !tokens.palette.has(name)).map(([n]) => n);
  // Con una familia conocida, solo se sugieren tokens de esa familia (8px en un radio no es --space-2).
  const matches = (family ? all.filter((n) => family.test(n)) : all).map((n) => `var(${n})`);
  return matches.length ? ` Tokens con ese valor: ${matches.join(', ')}.` : '';
}

/* ---------- Ficheros ---------- */

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

export function isChecked(file) {
  const abs = path.resolve(ROOT, file);
  return (
    abs.startsWith(SRC + path.sep) &&
    !abs.startsWith(TOKENS_DIR + path.sep) &&
    EXTENSIONS.has(path.extname(abs)) &&
    existsSync(abs) &&
    statSync(abs).isFile()
  );
}

/* ---------- Comprobaciones ---------- */

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// Sustituye los comentarios por espacios (conservando saltos de línea y posiciones).
function blankComments(text, { lineComments }) {
  const re = lineComments ? /\/\*[\s\S]*?\*\/|(?<![:'"`\w])\/\/[^\n]*/g : /\/\*[\s\S]*?\*\//g;
  return text.replace(re, (c) => c.replace(/[^\n]/g, ' '));
}

function checkVars(text, tokens, report) {
  for (const m of text.matchAll(VAR_RE)) {
    const name = m[1];
    const line = lineOf(text, m.index);
    if (!tokens.names.has(name)) {
      report(line, `var(${name}) no existe en src/tokens/tokens.css. Usa un token existente o créalo primero en Figma.`);
    } else if (tokens.palette.has(name)) {
      const roles = [...tokens.resolved]
        .filter(([n, v]) => n.startsWith('--color-') && v === tokens.resolved.get(name))
        .map(([n]) => `var(${n})`);
      report(
        line,
        `var(${name}) es un color de la paleta: los componentes usan un rol (--color-*).` +
          (roles.length ? ` Roles con ese color: ${roles.join(', ')}.` : ''),
      );
    }
  }
}

function checkCssExtras(text, tokens, report) {
  for (const [i, line] of text.split('\n').entries()) {
    if (DISABLE_RE.test(line)) {
      report(i + 1, 'No se permite desactivar Stylelint. Si falta un token, créalo primero en Figma y en src/tokens/.');
    }
  }
  checkVars(blankComments(text, { lineComments: false }), tokens, report);
}

function checkScript(text, tokens, report) {
  for (const [i, line] of text.split('\n').entries()) {
    if (/(eslint|oxlint|stylelint)-disable/.test(line) && /token|color|px|rem/i.test(line)) {
      report(i + 1, 'No se permite desactivar la comprobación de tokens.');
    }
  }
  const code = blankComments(text, { lineComments: true });

  // Literales de texto: colores y medidas en crudo.
  for (const s of code.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const content = s[2];
    const base = s.index + 1;
    const property = code.slice(Math.max(0, s.index - 60), s.index).match(/([\w-]+)\s*[:=]\s*\{?\s*$/)?.[1] ?? '';
    for (const m of content.matchAll(HEX_RE)) {
      report(
        lineOf(code, base + m.index),
        `Color en crudo "${m[0]}": usa un rol, var(--color-*).${suggest(tokens, m[0], property || 'color')}`,
      );
    }
    for (const m of content.matchAll(COLOR_FN_RE)) {
      report(lineOf(code, base + m.index), `Función de color en crudo "${m[1]}()": usa un rol, var(--color-*).`);
    }
    for (const m of content.matchAll(LENGTH_RE)) {
      report(lineOf(code, base + m.index), `Medida escrita a mano "${m[0]}": usa un token.${suggest(tokens, m[0], property)}`);
    }
  }

  // Colores con nombre en atributos o propiedades de color (fill="red", color: 'white').
  for (const m of code.matchAll(COLOR_PROP_RE)) {
    const value = m[4].trim();
    if (!value || value.startsWith('var(') || value.includes('${')) continue;
    if (ALLOWED_COLOR_VALUES.has(value.toLowerCase())) continue;
    if (/^#|^\w+\(/.test(value)) continue; // ya lo marca la comprobación de literales
    report(lineOf(code, m.index), `"${m[1]}" con color "${value}": usa un rol, var(--color-*).`);
  }

  // Estilos en línea con números (style={{ padding: 8 }}): React los convierte en px.
  for (const m of code.matchAll(/style=\{\{/g)) {
    let depth = 2;
    let j = m.index + m[0].length;
    while (j < code.length && depth > 0) {
      if (code[j] === '{') depth++;
      else if (code[j] === '}') depth--;
      j++;
    }
    const body = code.slice(m.index, j);
    for (const p of body.matchAll(/(\w+)\s*:\s*(-?\d*\.?\d+)\b(?!\s*[\w.(`'"])/g)) {
      if (Number(p[2]) === 0) continue;
      if (/^(opacity|zIndex|flex|flexGrow|flexShrink|order|fontWeight|lineHeight)$/.test(p[1])) continue;
      report(lineOf(code, m.index + p.index), `style con medida numérica "${p[1]}: ${p[2]}": usa un token, var(--…).`);
    }
  }

  checkVars(code, tokens, report);
}

/* ---------- API ---------- */

export async function checkFiles(inputFiles) {
  const files = (inputFiles?.length ? inputFiles : walk(SRC)).filter(isChecked).map((f) => path.resolve(ROOT, f));
  const tokens = loadTokens();
  const problems = [];

  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const report = (line, message) => problems.push({ file: path.relative(ROOT, file), line, message });
    if (file.endsWith('.css')) checkCssExtras(text, tokens, report);
    else checkScript(text, tokens, report);
  }

  const cssFiles = files.filter((f) => f.endsWith('.css'));
  if (cssFiles.length) {
    const { default: stylelint } = await import('stylelint');
    const { results } = await stylelint.lint({ files: cssFiles, configBasedir: ROOT, cwd: ROOT });
    for (const r of results) {
      const lines = readFileSync(r.source, 'utf8').split('\n');
      const seen = new Set();
      for (const w of r.warnings) {
        // Varias reglas suelen marcar la misma línea: basta con un aviso por línea.
        if (seen.has(w.line)) continue;
        seen.add(w.line);
        const text = lines[w.line - 1] ?? '';
        const property = text.match(/^\s*([\w-]+)\s*:/)?.[1] ?? '';
        const literal = text.match(HEX_RE)?.[0] ?? text.match(LENGTH_RE)?.[0];
        const hint = literal ? suggest(tokens, literal, property) : '';
        const message = w.text.replace(/\s*\([\w/-]+\)$/, '');
        problems.push({ file: path.relative(ROOT, r.source), line: w.line, message: `${message}${hint} [${w.rule}]` });
      }
    }
  }

  problems.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return { files, problems };
}

export function format(problems) {
  return problems.map((p) => `${p.file}:${p.line}  ${p.message}`).join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { files, problems } = await checkFiles(process.argv.slice(2));
  if (problems.length) {
    console.error(`✖ ${problems.length} valor(es) fuera de los tokens:\n\n${format(problems)}\n`);
    console.error('Solo tokens (AGENTS.md, regla 2). Si falta un token, créalo primero en Figma y en src/tokens/.');
    process.exit(1);
  }
  console.log(`✔ Tokens: ${files.length} fichero(s) sin colores ni medidas a mano.`);
}
