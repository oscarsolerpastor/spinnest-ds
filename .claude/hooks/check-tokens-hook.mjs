#!/usr/bin/env node
/*
 * Hook PostToolUse de Claude Code: después de cada Edit, Write o MultiEdit
 * comprueba el fichero tocado con scripts/check-tokens.mjs. Después de cada
 * Bash comprueba los ficheros de src/ cambiados respecto a HEAD (por si el
 * agente escribió con sed, un heredoc o un script).
 *
 * La raíz del repo se calcula a partir del fichero editado (o del cwd de la
 * sesión), no de la ubicación de este script: en un worktree de Claude Code,
 * $CLAUDE_PROJECT_DIR apunta al checkout principal y sus ficheros no son los
 * que se están editando.
 *
 * Si hay colores o medidas a mano, sale con código 2: Claude Code devuelve el
 * error al agente, que tiene que corregirlo antes de seguir.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

let input = '';
for await (const chunk of process.stdin) input += chunk;

let payload = {};
try {
  payload = JSON.parse(input || '{}');
} catch {
  process.exit(0);
}

function repoRoot(dir) {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

const tool = payload.tool_name;
const cwd = payload.cwd ?? process.cwd();
const filePath = payload.tool_input?.file_path;
const startDir = filePath ? path.dirname(path.resolve(cwd, filePath)) : cwd;
const ROOT =
  repoRoot(startDir) ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const checker = path.join(ROOT, 'scripts', 'check-tokens.mjs');
if (!existsSync(checker)) process.exit(0);

const { checkFiles, format, isChecked } = await import(pathToFileURL(checker).href);

function changedFiles() {
  const git = (...args) =>
    execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    return [
      ...git('diff', '--name-only', 'HEAD', '--', 'src').split('\n'),
      ...git('ls-files', '--others', '--exclude-standard', '--', 'src').split('\n'),
    ].filter(Boolean);
  } catch {
    return [];
  }
}

const files = tool === 'Bash' ? changedFiles() : filePath ? [path.resolve(cwd, filePath)] : [];
const targets = files.filter(isChecked);
if (!targets.length) process.exit(0);

const { problems } = await checkFiles(targets);
if (!problems.length) process.exit(0);

process.stderr.write(
  `Solo tokens (AGENTS.md, regla 2): hay ${problems.length} color(es) o medida(s) escritos a mano.\n\n` +
    `${format(problems)}\n\n` +
    'Sustitúyelos por el token de src/tokens/tokens.css (un rol --color-* para los colores). ' +
    'Si el token no existe, para y pregunta al usuario: primero tiene que existir en Figma. ' +
    'No desactives la comprobación ni edites su configuración.\n',
);
process.exit(2);
