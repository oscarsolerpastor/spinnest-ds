// Pruebas de `npx spinnest-ds agents` (bin/spinnest-ds.mjs) sobre una app temporal que
// tiene el paquete en node_modules, como la tendría una app real. Necesitan dist/docs y
// skills/ (npm run build:lib); se ejecutan en `npm run check:lib`.
//
//   node --test scripts/spinnest-ds-cli.test.mjs

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const skill = readFileSync(path.join(root, 'skills/spinnest-ds/SKILL.md'), 'utf8');

let app;

beforeEach(() => {
  app = mkdtempSync(path.join(tmpdir(), 'spinnest-ds-app-'));
  const scope = path.join(app, 'node_modules', pkg.name.split('/')[0]);
  mkdirSync(scope, { recursive: true });
  symlinkSync(root, path.join(scope, pkg.name.split('/')[1]), 'dir');
  // Como lo deja npm: un enlace en node_modules/.bin al bin del paquete.
  mkdirSync(path.join(app, 'node_modules/.bin'));
  symlinkSync(path.join(root, 'bin/spinnest-ds.mjs'), path.join(app, 'node_modules/.bin/spinnest-ds'));
});

afterEach(() => rmSync(app, { recursive: true, force: true }));

/** Ejecuta el comando como lo haría npx, desde la raíz de la app. */
function cli(...args) {
  const result = spawnSync(process.execPath, [path.join(app, 'node_modules/.bin/spinnest-ds'), ...args], { cwd: app, encoding: 'utf8' });
  return { code: result.status, out: result.stdout + result.stderr };
}

const file = (name) => readFileSync(path.join(app, name), 'utf8');
const put = (name, content) => {
  mkdirSync(path.dirname(path.join(app, name)), { recursive: true });
  writeFileSync(path.join(app, name), content);
};

test('en una app sin nada, crea AGENTS.md con el bloque y CLAUDE.md que lo importa', () => {
  assert.equal(cli('agents').code, 0);
  const agents = file('AGENTS.md');
  assert.match(agents, new RegExp(`^<!-- BEGIN:spinnest-ds ${pkg.version.replaceAll('.', '\\.')} -->`));
  assert.match(agents, /<!-- END:spinnest-ds -->\n$/);
  assert.ok(agents.includes(`|root: ./node_modules/${pkg.name}/dist/docs`), 'apunta a la ruta de node_modules');
  assert.match(agents, /^\|components\/Button\.md:Button$/m);
  assert.match(agents, /^\|components\/Navigation\.md:NavItem,Counter,Header,Footer$/m);
  assert.match(agents, /^\|router\.md:RouterProvider,isExternalHref,withExternalHrefs$/m);
  assert.match(agents, /^\|foundations:\{.*color\.md.*\}$/m);
  assert.equal(file('CLAUDE.md'), '@AGENTS.md\n');
  assert.equal(cli('agents', '--check').code, 0);
});

test('el bloque pide abrir una issue en el repositorio del paquete y apunta a feedback.md', () => {
  cli('agents');
  const block = file('AGENTS.md');
  const feedback = `node_modules/${pkg.name}/dist/docs/feedback.md`;
  assert.ok(block.includes(`## Feedback sobre ${pkg.name}`));
  assert.ok(block.includes('abre una issue en `oscarsolerpastor/spinnest-ds`'));
  assert.ok(block.includes(`\`${feedback}\``), 'da la ruta de feedback.md');
  assert.match(block, /El repositorio es \*\*público\*\*/);
  assert.match(file(feedback), /gh issue create --repo oscarsolerpastor\/spinnest-ds /);
});

