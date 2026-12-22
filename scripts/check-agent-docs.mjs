// Comprueba dist/docs (la documentación para agentes que genera build-agent-docs.mjs)
// antes de publicar. Se ejecuta en `npm run check:lib`, después de `npm run build:lib`.
//
// Falla si:
// - falta AGENTS.md, feedback.md, llms.txt o manifest.json, o el manifiesto no es de esta versión;
// - algo que exporta el paquete no aparece en ninguna página;
// - un componente del manifiesto apunta a una página que no existe;
// - un enlace relativo entre páginas está roto;
// - queda sintaxis de MDX o de Storybook sin convertir;
// - una prop propia no tiene JSDoc;
// - la tabla «De Figma a React» de un MDX no dice lo mismo que el código (props, obligatoriedad,
//   tipo de las uniones y valor por defecto);
// - un componente exportado no tiene página MDX y no está en WITHOUT_MDX;
// - la skill (skills/spinnest-ds/SKILL.md) no es válida o no es de esta versión;
// - el comando, la skill o la documentación no entran en el paquete publicado.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const docsDir = path.join(dist, 'docs');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const errors = [];

for (const file of ['AGENTS.md', 'feedback.md', 'llms.txt', 'manifest.json', 'manifest.schema.json']) {
  if (!existsSync(path.join(docsDir, file))) errors.push(`Falta dist/docs/${file}. ¿Se ha ejecutado npm run build:lib?`);
}
if (errors.length) report();

const manifest = JSON.parse(readFileSync(path.join(docsDir, 'manifest.json'), 'utf8'));
if (manifest.package !== pkg.name) errors.push(`manifest.json es de ${manifest.package}, no de ${pkg.name}.`);
if (manifest.version !== pkg.version) errors.push(`manifest.json es de la versión ${manifest.version}, pero package.json dice ${pkg.version}. Vuelve a ejecutar npm run build:lib.`);
if (!Number.isInteger(manifest.schemaVersion)) errors.push('manifest.json no tiene schemaVersion.');

/** Todos los archivos de texto de dist/docs, con su contenido. */
const pages = new Map();
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(md|txt)$/.test(entry.name)) pages.set(path.relative(docsDir, full).replaceAll('\\', '/'), readFileSync(full, 'utf8'));
  }
})(docsDir);

// Cada componente del manifiesto tiene su página.
for (const component of manifest.components) {
  if (!pages.has(component.docs)) errors.push(`${component.name}: su página ${component.docs} no existe.`);
}

// Todo lo que exporta el paquete aparece en alguna página.
const exported = Object.keys(await import(pathToFileURL(path.join(dist, 'index.js')).href));
const allText = [...pages.values()].join('\n');
for (const name of exported) {
  if (!new RegExp(`\\b${name}\\b`).test(allText)) {
    errors.push(`\`${name}\` se exporta, pero no aparece en dist/docs. Documéntalo en el MDX de su componente.`);
  }
}

for (const [file, content] of pages) {
  let inFence = false;
  content.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return;
    const where = `dist/docs/${file}:${i + 1}`;

    // Restos de MDX o de bloques de Storybook.
    if (/^import\s|^export\s|^\s*<(Meta|Canvas|Controls|ArgTypes|Story|Source)\b|^\s*\{\/\*/.test(line)) {
      errors.push(`${where}: queda sintaxis de MDX sin convertir: ${line.trim()}`);
    }

    // Enlaces relativos rotos (los externos y las anclas no se comprueban).
    for (const [, target] of line.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z]+:|#)/i.test(target)) continue;
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), target.split('#')[0]));
      if (!existsSync(path.join(docsDir, resolved))) errors.push(`${where}: enlace roto a ${target}`);
    }
  });
}

// ---------------------------------------------------------------------------
// Que la documentación no se desfase del código.

/**
 * Componentes exportados que pueden no tener página MDX, con el motivo. Su página se
 * genera solo del código. Cualquier otro componente sin MDX hace fallar la comprobación.
 */
const WITHOUT_MDX = {
  Icon: 'No tiene props: su página lista los iconos y el JSDoc de cada uno, leídos de Icon.tsx.',
};

