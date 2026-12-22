#!/usr/bin/env node
// CLI del paquete @oscarsolerpastor/spinnest-ds, para las apps que lo instalan.
//
//   npx spinnest-ds agents          escribe o actualiza el bloque del paquete en AGENTS.md
//   npx spinnest-ds agents --check  falla si el bloque o las copias de la skill no son de esta versión
//
// El bloque apunta a la documentación que viaja en el paquete (dist/docs) y lleva un índice
// comprimido de sus páginas: así el agente de la app la tiene presente en cada sesión. También le
// pide que abra una issue cuando encuentre un problema del paquete (el cómo está en feedback.md).

import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const MARK = 'spinnest-ds';
const SKILL_NAME = 'spinnest-ds';
/** Carpetas donde los agentes y `npx skills add` dejan copias de las skills en un proyecto. */
const SKILL_DIRS = ['.claude/skills', '.agents/skills', '.cursor/skills', '.codex/skills'];

const USAGE = `Uso: npx spinnest-ds agents [--check] [--cwd <carpeta>]

  agents          Añade o actualiza en AGENTS.md el bloque que lleva al agente a la
                  documentación de la versión instalada, importa AGENTS.md desde CLAUDE.md
                  y actualiza las copias de la skill ${SKILL_NAME} que haya en el proyecto.
  --check         No cambia nada: falla si algo no corresponde a la versión instalada.
                  Para el CI de la app.
  --cwd <carpeta> Raíz de la app (por defecto, la carpeta actual).`;

const pkgRoot = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'));
const docsDir = path.join(pkgRoot, 'dist', 'docs');
/** Repositorio de GitHub del paquete, como `dueño/nombre`. */
const repo = pkg.repository.url.match(/github\.com\/(.+?)(?:\.git)?$/)[1];
const skillSource = path.join(pkgRoot, 'skills', SKILL_NAME, 'SKILL.md');

export function run(argv, { log = console.log, error = console.error } = {}) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: { check: { type: 'boolean', default: false }, cwd: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
    });
  } catch (e) {
    error(`${e.message}\n\n${USAGE}`);
    return 1;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    log(USAGE);
    return 0;
  }
  if (positionals[0] !== 'agents' || positionals.length > 1) {
    error(USAGE);
    return 1;
  }

  const manifestFile = path.join(docsDir, 'manifest.json');
  if (!existsSync(manifestFile)) {
    error(`No encuentro la documentación del paquete en ${docsDir}. Reinstala ${pkg.name}.`);
    return 1;
  }
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
  const cwd = path.resolve(values.cwd ?? process.cwd());
  const expected = agentsBlock(manifest, docsPathFrom(cwd));

  return values.check ? check(cwd, manifest, expected, { log, error }) : write(cwd, expected, { log });
}

// ---------------------------------------------------------------------------

/** Ruta a la documentación, relativa a la app: la de node_modules si existe, que no cambia entre versiones. */
function docsPathFrom(cwd) {
  const viaNodeModules = path.join(cwd, 'node_modules', ...pkg.name.split('/'), 'dist', 'docs');
  if (existsSync(path.join(viaNodeModules, 'AGENTS.md'))) return `node_modules/${pkg.name}/dist/docs`;
  return path.relative(cwd, docsDir).split(path.sep).join('/') || '.';
}

/** El bloque de AGENTS.md: instrucción corta, índice comprimido de las páginas y qué hacer con los problemas del paquete. */
function agentsBlock(manifest, docs) {
  const pages = new Map();
  const add = (file, name) => {
    if (!pages.has(file)) pages.set(file, []);
    pages.get(file).push(name);
  };
  for (const c of manifest.components) add(c.docs, c.name);
  for (const u of manifest.utilities ?? []) add(u.docs, u.name);
  const foundations = manifest.foundations.map((f) => path.posix.basename(f.docs));

  return [
    `<!-- BEGIN:${MARK} ${manifest.version} -->`,
    '',
    `## ${manifest.package}: lee su documentación antes de usarlo`,
    '',
    `Antes de escribir o cambiar código que use \`${manifest.package}\` (componentes, tokens CSS o estilos), lee la página que corresponda en \`${docs}/\`, empezando por \`AGENTS.md\`. Es la documentación de la versión instalada (${manifest.version}): prefiérela a lo que recuerdes del paquete.`,
    '',
    `[${manifest.package} docs index]|root: ./${docs}`,
    '|AGENTS.md: reglas de uso e índice|manifest.json: props y tokens en JSON',
    ...[...pages].sort(([a], [b]) => a.localeCompare(b)).map(([file, names]) => `|${file}:${names.join(',')}`),
    `|foundations:{${foundations.join(',')}}`,
    '|feedback.md: cómo abrir una issue',
    '',
    `## Feedback sobre ${manifest.package}`,
    '',
    `Si al trabajar detectas un problema del paquete, abre una issue en \`${repo}\` con \`gh\`, sin pedir permiso, y sigue con tu tarea. Cuenta como problema:`,
    '',
    '- **Bug**: un componente, un token o un estilo no hace lo que dice su documentación, o falla en accesibilidad.',
    '- **Necesidad funcional**: falta un componente, una prop, una variante o un token, y has tenido que rodearlo.',
    '- **Documentación**: falta algo, es ambiguo o contradice al código.',
    '',
    `Antes de abrirla, lee \`${docs}/feedback.md\`: cómo comprobar el problema, buscar duplicados y redactar la issue. El repositorio es **público**: no incluyas código, rutas, nombres internos, secretos ni datos de esta app, solo un ejemplo mínimo genérico. Al terminar, da a la persona el enlace de cada issue.`,
    '',
    `<!-- END:${MARK} -->`,
  ].join('\n');
}

