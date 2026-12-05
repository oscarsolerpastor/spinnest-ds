# Spinnest Design System

## Figma es la fuente de la verdad

El sistema de diseño de Spinnest vive en Figma y es la **única fuente de la verdad**. El código lo refleja; nunca lo contradice.

- Archivo: [Spinnest App - Design System](https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/Spinnest-App---Design-System?node-id=4004-3&t=pfiMjk0erW5knS7a-1) (file key `UN5ZJh6DfcubzUtEWpEHjH`, página "Fundamentos", node `4004:3`).
- Antes de crear o cambiar un token, un componente o una propiedad, lee Figma (por ejemplo `get_variable_defs`, `get_design_context`, `get_metadata`).

### Reglas

1. **Mismos nombres que en Figma.** Se usan exactamente los nombres de Figma para los tokens, para los componentes y para las propiedades (props) de los componentes. No se traducen, no se abrevian y no se inventan alias.
   - Tokens: el nombre de la variable de Figma pasa a variable CSS cambiando `/` por `-`. Ejemplos: `color/text/primary` → `var(--color-text-primary)`, `space/4` → `var(--space-4)`, `radius/card` → `var(--radius-card)`. Las variables de la paleta conservan su nombre: `var(--violeta-500)`, `var(--noche)`.
   - Estilos de texto: se llaman como en Figma (`Título 1`, `Cuerpo`, `Etiqueta`, `Botón`...) y se apoyan en las variables `--font-size-*`.
2. **Solo tokens.** Se usan exclusivamente los tokens (variables CSS). Nunca valores en crudo ni medidas escritas a mano: ni colores (`#8d81f7`, `rgb()`), ni `px`/`rem` de espaciado, radios, tamaños de fuente, bordes o sombras. Los componentes usan siempre un **rol** (`--color-*`), nunca un color de la paleta directamente. Los únicos sitios donde pueden aparecer valores literales son los archivos de definición de tokens (`src/tokens/`).
3. **Si el código y Figma no coinciden, pregunta antes de hacer nada.** No decidas cuál de los dos es el correcto, no "arregles" uno para que iguale al otro y no sigas adelante hasta que el usuario responda. Describe la diferencia (qué dice Figma, qué dice el código) y espera.
4. **Sistema solo oscuro.** Figma no define modo claro todavía; no se añade ninguno sin que exista en Figma.

### Dónde está cada cosa

- `src/tokens/tokens.css`: variables CSS con los nombres de Figma (única fuente de valores literales).
- `src/tokens/tokens.ts`: los mismos tokens como datos (con uso y contraste) para la documentación.
- Storybook → **Foundations**: documentación de color, tipografía, espacio y forma.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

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
