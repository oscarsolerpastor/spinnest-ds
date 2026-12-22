# Spinnest Design System

## Figma es la fuente de la verdad

El sistema de diseño de Spinnest vive en Figma y es la **única fuente de la verdad**. El código lo refleja; nunca lo contradice.

- Archivo: [Spinnest App - Design System](https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/Spinnest-App---Design-System?node-id=4004-3&t=pfiMjk0erW5knS7a-1) (file key `UN5ZJh6DfcubzUtEWpEHjH`, página "Fundamentos", node `4004:3`).
- Antes de crear o cambiar un token, un componente o una propiedad, lee Figma (por ejemplo `get_variable_defs`, `get_design_context`, `get_metadata`).

### Reglas

1. **Mismos nombres que en Figma.** Se usan exactamente los nombres de Figma para los tokens, para los componentes y para las propiedades (props) de los componentes. No se traducen, no se abrevian y no se inventan alias.
   - Props: en Figma las propiedades y sus valores ya están en inglés y camelCase, igual que en React y Storybook: `variant="primary"`, `showIcon`, `label`, `isAdded`. La propiedad `state` de Figma (`default`, `hover`, `focus`, `disabled`…) es una matriz visual: en código, `hover` y `focus` son estados de interacción y `disabled` es la prop `isDisabled`.
   - Componentes: en inglés y PascalCase, iguales en Figma y en React: `Button`, `TextField`, `AlbumCard`. Las páginas de Figma se llaman `↳ Button`. Los iconos, `Icon/Heart`. La prosa de la documentación sigue en castellano.
   - Tokens: el nombre de la variable de Figma pasa a variable CSS cambiando `/` por `-`. Ejemplos: `color/text/primary` → `var(--color-text-primary)`, `space/4` → `var(--space-4)`, `radius/card` → `var(--radius-card)`. Las variables de la paleta conservan su nombre: `var(--violet-500)`, `var(--night)`.
   - Estilos de texto: se llaman como en Figma (`Título 1`, `Cuerpo`, `Etiqueta`, `Botón`...) y se apoyan en las variables `--font-size-*`.
2. **Solo tokens.** Se usan exclusivamente los tokens (variables CSS). Nunca valores en crudo ni medidas escritas a mano: ni colores (`#8d81f7`, `rgb()`), ni `px`/`rem` de espaciado, radios, tamaños de fuente, bordes o sombras. Los componentes usan siempre un **rol** (`--color-*`), nunca un color de la paleta directamente. Los únicos sitios donde pueden aparecer valores literales son los archivos de definición de tokens (`src/tokens/`).
   - **Se comprueba sola.** `npm run lint:tokens` (Stylelint + `scripts/check-tokens.mjs`) falla si en `src/` hay un color o una medida a mano, una variable que no existe en `tokens.css` o un color de la paleta usado sin rol. Se ejecuta después de cada edición de Claude Code (hook en `.claude/settings.json`), en cada commit (lefthook) y en cada PR (GitHub Actions).
   - Si el aviso pide un token que no existe, no lo inventes: pregunta, porque primero tiene que existir en Figma. No desactives la comprobación (`stylelint-disable`) ni edites su configuración.
3. **Si el código y Figma no coinciden, pregunta antes de hacer nada.** No decidas cuál de los dos es el correcto, no "arregles" uno para que iguale al otro y no sigas adelante hasta que el usuario responda. Describe la diferencia (qué dice Figma, qué dice el código) y espera.
4. **Sistema solo oscuro.** Figma no define modo claro todavía; no se añade ninguno sin que exista en Figma.

### Dónde está cada cosa

- `src/tokens/tokens.css`: variables CSS con los nombres de Figma (única fuente de valores literales).
- `src/tokens/tokens.ts`: los mismos tokens como datos (con uso y contraste) para la documentación.
- Storybook → **Foundations**: documentación de color, tipografía, espacio y forma.

### Crear un componente en Figma

Usa la skill `/figma-component` (`.claude/skills/figma-component/`): crea el maestro en la página Componentes, la página «↳ Nombre» con su Ficha del componente y propone las filas de la página Documentación, siguiendo el patrón de las fichas existentes.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

### Pasar un componente de Figma a código

