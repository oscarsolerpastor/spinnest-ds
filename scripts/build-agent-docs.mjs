// Genera dist/docs: la documentación de los componentes en Markdown, para los agentes
// de las apps que instalan el paquete. No se escribe a mano: sale de los mismos MDX,
// JSDoc y stories que Storybook, a través de los manifiestos de `storybook build`
// (manifests/components.json y manifests/docs.json), y de src/tokens/tokens.ts.
//
// Uso: node scripts/build-agent-docs.mjs [--storybook <dir>] [--out <dir>]
// (npm run build:agent-docs construye antes Storybook en node_modules/.cache).
//
// Falla si un MDX usa un bloque que no sabe convertir: así nada se pierde en silencio.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as tokens from '../src/tokens/tokens.ts';

const root = path.resolve(import.meta.dirname, '..');
const { values: args } = parseArgs({
  options: {
    storybook: { type: 'string', default: 'node_modules/.cache/spinnest-ds/storybook' },
    out: { type: 'string', default: 'dist/docs' },
    skills: { type: 'string', default: 'skills' },
  },
});
const storybookDir = path.resolve(root, args.storybook);
const outDir = path.resolve(root, args.out);
const skillsDir = path.resolve(root, args.skills);
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

/** Versión del formato de manifest.json. Súbela si cambia de forma incompatible. */
const MANIFEST_SCHEMA_VERSION = 1;

// ---------------------------------------------------------------------------
// Manifiestos de Storybook. Su formato no es una API pública: todo lo que se
// lee de ellos pasa por aquí, y si cambia, falla aquí con un mensaje claro.

const manifestsDir = path.join(storybookDir, 'manifests');
const jsonCache = new Map();

function readJson(file) {
  if (!jsonCache.has(file)) {
    try {
      jsonCache.set(file, JSON.parse(readFileSync(file, 'utf8')));
    } catch (error) {
      fail(`No se puede leer ${path.relative(root, file)}. ¿Se ha ejecutado storybook build? (${error.message})`);
    }
  }
  return jsonCache.get(file);
}

/** Resuelve un `{ $ref: "archivo.json#/ruta" }` del manifiesto (relativo a `baseDir`). */
function deref(value, baseDir) {
  if (!value || typeof value !== 'object' || typeof value.$ref !== 'string') return value;
  const [file, pointer = ''] = value.$ref.split('#');
  let node = readJson(path.resolve(baseDir, file));
  for (const part of pointer.split('/').filter(Boolean)) {
    node = node?.[decodeURIComponent(part.replace(/~1/g, '/').replace(/~0/g, '~'))];
  }
  if (node === undefined) fail(`Referencia rota en el manifiesto de Storybook: ${value.$ref}`);
  return node;
}

function loadStorybook() {
  const componentsManifest = readJson(path.join(manifestsDir, 'components.json'));
  const docsManifest = readJson(path.join(manifestsDir, 'docs.json'));
  if (componentsManifest.v !== 1 || docsManifest.v !== 1) {
    fail(
      `El formato de los manifiestos de Storybook ha cambiado (components v${componentsManifest.v}, docs v${docsManifest.v}; ` +
        'este script entiende v1). Revisa scripts/build-agent-docs.mjs.',
    );
  }

  /** Componentes con stories, indexados por la ruta de su archivo de stories. */
  const byStoriesPath = new Map();
  /** Páginas MDX, indexadas por su ruta. */
  const pages = new Map();

  const addPage = (doc) => {
    const mdx = deref(doc.mdx, manifestsDir);
    if (!mdx?.path || typeof mdx.content !== 'string') fail(`Página de docs sin MDX en el manifiesto: ${doc.id}`);
    pages.set(normalize(mdx.path), { id: doc.id, title: mdx.title ?? doc.title, path: normalize(mdx.path), content: mdx.content });
  };

  for (const entry of Object.values(componentsManifest.components)) {
    const docgen = deref(entry.docgen, manifestsDir);
    const storyDocs = deref(entry.stories, manifestsDir);
    if (!storyDocs?.path) fail(`Componente sin archivo de stories en el manifiesto: ${entry.id}`);
    const meta = docgen?.reactComponentMeta;
    byStoriesPath.set(normalize(storyDocs.path), {
      id: entry.id,
      name: entry.name,
      description: entry.description ?? '',
      sourcePath: meta?.filePath ? normalize(meta.filePath) : null,
      props: meta?.props ?? null,
      importLine: storyDocs.import ?? '',
      stories: Object.values(storyDocs.stories ?? {}),
    });
    for (const doc of Object.values(entry.docs ?? {})) addPage(doc);
  }
  for (const doc of Object.values(docsManifest.docs)) addPage(doc);

  return { byStoriesPath, pages };
}