test('--check falla si al bloque le falta el apartado de feedback; sin --check lo añade', () => {
  cli('agents');
  const full = file('AGENTS.md');
  put('AGENTS.md', full.replace(/## Feedback sobre[\s\S]*?(?=<!-- END)/, ''));
  assert.notEqual(file('AGENTS.md'), full);
  assert.equal(cli('agents', '--check').code, 1);

  cli('agents');
  assert.equal(file('AGENTS.md'), full);
});

test('conserva lo que hay fuera del bloque y no cambia nada al repetirse', () => {
  put('AGENTS.md', '# Mi app\n\nReglas de la app.\n');
  put('CLAUDE.md', '# Claude\n\n@AGENTS.md\n');
  cli('agents');
  const first = file('AGENTS.md');
  assert.ok(first.startsWith('# Mi app\n\nReglas de la app.\n\n<!-- BEGIN:spinnest-ds'));

  put('AGENTS.md', `${first}\n## Después\n\nMás reglas.\n`);
  const withAfter = file('AGENTS.md');
  const second = cli('agents');
  assert.match(second.out, /el bloque ya está al día/);
  assert.equal(file('AGENTS.md'), withAfter, 'segunda ejecución idempotente');
  assert.equal(file('CLAUDE.md'), '# Claude\n\n@AGENTS.md\n', 'CLAUDE.md que ya importa AGENTS.md no se toca');
  assert.equal((file('AGENTS.md').match(/BEGIN:spinnest-ds/g) ?? []).length, 1);
});

test('--check falla con un bloque de otra versión y no cambia nada; sin --check lo actualiza', () => {
  cli('agents');
  const stale = file('AGENTS.md').replace(`BEGIN:spinnest-ds ${pkg.version}`, 'BEGIN:spinnest-ds 0.0.1').replace(/^\|components\/Button\.md:Button\n/m, '');
  put('AGENTS.md', stale);

  const checked = cli('agents', '--check');
  assert.equal(checked.code, 1);
  assert.match(checked.out, new RegExp(`versión 0\\.0\\.1 y está instalada la ${pkg.version.replaceAll('.', '\\.')}`));
  assert.equal(file('AGENTS.md'), stale, '--check no escribe');

  assert.equal(cli('agents').code, 0);
  assert.match(file('AGENTS.md'), /^\|components\/Button\.md:Button$/m);
  assert.equal(cli('agents', '--check').code, 0);
});

test('--check falla si el bloque se ha editado a mano aunque la versión coincida', () => {
  cli('agents');
  put('AGENTS.md', file('AGENTS.md').replace('|components/Button.md:Button\n', ''));
  const checked = cli('agents', '--check');
  assert.equal(checked.code, 1);
  assert.match(checked.out, /no coincide con la documentación instalada/);
});

test('--check falla sin bloque y si CLAUDE.md no importa AGENTS.md; sin --check lo arregla', () => {
  put('AGENTS.md', '# Mi app\n');
  put('CLAUDE.md', '# Claude\n');
  const checked = cli('agents', '--check');
  assert.equal(checked.code, 1);
  assert.match(checked.out, /AGENTS\.md no tiene el bloque/);
  assert.match(checked.out, /CLAUDE\.md no importa AGENTS\.md/);

  cli('agents');
  assert.equal(file('CLAUDE.md'), '# Claude\n\n@AGENTS.md\n');
  assert.equal(cli('agents', '--check').code, 0);
});

test('detecta y actualiza las copias viejas de la skill en el proyecto', () => {
  cli('agents');
  const old = skill.replace(/version: \S+/, 'version: 0.0.1');
  put('.claude/skills/spinnest-ds/SKILL.md', old);
  put('.agents/skills/spinnest-ds/SKILL.md', skill);

  const checked = cli('agents', '--check');
  assert.equal(checked.code, 1);
  assert.match(checked.out, /\.claude\/skills\/spinnest-ds\/SKILL\.md es de la versión 0\.0\.1/);
  assert.doesNotMatch(checked.out, /\.agents\/skills/, 'la copia al día no se marca');

  const written = cli('agents');
  assert.match(written.out, /actualizada de 0\.0\.1 a /);
  assert.equal(file('.claude/skills/spinnest-ds/SKILL.md'), skill);
  assert.equal(cli('agents', '--check').code, 0);
});

test('sin subcomando o con uno desconocido, muestra el uso y falla', () => {
  for (const args of [[], ['otra'], ['agents', 'de-mas'], ['agents', '--nope']]) {
    const result = cli(...args);
    assert.equal(result.code, 1, args.join(' '));
    assert.match(result.out, /Uso: npx spinnest-ds agents/);
  }
  assert.equal(cli('--help').code, 0);
});