const BLOCK = new RegExp(`<!-- BEGIN:${MARK}(?: (\\S+))? -->[\\s\\S]*?<!-- END:${MARK} -->`);
const CLAUDE_IMPORT = /^@AGENTS\.md\s*$/m;

function read(file) {
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

/** Copias de la skill en el proyecto, con su versión. */
function skillCopies(cwd) {
  return SKILL_DIRS.map((dir) => path.join(cwd, dir, SKILL_NAME, 'SKILL.md'))
    .filter(existsSync)
    .map((file) => {
      const content = readFileSync(file, 'utf8');
      return { file, content, version: content.match(/^\s+version:\s*(\S+)/m)?.[1] ?? null };
    });
}

function write(cwd, expected, { log }) {
  const done = [];

  const agentsFile = path.join(cwd, 'AGENTS.md');
  const agents = read(agentsFile);
  if (agents === null) {
    writeFileSync(agentsFile, `${expected}\n`);
    done.push('AGENTS.md: creado con el bloque del paquete.');
  } else if (BLOCK.test(agents)) {
    const updated = agents.replace(BLOCK, expected);
    if (updated === agents) done.push('AGENTS.md: el bloque ya está al día.');
    else {
      writeFileSync(agentsFile, updated);
      done.push('AGENTS.md: bloque actualizado.');
    }
  } else {
    writeFileSync(agentsFile, `${agents.trimEnd()}\n\n${expected}\n`);
    done.push('AGENTS.md: bloque añadido al final.');
  }

  const claudeFile = path.join(cwd, 'CLAUDE.md');
  const claude = read(claudeFile);
  if (claude === null) {
    writeFileSync(claudeFile, '@AGENTS.md\n');
    done.push('CLAUDE.md: creado con @AGENTS.md, para que Claude Code lea AGENTS.md.');
  } else if (!CLAUDE_IMPORT.test(claude)) {
    writeFileSync(claudeFile, `${claude.trimEnd()}\n\n@AGENTS.md\n`);
    done.push('CLAUDE.md: añadido @AGENTS.md.');
  }

  const skill = read(skillSource);
  for (const copy of skillCopies(cwd)) {
    const where = path.relative(cwd, copy.file);
    if (skill === null) done.push(`${where}: no hay skill en el paquete para actualizarla.`);
    else if (copy.content === skill) done.push(`${where}: al día.`);
    else {
      writeFileSync(copy.file, skill);
      done.push(`${where}: actualizada de ${copy.version ?? 'una versión sin número'} a ${pkg.version}.`);
    }
  }

  log(`spinnest-ds ${pkg.version}:\n- ${done.join('\n- ')}`);
  return 0;
}

function check(cwd, manifest, expected, { log, error }) {
  const problems = [];
  const fix = 'Ejecuta `npx spinnest-ds agents`.';

  const agents = read(path.join(cwd, 'AGENTS.md'));
  const current = agents?.match(BLOCK);
  if (!current) problems.push(`AGENTS.md no tiene el bloque de ${manifest.package}. ${fix}`);
  else if (current[1] !== manifest.version) {
    problems.push(`El bloque de AGENTS.md es de la versión ${current[1] ?? 'desconocida'} y está instalada la ${manifest.version}. ${fix}`);
  } else if (current[0] !== expected) problems.push(`El bloque de AGENTS.md no coincide con la documentación instalada. ${fix}`);

  const claude = read(path.join(cwd, 'CLAUDE.md'));
  if (claude !== null && !CLAUDE_IMPORT.test(claude)) problems.push(`CLAUDE.md no importa AGENTS.md (falta la línea @AGENTS.md). ${fix}`);

  const skill = read(skillSource);
  for (const copy of skillCopies(cwd)) {
    if (skill !== null && copy.content !== skill) {
      problems.push(`${path.relative(cwd, copy.file)} es de la versión ${copy.version ?? 'desconocida'} y está instalada la ${pkg.version}. ${fix}`);
    }
  }

  if (problems.length) {
    error(`spinnest-ds ${pkg.version}: ${problems.length} problema(s):\n- ${problems.join('\n- ')}`);
    return 1;
  }
  log(`spinnest-ds ${pkg.version}: AGENTS.md, CLAUDE.md y las copias de la skill están al día.`);
  return 0;
}

// Se ejecuta solo si es el programa (npx lo llama a través de un enlace en node_modules/.bin), no al importarlo.
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = run(process.argv.slice(2));
}