for (const component of manifest.components) {

  // 1. Toda prop propia lleva JSDoc: es su descripción en la documentación.
  for (const prop of component.props) {
    if (!prop.description?.trim()) {
      errors.push(`${component.name}: la prop \`${prop.name}\` no tiene JSDoc. Descríbela en el componente (/** … Figma: ${prop.name} */).`);
    }
  }

  // 3. Todo componente exportado tiene su página MDX, salvo las excepciones de arriba.
  if (!component.source && !WITHOUT_MDX[component.name]) {
    errors.push(`${component.name}: no tiene página MDX (por ejemplo, src/components/${component.name}/${component.name}.mdx). Escríbela con /figma-to-code o añádelo a WITHOUT_MDX en scripts/check-agent-docs.mjs con el motivo.`);
  }
  if (component.source && WITHOUT_MDX[component.name]) {
    errors.push(`${component.name}: ya tiene página MDX; quítalo de WITHOUT_MDX en scripts/check-agent-docs.mjs.`);
  }
}

// 2. La tabla «De Figma a React» de cada MDX, escrita a mano, dice lo mismo que el código.
const FIGMA_TABLE = /^\|\s*Figma\s*\|\s*Prop\s*\|\s*Tipo\s*\|\s*Por defecto\s*\|\s*$/;
const byPage = Map.groupBy(manifest.components.filter((c) => c.source), (c) => c.docs);

for (const [file, components] of byPage) {
  const lines = pages.get(file)?.split('\n') ?? [];
  lines.forEach((line, i) => {
    if (!FIGMA_TABLE.test(line)) return;
    const component = tableOwner(lines, i, components);
    if (!component) {
      errors.push(`${components[0].source}: no sé de qué componente es la tabla «De Figma a React» de la línea ${i + 1}; ponla bajo un título con su nombre.`);
      return;
    }
    compareTable(component, parseTable(lines, i + 2));
  });
  // Un componente sin tabla (Header, Footer) no se compara: su especificación es la tabla de props generada del código.
}

// ---------------------------------------------------------------------------
// La skill y el comando también se publican, y son de esta versión.

const skillFile = path.join(root, 'skills/spinnest-ds/SKILL.md');
if (!existsSync(skillFile)) errors.push('Falta skills/spinnest-ds/SKILL.md. ¿Se ha ejecutado npm run build:lib?');
else {
  const skill = readFileSync(skillFile, 'utf8');
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  if (!/^name: spinnest-ds$/m.test(frontmatter)) errors.push('skills/spinnest-ds/SKILL.md: la cabecera no tiene `name: spinnest-ds` (tiene que coincidir con su carpeta).');
  const description = frontmatter.match(/^description: (.+)$/m)?.[1] ?? '';
  if (!description || description.length > 1024) errors.push('skills/spinnest-ds/SKILL.md: la cabecera necesita `description`, de 1024 caracteres como mucho.');
  const version = frontmatter.match(/^\s+version: (\S+)$/m)?.[1];
  if (version !== pkg.version) errors.push(`skills/spinnest-ds/SKILL.md es de la versión ${version}, pero package.json dice ${pkg.version}.`);
  for (const [, target] of skill.matchAll(/`(\.\.\/[^`]+)`/g)) {
    if (!existsSync(path.resolve(path.dirname(skillFile), target))) errors.push(`skills/spinnest-ds/SKILL.md: la ruta ${target} no existe.`);
  }
}

// Lo que de verdad entra en el paquete publicado.
// npm pack ejecuta `prepare` aunque sea --dry-run, y su salida va antes del JSON.
const packOutput = execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: root, encoding: 'utf8', env: { ...process.env, LEFTHOOK: '0' }, stdio: ['ignore', 'pipe', 'ignore'] });
const packed = JSON.parse(packOutput.slice(packOutput.search(/^\[/m)))[0].files.map((f) => f.path);
for (const required of ['bin/spinnest-ds.mjs', 'skills/spinnest-ds/SKILL.md', 'dist/docs/AGENTS.md', 'dist/docs/manifest.json']) {
  if (!packed.includes(required)) errors.push(`${required} no entra en el paquete: revisa \`files\` en package.json.`);
}
for (const leaked of packed.filter((f) => /\.test\.m?js$/.test(f))) errors.push(`${leaked} no debería publicarse.`);

report();