// ---------------------------------------------------------------------------
// Utilidades

function fail(message) {
  console.error(`build-agent-docs: ${message}`);
  process.exit(1);
}

/** Ruta relativa a la raíz del repo, con / y sin ./ delante. */
function normalize(p) {
  return path.posix.normalize(p.replaceAll('\\', '/')).replace(/^\.\//, '');
}

const cell = (text) => String(text ?? '').replace(/\s*\n\s*/g, ' ').replaceAll('|', '\\|').trim();
const table = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');
const code = (text) => (text ? `\`${text}\`` : '—');

/** Igual que Storybook: `AllVariants` → `all-variants`. */
function storyIdFromExport(exportName) {
  return exportName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-zA-Z])([0-9])/g, '$1 $2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** El código de una story, listo para copiar en una app (sin los mocks de Storybook). */
function cleanSnippet(snippet) {
  return snippet.replace(/\bfn\(\)/g, '() => {}').trim();
}

/** Nombres que exporta un componente, según la línea de import de sus stories. */
function exportedNames(importLine) {
  const match = importLine.match(/import\s*\{([^}]*)\}\s*from\s*['"]@oscarsolerpastor\/spinnest-ds['"]/);
  return match ? match[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

// ---------------------------------------------------------------------------
// Props

function splitProps(props, component) {
  const own = [];
  const inherited = new Map();
  for (const prop of Object.values(props ?? {})) {
    const file = prop.parent?.fileName ?? prop.declarations?.[0]?.fileName ?? '';
    if (file.startsWith('src/')) own.push(prop);
    else {
      const from = prop.parent?.name ?? 'otras';
      if (!inherited.has(from)) inherited.set(from, []);
      inherited.get(from).push(prop.name);
    }
  }
  if (!own.length && !inherited.size) fail(`Sin props en el manifiesto para ${component.name}`);
  return { own, inherited };
}

/**
 * Valor por defecto de una prop. Si el JSDoc dice «Por defecto, `x`», manda el JSDoc: el docgen
 * evalúa los valores que dependen de otra prop (`startValue = minValue` sale como `0`).
 */
function defaultOf(prop) {
  return prop.description?.match(/Por defecto,?\s*`([^`]+)`/i)?.[1] ?? prop.defaultValue?.value ?? null;
}

function propsMarkdown(component) {
  const { own, inherited } = splitProps(component.props, component);
  const rows = own.map((p) => [
    code(p.name),
    code(p.type?.raw ?? p.type?.name),
    p.required ? 'sí' : 'no',
    code(defaultOf(p)),
    p.description ?? '',
  ]);
  const parts = [`#### Props de \`${component.name}\``, '', own.length ? table(['Prop', 'Tipo', 'Obligatoria', 'Por defecto', 'Descripción'], rows) : 'Sin props propias.'];
  const sources = [...inherited.entries()].sort((a, b) => b[1].length - a[1].length);
  if (sources.length) {
    const names = sources.flatMap(([, list]) => list).sort();
    parts.push(
      '',
      `Además acepta ${names.length} props heredadas (${sources.map(([from]) => `\`${from}\``).join(', ')}): ${names.map(code).join(', ')}.`,
    );
  }
  return parts.join('\n');
}

function propsData(component) {
  const { own, inherited } = splitProps(component.props, component);
  return {
    props: own.map((p) => ({
      name: p.name,
      type: p.type?.raw ?? p.type?.name ?? null,
      required: Boolean(p.required),
      default: defaultOf(p),
      description: p.description ?? '',
    })),
    inheritedProps: [...inherited.values()].flat().sort(),
  };
}

// ---------------------------------------------------------------------------
// Bloques de los fundamentos: las mismas tablas que dibuja src/foundations/Foundations.tsx

const foundationBlocks = {
  PaletteGrid: () =>
    table(['Color', 'Variable', 'Hex'], tokens.palette.map((t) => [t.name, code(`var(--${t.name})`), t.hex])) +
    '\n\nLos componentes no usan la paleta directamente: usan un rol (`--color-*`).',
  RoleGroups: (attrs) =>
    tokens.roleGroups
      .filter((g) => !attrs.only || g.name === attrs.only)
      .map(
        (g) =>
          `#### ${g.name}\n\n` +
          table(['Rol en Figma', 'Variable', 'Paleta', 'Uso'], g.roles.map((r) => [code(r.figma), code(`var(${r.variable})`), r.palette, r.usage])),
      )
      .join('\n\n'),
  ContrastTable: () =>
    table(
      ['Rol', 'Paleta', 'Contraste', 'AA'],
      tokens.roleGroups.flatMap((g) => g.roles).map((r) => [code(r.figma), r.palette, r.contrast ?? '—', r.passesAA ? 'Cumple' : 'Revisar']),
    ),
  TypeScale: () =>
    table(
      ['Estilo', 'Peso', 'Tamaño', 'Interlineado', 'Uso', 'Ejemplo'],
      tokens.textStyles.map((s) => [
        s.name,
        `${s.weight} (${code(`var(--font-weight-${s.weight.toLowerCase()})`)})`,
        `${code(`var(${s.sizeVariable})`)} · ${s.size} px`,
        `${s.lineHeight} px`,
        [s.usage, s.note].filter(Boolean).join(' '),
        `«${s.sample}»`,
      ]),
    ),
  FontSizeTable: () =>
    table(
      ['Variable', 'Tamaño', 'Estilos que la usan'],
      tokens.fontSizes.map((f) => [
        code(`var(${f.variable})`),
        `${f.px} px`,
        tokens.textStyles.filter((s) => s.sizeVariable === f.variable).map((s) => s.name).join(', '),
      ]),
    ) +
    '\n\n' +
    table(['Interlineado en Figma', 'Variable', 'Valor', 'Uso'], tokens.lineHeights.map((l) => [code(l.figma), code(`var(${l.variable})`), `${l.px} px`, l.usage])),
  SpaceScale: () => table(['Token en Figma', 'Variable', 'Valor'], tokens.spaces.map((s) => [code(s.figma), code(`var(${s.variable})`), `${s.px} px`])),
  RadiusScale: () => table(['Token en Figma', 'Variable', 'Valor', 'Uso'], tokens.radii.map((r) => [code(r.figma), code(`var(${r.variable})`), r.value, r.usage])),
  ShapeTokens: () =>
    table(['Token en Figma', 'Variable', 'Valor', 'Uso'], tokens.shapeTokens.map((t) => [code(t.figma), code(`var(${t.variable})`), t.value, t.usage])) +
    '\n\n' +
    table(
      ['Punto de corte', 'Variable', 'Valor', 'Uso'],
      Object.values(tokens.breakpoints).map((b) => [code(b.figma), code(`var(${b.variable})`), `${b.px} px (min-width)`, b.usage]),
    ),
  // Demostraciones visuales: el texto que las rodea ya explica el token; aquí no aportan nada.
  FocusDemo: () => '',
  TargetDemo: () => '',
  ElevationDemo: () => '`var(--elevation-image)`: una sola sombra, para la portada de un álbum. El resto de superficies se separan con color, no con sombra.',
};

