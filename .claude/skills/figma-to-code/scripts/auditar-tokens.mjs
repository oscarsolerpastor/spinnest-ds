#!/usr/bin/env node
// auditar-tokens.mjs · Comprueba que un componente usa solo tokens (regla 2 de AGENTS.md).
// Uso: node .claude/skills/figma-to-code/scripts/auditar-tokens.mjs [ruta ...]   (por defecto: src/components)
// Sale con código 1 si encuentra alguna incidencia. Ejecútalo desde la raíz del repositorio.
//
// Detecta, fuera de src/tokens/:
//   - colores literales: #hex, rgb(), hsl(), oklch()…
//   - medidas escritas a mano: px, rem, em, pt (0 sí se permite)
//   - colores de la paleta usados directamente (var(--violet-500)): hay que usar un rol --color-*
//   - variables que no existen en src/tokens/tokens.css (token inventado o mal escrito)
//   - estilos en línea (style={{ … }}) en archivos .tsx/.jsx

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative, sep } from 'node:path';

const TOKENS = 'src/tokens/tokens.css';
const EXTENSIONES = new Set(['.css', '.tsx', '.ts', '.jsx', '.js']);

if (!existsSync(TOKENS)) {
  console.error(`No encuentro ${TOKENS}. Ejecuta el script desde la raíz del repositorio.`);
  process.exit(2);
}

// 1. Tokens definidos y cuáles son de la paleta (valor literal, no var()).
const tokensCss = readFileSync(TOKENS, 'utf8');
const definidos = new Set();
const paleta = new Set();
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
  definidos.add(m[1]);
  if (/^#[0-9a-f]{3,8}$/i.test(m[2].trim())) paleta.add(m[1]);
}

// 2. Archivos a revisar.
const rutas = process.argv.slice(2);
if (rutas.length === 0) rutas.push('src/components');
const archivos = [];
function recorrer(ruta) {
  if (!existsSync(ruta)) {
    console.error(`No existe: ${ruta}`);
    process.exitCode = 2;
    return;
  }
  const st = statSync(ruta);
  if (st.isDirectory()) {
    for (const hijo of readdirSync(ruta)) {
      if (hijo === 'node_modules' || hijo.startsWith('.')) continue;
      recorrer(join(ruta, hijo));
    }
  } else if (EXTENSIONES.has(extname(ruta))) {
    const rel = relative(process.cwd(), ruta).split(sep).join('/');
    if (!rel.startsWith('src/tokens/')) archivos.push(ruta);
  }
}
rutas.forEach(recorrer);

// 3. Reglas. Se aplican línea a línea sobre el texto sin comentarios.
const REGLAS = [
  { id: 'color-hex', re: /#[0-9a-fA-F]{3,8}\b/g, msg: 'color literal: usa un rol var(--color-*)' },
  { id: 'color-funcion', re: /\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(/g, msg: 'color literal: usa un rol var(--color-*)' },
  { id: 'medida', re: /(?<![\w#.-])-?(?:\d*\.)?\d+(?:px|rem|em|pt)\b/g, msg: 'medida a mano: usa --space-*, --radius-*, --font-size-*, --border-width, --focus-width o --target-min', permitir: (t) => /^-?0+(?:\.0+)?[a-z]+$/.test(t) },
  { id: 'estilo-en-linea', re: /style=\{\{/g, msg: 'estilo en línea: muévelo al .css con tokens', soloJsx: true },
];

function sinComentarios(texto, ext) {
  // Sustituye los comentarios por espacios para conservar los números de línea.
  const blanco = (s) => s.replace(/[^\n]/g, ' ');
  let t = texto.replace(/\/\*[\s\S]*?\*\//g, blanco);
  if (ext !== '.css') t = t.replace(/(^|[^:"'`])\/\/[^\n]*/g, (m, p) => p + blanco(m.slice(p.length)));
  return t;
}

const incidencias = [];
for (const archivo of archivos) {
  const ext = extname(archivo);
  const original = readFileSync(archivo, 'utf8');
  const texto = sinComentarios(original, ext);
  const localesDefinidos = new Set([...texto.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  texto.split('\n').forEach((linea, i) => {
    const donde = `${relative(process.cwd(), archivo)}:${i + 1}`;
    for (const regla of REGLAS) {
      if (regla.soloJsx && !['.tsx', '.jsx'].includes(ext)) continue;
      for (const m of linea.matchAll(regla.re)) {
        if (regla.permitir && regla.permitir(m[0])) continue;
        incidencias.push(`${donde}  ${regla.id}  «${m[0]}»  ${regla.msg}`);
      }
    }
    for (const m of linea.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const nombre = m[1];
      if (nombre.endsWith('-')) continue; // nombre construido en una plantilla: var(--font-weight-${peso})
      if (paleta.has(nombre)) incidencias.push(`${donde}  paleta  «${nombre}»  color de la paleta: usa el rol --color-* que apunta a él`);
      else if (!definidos.has(nombre) && !localesDefinidos.has(nombre)) incidencias.push(`${donde}  token-inexistente  «${nombre}»  no existe en ${TOKENS}: pregunta antes de crearlo`);
    }
  });
}

console.log(`Archivos revisados: ${archivos.length}`);
if (incidencias.length === 0) {
  console.log('Incidencias: 0');
} else {
  console.log(`Incidencias: ${incidencias.length}`);
  for (const linea of incidencias) console.log(`  ${linea}`);
  process.exitCode = 1;
}