/** El componente al que pertenece una tabla: el único de la página, o el del título más cercano encima. */
function tableOwner(lines, at, components) {
  if (components.length === 1) return components[0];
  for (let i = at - 1; i >= 0; i--) {
    const heading = lines[i].match(/^#{1,6}\s+(.*)$/)?.[1];
    if (!heading) continue;
    const owner = components.find((c) => new RegExp(`\\b${c.name}\\b`).test(heading));
    if (owner) return owner;
  }
  return null;
}

/** Filas de una tabla Markdown a partir de `start`, como celdas sin las barras escapadas. */
function parseTable(lines, start) {
  const rows = [];
  for (let i = start; i < lines.length && lines[i].startsWith('|'); i++) {
    const cells = lines[i]
      .replace(/^\||\|$/g, '')
      .split(/(?<!\\)\|/)
      .map((c) => c.replaceAll('\\|', '|').trim());
    rows.push({ line: i + 1, figma: cells[0], prop: cells[1], type: cells[2], default: cells[3] });
  }
  return rows;
}

function backticked(text) {
  return [...(text ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
}
function normalizeValue(value) {
  return value.replaceAll('"', "'").replace(/\s+/g, '');
}

/** Los literales de una unión (`'a' | 'b'`, `2 | 3`), o null si el tipo no es una unión de literales. */
function unionLiterals(type) {
  if (!type?.includes('|')) return null;
  const parts = type.split('|').map((p) => normalizeValue(p.trim()));
  return parts.every((p) => /^'[^']*'$|^-?\d+(\.\d+)?$/.test(p)) ? new Set(parts) : null;
}

function sameSet(a, b) {
  return a.size === b.size && [...a].every((x) => b.has(x));
}

function compareTable(component, rows) {
  const page = component.source;
  const own = new Map(component.props.map((p) => [p.name, p]));
  const known = new Set([...own.keys(), ...component.inheritedProps]);
  const listed = new Set();

  for (const row of rows) {
    if (/no es una prop/i.test(row.prop)) continue;
    const names = backticked(row.prop).filter((n) => /^[A-Za-z][\w-]*$/.test(n));
    const at = `${page} (tabla «De Figma a React» de ${component.name}, fila ${row.prop})`;
    for (const name of names) {
      listed.add(name);
      if (!known.has(name)) errors.push(`${at}: \`${name}\` no es una prop de ${component.name} en el código.`);
    }
    // Tipo, obligatoriedad y valor por defecto solo se comparan en filas de una sola prop propia.
    const prop = names.length === 1 ? own.get(names[0]) : null;
    if (!prop) continue;

    const claimsRequired = /\(obligatoria\b/i.test(row.type) || /^obligatoria\b/i.test(row.default);
    if (prop.required && !claimsRequired) errors.push(`${at}: en el código \`${prop.name}\` es obligatoria y la tabla no lo dice.`);
    if (!prop.required && claimsRequired) errors.push(`${at}: la tabla dice que \`${prop.name}\` es obligatoria y en el código es opcional.`);

    const codeUnion = unionLiterals(prop.type);
    const tableUnion = unionLiterals(backticked(row.type)[0]);
    if (codeUnion && (!tableUnion || !sameSet(codeUnion, tableUnion))) {
      errors.push(`${at}: el tipo es \`${prop.type}\` en el código y la tabla dice ${row.type}.`);
    }

    // El valor por defecto: el del código o, si lo calcula de otra prop, el que dice su JSDoc.
    const tableDefault = backticked(row.default)[0];
    if (prop.default != null && !/^obligatoria\b/i.test(row.default)) {
      const accepted = [prop.default, ...backticked(prop.description)].map(normalizeValue);
      if (!tableDefault || !accepted.includes(normalizeValue(tableDefault))) {
        errors.push(`${at}: el valor por defecto es \`${prop.default}\` en el código y la tabla dice ${row.default || '—'}.`);
      }
    } else if (prop.default == null && tableDefault && /^('.*'|-?\d+(\.\d+)?|true|false|\[\]|null)$/.test(normalizeValue(tableDefault))) {
      errors.push(`${at}: la tabla da \`${tableDefault}\` por defecto y en el código \`${prop.name}\` no tiene valor por defecto.`);
    }
  }

  for (const name of own.keys()) {
    if (!listed.has(name)) errors.push(`${page}: la prop \`${name}\` de ${component.name} existe en el código y falta en su tabla «De Figma a React».`);
  }
}

function report() {
  if (errors.length) {
    console.error(`check-agent-docs: ${errors.length} problema(s) en dist/docs:\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`check-agent-docs: dist/docs correcto (${pages.size} páginas, ${manifest.components.length} componentes, versión ${manifest.version}).`);
}