// ---------------------------------------------------------------------------
// MDX → Markdown

const FENCE = /^\s*(```|~~~)/;

/** Atributos de una etiqueta JSX en una línea: `of={Stories.Primary}`, `only="Fondos"`. */
function parseAttrs(source) {
  const attrs = {};
  for (const m of source.matchAll(/(\w+)=(?:\{([^}]*)\}|"([^"]*)"|'([^']*)')/g)) attrs[m[1]] = (m[2] ?? m[3] ?? m[4]).trim();
  return attrs;
}

function convertPage(page, sb) {
  const pageDir = path.posix.dirname(page.path);
  /** `Stories` → componente de ese archivo de stories. */
  const storyImports = new Map();
  /** Componentes de la página, en el orden en que aparecen. */
  const components = [];
  const propsShown = new Set();
  const out = [];
  let inFence = false;
  let inImport = false;
  let inComment = false;

  const componentFor = (alias) => {
    const component = storyImports.get(alias);
    if (!component) fail(`${page.path}: \`${alias}\` no es un import de stories conocido`);
    return component;
  };
  const registerComponent = (c) => {
    if (!components.includes(c)) components.push(c);
    return c;
  };

  for (const line of page.content.split('\n')) {
    if (FENCE.test(line)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }
    if (inComment) {
      if (line.includes('*/}')) inComment = false;
      continue;
    }
    if (/^\s*\{\/\*/.test(line)) {
      if (!line.includes('*/}')) inComment = true;
      continue;
    }

    // Imports del MDX: se quitan, pero se recuerda qué archivo de stories es cada alias.
    if (inImport || /^import\s/.test(line)) {
      const storiesImport = line.match(/import\s+\*\s+as\s+(\w+)\s+from\s+['"](.+)['"]/);
      if (storiesImport) {
        const target = normalize(path.posix.join(pageDir, storiesImport[2]));
        const component = [...sb.byStoriesPath.entries()].find(([p]) => p.replace(/\.[jt]sx?$/, '') === target)?.[1];
        if (!component) fail(`${page.path}: no hay stories en el manifiesto para ${storiesImport[2]}`);
        storyImports.set(storiesImport[1], component);
      }
      inImport = !/;\s*$|\sfrom\s+['"]/.test(line);
      continue;
    }

    const tag = line.match(/^\s*<([A-Z]\w*)\b(.*?)\/>\s*$/);
    if (!tag) {
      if (/^\s*<[A-Z]/.test(line)) fail(`${page.path}: no sé convertir esta línea a Markdown: ${line.trim()}`);
      out.push(line);
      continue;
    }

    const [, name, rest] = tag;
    const attrs = parseAttrs(rest);
    if (name === 'Meta') continue;

    if (name === 'Canvas') {
      const [alias, exportName] = (attrs.of ?? '').split('.');
      if (!exportName) fail(`${page.path}: <Canvas> sin story: ${line.trim()}`);
      const component = registerComponent(componentFor(alias));
      const story =
        component.stories.find((s) => s.id === `${component.id}--${storyIdFromExport(exportName)}`) ??
        component.stories.find((s) => squash(s.name) === squash(exportName));
      if (!story?.snippet) fail(`${page.path}: no hay código para la story ${attrs.of}`);
      out.push(`\`\`\`tsx\n${cleanSnippet(story.snippet)}\n\`\`\``);
      continue;
    }

    if (name === 'Controls' || name === 'ArgTypes') {
      const alias = (attrs.of ?? '').split('.')[0];
      const component = registerComponent(componentFor(alias));
      if (!propsShown.has(component)) {
        propsShown.add(component);
        out.push(propsMarkdown(component));
      }
      continue;
    }

    if (foundationBlocks[name]) {
      out.push(foundationBlocks[name](attrs));
      continue;
    }

    fail(`${page.path}: el bloque <${name}> no tiene conversión a Markdown. Añádela en scripts/build-agent-docs.mjs.`);
  }

  // Componentes importados pero sin bloque en la página: también son de ella.
  for (const component of storyImports.values()) registerComponent(component);
  // Props que la página no mostró: se añaden al final para que ninguna se pierda.
  const missing = components.filter((c) => c.props && !propsShown.has(c));
  if (missing.length) out.push('', '## Props', '', ...missing.flatMap((c) => [propsMarkdown(c), '']));

  return { markdown: tidy(out.join('\n')), components };
}

/** Quita líneas en blanco de más y deja un salto de línea final. */
function tidy(text) {
  return text.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/** Lee el título, la línea de estado y el enlace a Figma de la cabecera de una página. */
function pageHeader(markdown) {
  const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? null;
  const statusLine = markdown.match(/^`([^`]+)`\s*·\s*\[[^\]]*Figma[^\]]*\]\(([^)]+)\)/m);
  const lead = markdown
    .split('\n\n')
    .map((b) => b.trim())
    .find((b) => b && !b.startsWith('#') && !b.startsWith('`') && !b.startsWith('>') && !b.startsWith('|'));
  return { title, status: statusLine?.[1] ?? null, figma: statusLine?.[2] ?? null, lead: lead?.replace(/\s*\n\s*/g, ' ') ?? '' };
}

/** Añade, tras la cabecera, cómo se importa: es lo primero que necesita quien va a usarlo. */
function withImport(markdown, components) {
  const names = [...new Set(components.flatMap((c) => exportedNames(c.importLine)))];
  if (!names.length) return markdown;
  const block = `\`\`\`tsx\nimport { ${names.join(', ')} } from '${pkg.name}';\n\`\`\`\n\nEstilos: importa una vez \`${pkg.name}/styles.css\` en la entrada de la app (ver [AGENTS.md](../AGENTS.md)).`;
  const lines = markdown.split('\n');
  let at = lines.findIndex((l) => /^#\s/.test(l));
  if (at === -1) return `${block}\n\n${markdown}`;
  // Tras el título y, si la hay, la línea de estado.
  if (/^\s*$/.test(lines[at + 1] ?? '') && /^`[^`]+`\s*·/.test(lines[at + 2] ?? '')) at += 2;
  lines.splice(at + 1, 0, '', block);
  return tidy(lines.join('\n'));
}

/** Página para un componente con stories pero sin MDX propio. */
function autoPage(component) {
  const parts = [`# ${component.name}`, '', component.description || '', '', '## Ejemplos', ''];
  for (const story of component.stories) {
    if (story.snippet) parts.push(`### ${story.name}`, '', `\`\`\`tsx\n${cleanSnippet(story.snippet)}\n\`\`\``, '');
  }
  if (component.props) parts.push('## Props', '', propsMarkdown(component));
  return tidy(parts.join('\n'));
}

/**
 * Componentes que se exportan como un objeto de componentes (`export const Icon = { Heart, Menu }`):
 * Storybook no saca sus props, así que se leen del código fuente, con el JSDoc de cada miembro.
 */
function namespaceComponent(component) {
  const file = path.join(root, 'src/components', component.name, `${component.name}.tsx`);
  let source;
  try {
    source = readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  const members = source.match(new RegExp(`export const ${component.name} = \\{([^}]*)\\}`))?.[1];
  if (!members) return null;
  const header = source.match(/\/\*\n([\s\S]*?)\*\//)?.[1]?.replace(/^\s*\* ?/gm, '').trim() ?? '';
  const list = members.split(',').map((m) => m.trim()).filter(Boolean).map((name) => ({
    name,
    doc: source.match(new RegExp(`/\\*\\*\\s*(.*?)\\s*\\*/\\s*\\n\\s*function ${name}\\b`))?.[1] ?? '',
  }));
  const markdown = tidy(
    [
      `# ${component.name}`,
      '',
      header.replace(/\s*\n\s*/g, ' '),
      '',
      `Se usa como \`<${component.name}.${list[0].name} />\`. No lleva props: el tamaño lo da \`--icon-size\` y el color es el del texto (\`currentColor\`). Es decorativo (\`aria-hidden\`): el nombre accesible lo pone el control que lo contiene.`,
      '',
      table(['Uso', 'Descripción'], list.map((m) => [code(`<${component.name}.${m.name} />`), m.doc])),
    ].join('\n'),
  );
  return {
    markdown,
    component: { ...component, description: header.split('\n')[0], importLine: `import { ${component.name} } from '${pkg.name}';`, members: list.map((m) => m.name) },
  };
}

/**
 * Página de las utilidades que no son componentes (hoy, src/router): sale del JSDoc
 * de cada función exportada, como las props de los componentes salen del suyo.
 */
function utilitiesPage(sourcePath, title) {
  const source = readFileSync(path.join(root, sourcePath), 'utf8');
  const lines = source.split('\n');
  const intro = lines
    .slice(0, lines.findIndex((l) => !l.startsWith('//')))
    .map((l) => l.replace(/^\/\/\s?/, ''))
    .join(' ')
    .trim();
  const reexports = [...source.matchAll(/^export \{([^}]*)\};?$/gm)].flatMap((m) => m[1].split(',').map((n) => n.trim()).filter(Boolean));
  const functions = [...source.matchAll(/\/\*\*([\s\S]*?)\*\/\s*\nexport function (\w+)(\([^)]*\)[^{]*)\{/g)].map(([, doc, name, signature]) => {
    const lines = doc.split('\n').map((l) => l.replace(/^\s*\*\s?/, ''));
    const exampleAt = lines.findIndex((l) => l.startsWith('@example'));
    const text = (exampleAt === -1 ? lines : lines.slice(0, exampleAt)).join('\n').trim();
    const example = exampleAt === -1 ? '' : lines.slice(exampleAt + 1).join('\n').trim();
    return { name, signature: signature.trim(), text, example };
  });
  const names = [...reexports, ...functions.map((f) => f.name)];
  const parts = [
    `# ${title}`,
    '',
    `\`\`\`tsx\nimport { ${names.join(', ')} } from '${pkg.name}';\n\`\`\``,
    '',
    intro,
    '',
    ...reexports.map((n) => `- \`${n}\`: el de react-aria-components, reexportado. Cómo configurarlo: [Link](components/Link.md).`),
    '',
  ];
  for (const f of functions) {
    parts.push(`## \`${f.name}\``, '', `\`\`\`ts\nfunction ${f.name}${f.signature}\n\`\`\``, '', f.text, '');
    if (f.example) parts.push(`\`\`\`tsx\n${f.example}\n\`\`\``, '');
  }
  return { markdown: tidy(parts.join('\n')), names, lead: intro.split('. ')[0] + '.' };
}

// ---------------------------------------------------------------------------
// Generación

const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function build() {
  const sb = loadStorybook();
  const files = new Map();
  const componentDocs = [];
  const foundationDocs = [];
  const documented = new Set();

  for (const page of [...sb.pages.values()].sort((a, b) => a.path.localeCompare(b.path))) {
    const { markdown, components } = convertPage(page, sb);
    const header = pageHeader(markdown);
    if (page.path.startsWith('src/components/')) {
      const name = header.title ?? path.posix.basename(page.path, '.mdx');
      const file = `components/${name}.md`;
      files.set(file, withImport(markdown, components));
      components.forEach((c) => documented.add(c));
      componentDocs.push({ name, file, header, components, source: page.path });
    } else {
      const title = page.title?.split('/').pop() ?? header.title;
      const file = `foundations/${slug(title)}.md`;
      files.set(file, markdown);
      foundationDocs.push({ title, file, header });
    }
  }

  // Componentes exportados sin página MDX: su página sale del JSDoc, las props y las stories.
  for (const component of sb.byStoriesPath.values()) {
    if (documented.has(component) || !component.id.startsWith('components-')) continue;
    const file = `components/${component.name}.md`;
    if (!component.props) {
      const ns = namespaceComponent(component);
      if (!ns) fail(`${component.name}: Storybook no detecta el componente (¿falta \`component\` en el meta de sus stories?) y no tiene página MDX.`);
      files.set(file, withImport(ns.markdown, [ns.component]));
      componentDocs.push({ name: component.name, file, header: { ...pageHeader(ns.markdown), lead: ns.component.description }, components: [ns.component] });
      continue;
    }
    const markdown = autoPage(component);
    files.set(file, withImport(markdown, [component]));
    componentDocs.push({ name: component.name, file, header: { ...pageHeader(markdown), lead: component.description }, components: [component] });
  }
  componentDocs.sort((a, b) => a.name.localeCompare(b.name));

  const router = utilitiesPage('src/router/index.ts', 'Router');
  files.set('router.md', router.markdown);

  // manifest.json: formato propio y estable para herramientas. No depende del de Storybook.
  const manifest = {
    $schema: './manifest.schema.json',
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    package: pkg.name,
    version: pkg.version,
    entry: 'AGENTS.md',
    styles: [`${pkg.name}/styles.css`, `${pkg.name}/base.css`, `${pkg.name}/tokens.css`],
    components: componentDocs.flatMap((doc) =>
      doc.components.map((c) => ({
        name: c.name,
        import: `import { ${c.name} } from '${pkg.name}';`,
        description: c.description,
        docs: doc.file,
        source: doc.source ?? null,
        status: doc.header.status,
        figma: doc.header.figma,
        examples: c.members ? [] : c.stories.filter((s) => s.snippet).map((s) => s.name),
        ...(c.members ? { props: [], inheritedProps: [], members: c.members } : propsData(c)),
      })),
    ),
    foundations: foundationDocs.map((d) => ({ title: d.title, docs: d.file })),
    utilities: router.names.map((name) => ({ name, import: `import { ${name} } from '${pkg.name}';`, docs: 'router.md' })),
    tokens: tokens.roleGroups
      .flatMap((g) => g.roles.map((r) => ({ name: r.variable, figma: r.figma, group: g.name, usage: r.usage })))
      .concat(
        tokens.spaces.map((s) => ({ name: s.variable, figma: s.figma, group: 'Espacio', usage: `${s.px} px` })),
        tokens.radii.map((r) => ({ name: r.variable, figma: r.figma, group: 'Radio', usage: r.usage })),
        tokens.shapeTokens.map((t) => ({ name: t.variable, figma: t.figma, group: 'Forma', usage: t.usage })),
        tokens.fontSizes.map((f) => ({ name: f.variable, figma: null, group: 'Tipografía', usage: `${f.px} px` })),
        tokens.lineHeights.map((l) => ({ name: l.variable, figma: l.figma, group: 'Tipografía', usage: l.usage })),
      ),
  };

  const indexLines = (prefix) => [
    ...componentDocs.map((d) => `- [${d.name}](${prefix}${d.file}): ${d.header.lead || d.components[0]?.description || ''}`),
  ];
  const foundationLines = (prefix) => foundationDocs.map((d) => `- [${d.title}](${prefix}${d.file}): ${d.header.lead}`);

  files.set(
    'AGENTS.md',
    tidy(`# ${pkg.name} ${pkg.version}: documentación para agentes

${pkg.description} Esta carpeta es la documentación de **esta versión** del paquete, generada desde los mismos MDX, props y stories que Storybook. Es la fuente de la verdad para usar el paquete: antes de escribir código con un componente, lee su página.

## Reglas

- Importa los componentes desde \`${pkg.name}\` y los estilos una vez en la entrada de la app: \`${pkg.name}/styles.css\` (tokens y componentes) y, si la app es de Spinnest, \`${pkg.name}/base.css\` (fuente y \`body\`). Para usar solo las variables CSS, \`${pkg.name}/tokens.css\`.
- Usa los componentes con sus props tal como están documentadas; no las inventes ni pases \`className\` o \`style\` si la página no lo dice.
- Los ejemplos salen de las stories de Storybook. Las clases \`*-stories__*\` que aparecen en algunos son solo de maquetación de Storybook: no existen en el paquete.
- En los estilos propios de la app usa solo tokens (\`var(--color-text-primary)\`, \`var(--space-4)\`…), nunca valores a mano, y roles (\`--color-*\`), no colores de la paleta. Lee [Introducción](foundations/introduccion.md).
- El sistema solo tiene modo oscuro.
- Requiere React 19.

## Componentes

${indexLines('').join('\n')}

## Utilidades

- [Router](router.md): ${router.lead} (${router.names.map((n) => `\`${n}\``).join(', ')})

## Fundamentos

${foundationLines('').join('\n')}

## Datos

- [manifest.json](manifest.json): componentes, props, ejemplos y tokens en JSON (\`schemaVersion\` ${MANIFEST_SCHEMA_VERSION}).
- [llms.txt](llms.txt): este índice en el formato llms.txt.

## Feedback

Si encuentras un bug, algo que falta o un hueco en esta documentación, abre una issue como explica [feedback.md](feedback.md).
`),
  );

  files.set('feedback.md', feedbackPage());

  files.set(
    'llms.txt',
    tidy(`# ${pkg.name}

> ${pkg.description} Documentación de la versión ${pkg.version}: componentes React accesibles sobre react-aria-components, solo con tokens CSS y solo en modo oscuro.

Lee [AGENTS.md](AGENTS.md) antes de usar el paquete: cómo importar los estilos y las reglas de uso.

## Componentes

${indexLines('').join('\n')}

## Utilidades

- [Router](router.md): ${router.lead}

## Fundamentos

${foundationLines('').join('\n')}

## Optional

- [manifest.json](manifest.json): los mismos datos en JSON.
- [feedback.md](feedback.md): cómo abrir una issue si encuentras un problema del paquete.
`),
  );

  files.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
  files.set('manifest.schema.json', JSON.stringify(manifestSchema(), null, 2) + '\n');

  rmSync(outDir, { recursive: true, force: true });
  for (const [file, content] of files) {
    const target = path.join(outDir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`build-agent-docs: ${files.size} archivos en ${path.relative(root, outDir)} (${componentDocs.length} páginas de componentes, ${foundationDocs.length} de fundamentos).`);

  // La skill (formato Agent Skills) se publica en skills/, donde la buscan TanStack Intent y `npx skills`.
  const skillFile = path.join(skillsDir, SKILL_NAME, 'SKILL.md');
  rmSync(path.join(skillsDir, SKILL_NAME), { recursive: true, force: true });
  mkdirSync(path.dirname(skillFile), { recursive: true });
  writeFileSync(skillFile, skillMarkdown(path.posix.relative(path.posix.dirname(normalize(path.relative(root, skillFile))), normalize(path.relative(root, outDir)))));
  console.log(`build-agent-docs: skill en ${path.relative(root, skillFile)}.`);
}

/**
 * Cómo avisa el agente de una app de un problema del paquete. El bloque de AGENTS.md de la app
 * (bin/spinnest-ds.mjs) dice cuándo hacerlo; aquí está el procedimiento.
 */
function feedbackPage() {
  const repo = pkg.repository.url.match(/github\.com\/(.+?)(?:\.git)?$/)[1];
  return tidy(`# Feedback: abrir una issue

Cómo avisar de un problema de \`${pkg.name}\` en [${repo}](https://github.com/${repo}/issues), para que entre en el roadmap. Vale para bugs, necesidades funcionales y huecos en la documentación.

## Límites

- **El repositorio es público.** No incluyas código, rutas, nombres internos, URLs privadas, capturas, secretos ni datos de la app o de sus usuarios. Escribe un ejemplo mínimo genérico, solo con el paquete.
- **Una vulnerabilidad de seguridad no va en una issue.** Cuéntasela a la persona con la que trabajas.
- Si \`gh\` no está instalado, no tiene sesión o no te dejan ejecutarlo, no busques otra vía: da a la persona el título y el texto de la issue.
- Abrir la issue no sustituye a tu tarea: termínala y no modifiques el paquete en \`node_modules\`.

## 1. Comprueba el problema

- Vuelve a leer la página del componente o del token: puede que ya esté resuelto o que sea así a propósito.
- Confirma que viene del paquete y no del código de la app. Si no lo has podido reproducir, dilo en la issue.

## 2. Busca duplicados

\`\`\`bash
gh issue list --repo ${repo} --state all --search "TextField error"
\`\`\`

Prueba con el nombre del componente y con el síntoma. Si ya hay una issue, no abras otra ni comentes en ella: da el enlace a la persona.

## 3. Redacta la issue

Una issue por problema, en castellano. El título dice el problema concreto, con el nombre del componente: «TextField enseña la ayuda en rojo en vez del error». Guarda el texto en un archivo temporal, fuera del repositorio de la app, con esta plantilla:

\`\`\`md
## Contexto

Qué se intentaba hacer, en términos genéricos.

## Qué pasa o qué falta

El comportamiento, la carencia o la página de la documentación, y cómo reproducirlo.

## Qué se esperaba

Con la referencia, si la hay: página de la documentación o criterio de WCAG.

## Ejemplo mínimo

Código genérico que solo usa el paquete.

## Solución provisional

Cómo se ha rodeado, o «Ninguna».

---

Versión: ${pkg.name} ${pkg.version}. Issue abierta por un agente de IA.
\`\`\`

## 4. Ábrela

\`\`\`bash
gh issue create --repo ${repo} --title "Título" --body-file ruta/al/texto.md --label bug
\`\`\`

| Tipo | Etiqueta |
| --- | --- |
| Bug | \`bug\` |
| Necesidad funcional | \`enhancement\` |
| Documentación | \`documentation\` |

Si afecta a la accesibilidad, añade también \`--label accessibility\`. Poner etiquetas exige permisos en el repositorio: si el comando falla por eso, repítelo sin \`--label\`.

Al terminar, da a la persona el enlace de la issue.
`);
}

/** Nombre de la skill; también el de su carpeta en skills/ y en las copias de las apps. */
const SKILL_NAME = 'spinnest-ds';

/**
 * La skill solo dice cuándo usar el sistema y dónde está la documentación: no repite
 * componentes ni reglas, para que una copia vieja en una app no pueda contradecir a la
 * documentación de la versión instalada. `metadata.version` permite detectar esas copias.
 */
function skillMarkdown(docsFromSkill) {
  const installed = `node_modules/${pkg.name}/dist/docs`;
  return tidy(`---
name: ${SKILL_NAME}
description: Construye interfaces React con el sistema de diseño de Spinnest (${pkg.name}). Úsala antes de escribir o cambiar código que importe de ${pkg.name} o que use sus variables CSS (--color-*, --space-*, --radius-*, --font-size-*).
metadata:
  version: ${pkg.version}
  sources:
    - dist/docs/AGENTS.md
---

# ${pkg.name}

La documentación de este paquete viaja con él y corresponde a la versión instalada. Lo que recuerdes de él puede estar desactualizado: léela antes de escribir código.

1. Lee \`AGENTS.md\` de la documentación: reglas de uso (estilos, solo tokens, solo modo oscuro) e índice.
2. Antes de usar un componente, lee su página (\`components/<Nombre>.md\`): props, ejemplos, estados y accesibilidad.
3. Para tokens y estilos propios, lee \`foundations/\`. Para datos estructurados, \`manifest.json\`.

Dónde está la documentación:

- Desde esta skill, dentro del paquete: \`${docsFromSkill}/AGENTS.md\`.
- En una app que tiene el paquete instalado: \`${installed}/AGENTS.md\`.
`);
}

function manifestSchema() {
  const str = { type: 'string' };
  const nullableStr = { type: ['string', 'null'] };
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: `${pkg.name} agent docs manifest`,
    type: 'object',
    required: ['schemaVersion', 'package', 'version', 'entry', 'components', 'foundations', 'utilities', 'tokens'],
    properties: {
      $schema: str,
      schemaVersion: { const: MANIFEST_SCHEMA_VERSION },
      package: str,
      version: str,
      entry: str,
      styles: { type: 'array', items: str },
      components: {
        type: 'array',
        items: {
          type: 'object',
          required: ['name', 'import', 'docs', 'props'],
          properties: {
            name: str,
            import: str,
            description: str,
            docs: str,
            source: { type: ['string', 'null'], description: 'MDX del repositorio del que sale la página; null si se genera solo del código.' },
            status: nullableStr,
            figma: nullableStr,
            examples: { type: 'array', items: str },
            props: {
              type: 'array',
              items: {
                type: 'object',
                required: ['name', 'type', 'required'],
                properties: { name: str, type: nullableStr, required: { type: 'boolean' }, default: nullableStr, description: str },
              },
            },
            inheritedProps: { type: 'array', items: str },
            members: { type: 'array', items: str, description: 'Para componentes que son un objeto de componentes, como Icon.Heart.' },
          },
        },
      },
      utilities: { type: 'array', items: { type: 'object', required: ['name', 'import', 'docs'], properties: { name: str, import: str, docs: str } } },
      foundations: { type: 'array', items: { type: 'object', required: ['title', 'docs'], properties: { title: str, docs: str } } },
      tokens: {
        type: 'array',
        items: { type: 'object', required: ['name', 'group'], properties: { name: str, figma: nullableStr, group: str, usage: str } },
      },
    },
  };
}

build();
