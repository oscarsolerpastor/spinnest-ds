#!/usr/bin/env node
/*
 * Hook PreToolUse del subagente accessibility-auditor (solo se ejecuta
 * mientras el auditor está activo; se declara en su frontmatter).
 *
 * El auditor no escribe: no tiene Edit ni Write, y su Bash solo puede
 * ejecutar las comprobaciones de esta lista blanca. Cualquier otro comando,
 * o uno permitido encadenado o redirigido, se rechaza con código 2 y
 * Claude Code devuelve el motivo al auditor.
 *
 * Falla cerrado: si la entrada no se puede leer, se rechaza.
 */

let input = '';
for await (const chunk of process.stdin) input += chunk;

function deny(reason) {
  process.stderr.write(
    `Auditor de accesibilidad: comando rechazado. ${reason}\n` +
      'El auditor es de solo lectura. Comandos permitidos (uno por llamada, sin encadenar ni redirigir):\n' +
      '  npx storybook tools test run src/components/<Nombre>/<Nombre>.stories.tsx\n' +
      '  npx tsc -b --noEmit\n' +
      '  node .claude/skills/figma-to-code/scripts/auditar-tokens.mjs src/components/<Nombre>\n' +
      '  npm run lint:tokens\n' +
      '  git status | git diff | git log | git show (sin --output, --ext-diff ni --no-index)\n' +
      'Si necesitas otra cosa, decláralo en el informe como «no se pudo verificar».\n',
  );
  process.exit(2);
}

let payload;
try {
  payload = JSON.parse(input);
} catch {
  deny('No se pudo leer la entrada del hook.');
}

if (payload.tool_name !== 'Bash') process.exit(0);

const command = String(payload.tool_input?.command ?? '').trim();
if (!command) deny('Comando vacío.');

// Nada de encadenar, redirigir, sustituir, expandir variables ni varias líneas.
if (/[;&|<>`$\n\r\\]/.test(command)) {
  deny('No se permiten ; & | < > ` $ \\ ni saltos de línea.');
}

const tokens = command.split(/\s+/);
const safeArg = /^[A-Za-z0-9_@~^:.,/=+-]+$/;
if (!tokens.every((t) => safeArg.test(t))) deny('El comando tiene caracteres no permitidos.');
if (tokens.some((t) => t.split('/').includes('..'))) deny('No se permiten rutas con «..».');

const componentPath = /^src\/components\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_.-]+)*\/?$/;
const rest = (n) => tokens.slice(n);

const rules = [
  // npx storybook tools test run <archivos de src/components>
  () =>
    command.startsWith('npx storybook tools test run ') &&
    rest(5).length > 0 &&
    rest(5).every((t) => componentPath.test(t)),
  // Tipos, sin escribir .tsbuildinfo ni salida.
  () => command === 'npx tsc -b --noEmit',
  // Auditoría de tokens de un componente.
  () =>
    tokens.length === 3 &&
    tokens[0] === 'node' &&
    tokens[1] === '.claude/skills/figma-to-code/scripts/auditar-tokens.mjs' &&
    componentPath.test(tokens[2]),
  () => command === 'npm run lint:tokens',
  // git de solo lectura.
  () =>
    tokens[0] === 'git' &&
    ['status', 'diff', 'log', 'show'].includes(tokens[1]) &&
    rest(2).every((t) => !/^--(output|ext-diff|no-index)/.test(t)),
];

if (!rules.some((ok) => ok())) deny(`«${command}» no está en la lista blanca.`);

process.exit(0);
