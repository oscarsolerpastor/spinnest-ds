#!/usr/bin/env node
/*
 * Arregla los .d.ts que genera `tsc -p tsconfig.lib.json` en dist/:
 * 1. Quita los `import './X.css';`: el CSS se publica en dist/styles.css y en los
 *    tipos no existe, así que rompe la resolución de quien los lee.
 * 2. Completa las rutas relativas (`./Button` → `./Button.js`, `./components` →
 *    `./components/index.js`) para que los tipos resuelvan también con
 *    moduleResolution node16/nodenext, no solo con bundler.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const CSS_IMPORT_RE = /^import\s+['"][^'"]+\.css['"];?\r?\n/gm;
const RELATIVE_RE = /(\bfrom\s+|\bimport\s*\(\s*)(['"])(\.{1,2}\/[^'"]*)\2/g;

function resolveSpecifier(dir, specifier) {
  if (/\.(js|mjs|cjs|json)$/.test(specifier)) return specifier;
  const target = path.join(dir, specifier);
  if (existsSync(`${target}.d.ts`)) return `${specifier}.js`;
  if (existsSync(target) && statSync(target).isDirectory() && existsSync(path.join(target, 'index.d.ts'))) {
    return `${specifier}/index.js`;
  }
  throw new Error(`No encuentro los tipos de "${specifier}" desde ${dir}`);
}

function fix(file) {
  const dir = path.dirname(file);
  const source = readFileSync(file, 'utf8');
  const fixed = source
    .replace(CSS_IMPORT_RE, '')
    .replace(RELATIVE_RE, (_, prefix, quote, specifier) => `${prefix}${quote}${resolveSpecifier(dir, specifier)}${quote}`);
  if (fixed !== source) writeFileSync(file, fixed);
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (file.endsWith('.d.ts')) fix(file);
  }
}

walk(path.resolve(process.argv[2] ?? 'dist'));
