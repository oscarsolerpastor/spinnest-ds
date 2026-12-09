// Build de la librería que se publica en GitHub Packages (npm run build:lib).
// Storybook y los tests siguen usando vite.config.ts.
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;

// tokens.css y base.css se publican tal cual, para importarlos por separado.
function copyStylesheets(): Plugin {
  const files = { 'tokens.css': 'src/tokens/tokens.css', 'base.css': 'src/base.css' };
  return {
    name: 'spinnest:copy-stylesheets',
    apply: 'build',
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(path.join(root, source), 'utf8') });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStylesheets()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Todo el CSS de los componentes (y los tokens que importa la entrada) en un solo styles.css.
    cssCodeSplit: false,
    lib: {
      entry: path.join(root, 'src/index.ts'),
      formats: ['es'],
      cssFileName: 'styles',
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^react-aria-components($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        // Los componentes usan hooks: así funcionan en React Server Components (Next.js App Router).
        banner: "'use client';",
      },
    },
  },
});