Usa la skill `/figma-to-code` (`.claude/skills/figma-to-code/`): lee el componente y su ficha en Figma, investiga en vivo el patrón de la [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y escribe un contrato de accesibilidad, implementa el componente sobre `react-aria-components` solo con tokens, crea una story por variante, estado y tecla, prueba con el lector de pantalla virtual lo que se oye en cada interacción, y escribe su documentación MDX con Especificación y Accesibilidad. Un componente que no cumple la APG o WCAG 2.2 AA no está terminado.

La skill cierra con una **auditoría independiente**: el subagente `accessibility-auditor` (`.claude/agents/accessibility-auditor.md`) empieza sin el contexto de quien construyó, saca sus expectativas de Figma y de la APG en vivo, ejecuta las pruebas y devuelve un veredicto (`CUMPLE`, `NO CUMPLE`, `NO SE PUEDE VERIFICAR`). Es de solo lectura: no tiene `Edit` ni `Write`, y un hook de su frontmatter (`.claude/agents/hooks/auditor-readonly-bash.mjs`) limita su terminal a una lista cerrada de comprobaciones. Sin `CUMPLE`, el componente no está terminado. También se puede lanzar solo, para auditar un componente existente.

## Ramas y commits

Se sigue GitFlow. Nunca se trabaja ni se hace commit directamente en `main`: todo cambio va en una rama propia y entra por pull request.

- Nombre de rama: `<tipo>/<descripcion-en-kebab-case>`, en inglés y sin sufijos aleatorios. Ejemplos: `feat/align-color-tokens-figma`, `feat/figma-component-skill`.
- Tipos: `feat/` (funcionalidad nueva), `fix/` (corrección), `docs/` (solo documentación), `chore/` (mantenimiento, dependencias, configuración), `refactor/` (cambio interno sin efecto visible), `release/` y `hotfix/` (versiones).
- Si una herramienta crea la rama con otro nombre (por ejemplo `claude/...` en un worktree de Claude Code), renómbrala con `git branch -m <nuevo-nombre>` antes del primer push.
- Antes de hacer commit, comprueba con `git branch --show-current` que no estás en `main`.

## Publicar una versión

Los componentes se publican como paquete npm `@oscarsolerpastor/spinnest-ds` en GitHub Packages (`npm run build:lib` genera `dist/`; `npm run check:lib` lo valida con publint y attw).

- **Cada PR que cambia lo que se publica lleva un changeset** (`npx changeset`): un componente, una prop, un token o el CSS. Renombrar o quitar algo para igualarlo a Figma es **major**. Detalles en `.changeset/README.md`.
- **Para sacar una versión:**
  1. Crea la rama `release/X.Y.Z` desde `main` y ejecuta `npm run version-packages`: sube la versión de `package.json`, escribe el `CHANGELOG.md` y borra los changesets usados.
  2. Abre la PR de `release/X.Y.Z` a `main` y haz merge.
  3. En GitHub, publica una Release con el tag `vX.Y.Z` sobre `main`. El workflow `Publish` comprueba que el tag coincide con `package.json`, pasa tokens, stories, build y validación, y publica con `npm publish`.
- No publiques desde tu máquina: solo el workflow publica.

### Documentación para agentes (`dist/docs/`)

El paquete publica su documentación en Markdown para los agentes de las apps que lo instalan. No se escribe a mano: `npm run build:agent-docs` (dentro de `build:lib`) construye Storybook y `scripts/build-agent-docs.mjs` convierte sus manifiestos (MDX, JSDoc de las props, código de las stories) y `src/tokens/tokens.ts` en `dist/docs/`. Para mejorarla, mejora el MDX o el JSDoc.

- Si un MDX usa un bloque nuevo (`<Algo />`), el build falla hasta que `build-agent-docs.mjs` sepa convertirlo a Markdown.
- `check:lib` (`scripts/check-agent-docs.mjs`) falla si algo exportado no aparece en ninguna página, si hay un enlace roto o si la documentación no es de la versión de `package.json`. Además vigila que no se desfase del código:
  - toda prop propia de un componente lleva JSDoc;
  - la tabla «De Figma a React» de cada MDX lista las mismas props que el código, sin props inventadas, con la misma obligatoriedad, los mismos valores en las uniones (`'primary' | 'secondary'`) y el mismo valor por defecto (o el que diga el JSDoc de la prop, si se calcula de otra);
  - todo componente exportado tiene página MDX, salvo los de `WITHOUT_MDX` en ese script, cada uno con su motivo.
- Cambiar el formato de `manifest.json` de forma incompatible es **major** y sube `schemaVersion`.
- La skill `skills/spinnest-ds/SKILL.md` también se genera en el build (carpeta ignorada en git). Solo dice cuándo usar el sistema y dónde está la documentación: no le añadas componentes ni reglas, porque las apps guardan copias que no se actualizan solas.
- `bin/spinnest-ds.mjs` es el comando `npx spinnest-ds agents` de las apps: escribe el bloque del paquete en su `AGENTS.md`, importa `AGENTS.md` desde `CLAUDE.md` y actualiza las copias de la skill; con `--check`, falla si algo no es de la versión instalada. Sus pruebas (`scripts/spinnest-ds-cli.test.mjs`) se ejecutan en `check:lib`. Cambiar el formato del bloque o los marcadores es **major**.
- El feedback de las apps llega como issues que abren sus agentes. Cuándo abrirlas se escribe en `agentsBlock()` (`bin/spinnest-ds.mjs`), corto porque se carga en cada sesión; cómo comprobarlas, redactarlas y etiquetarlas, en `feedbackPage()` (`scripts/build-agent-docs.mjs`), que genera `dist/docs/feedback.md`. El repositorio es público: mantén en los dos el aviso de no incluir nada privado de la app.

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
