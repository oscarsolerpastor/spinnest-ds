# Spinnest Design System

Sistema de diseño de la app **Spinnest**: tokens, componentes React accesibles y su documentación en Storybook.

> **Figma es la única fuente de la verdad.** El código refleja el archivo [Spinnest App – Design System](https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/Spinnest-App---Design-System?node-id=4004-3) y nunca lo contradice. Las reglas completas están en [AGENTS.md](AGENTS.md).

## Stack

- [React 19](https://react.dev) + TypeScript, con [Vite](https://vite.dev).
- [react-aria-components](https://react-spectrum.adobe.com/react-aria/) como base accesible de los componentes.
- [Storybook](https://storybook.js.org) para la documentación, con los addons de accesibilidad (a11y), docs y Vitest.
- Tipografía [Atkinson Hyperlegible Next](https://fontsource.org/fonts/atkinson-hyperlegible-next).
- Calidad: Oxlint, Stylelint y una comprobación propia de tokens, con hooks de git (lefthook) y GitHub Actions.

## Empezar

Requiere Node 22.

```bash
npm install
```

```bash
npm run storybook
```

Storybook se abre en <http://localhost:6006>. `npm install` instala también los hooks de git.

### Scripts

| Script | Qué hace |
| --- | --- |
| `npm run storybook` | Storybook en modo desarrollo (puerto 6006). |
| `npm run build-storybook` | Genera el Storybook estático en `storybook-static/` (es lo que se despliega en Vercel). |
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Comprueba tipos y compila la librería. |
| `npm run lint` | Oxlint. |
| `npm run lint:tokens` | Falla si hay colores o medidas a mano, variables inexistentes o paleta usada sin rol. |
| `npx storybook tools test run` | Ejecuta las stories como tests, con sus comprobaciones de accesibilidad (`--changed` para solo las afectadas). |

## Qué hay dentro

### Fundamentos

En Storybook → **Foundations**: color (paleta y roles con su contraste), tipografía, espacio y forma.

- [`src/tokens/tokens.css`](src/tokens/tokens.css): las variables CSS, con los mismos nombres que en Figma. Es el único sitio con valores literales.
- [`src/tokens/tokens.ts`](src/tokens/tokens.ts): los mismos tokens como datos para la documentación.

Una variable de Figma pasa a CSS cambiando `/` por `-`: `color/text/primary` → `var(--color-text-primary)`, `space/4` → `var(--space-4)`.

### Componentes

En [`src/components/`](src/components), cada uno con su CSS, sus stories y su documentación MDX (especificación y accesibilidad):

| Componente | |
| --- | --- |
| `AlbumCard` | Tarjeta de álbum. |
| `AlbumSelector` | Selector de álbumes. |
| `Button` | Botón con sus variantes. |
| `CollectionCard` | Tarjeta de colección. |
| `Icon` | Iconos del sistema (`Icon/Heart`…). |
| `Link` | Enlace. |
| `Message` | Mensaje. |
| `Navigation` | `Header`, `Footer`, `NavItem` y `Counter`. |
| `TextField` | Campo de texto. |
| `UserCard` | Tarjeta de usuario. |

Todos se exportan desde [`src/components/index.ts`](src/components/index.ts).

## Reglas básicas

1. **Mismos nombres que en Figma** para tokens, componentes y props. Sin traducir ni abreviar.
2. **Solo tokens.** Nada de `#hex`, `rgb()`, `px` o `rem` a mano; los componentes usan roles (`--color-*`), nunca la paleta directamente. Se comprueba sola en cada commit y en cada PR.
3. **Si el código y Figma no coinciden, se pregunta** antes de cambiar nada.
4. **Solo modo oscuro**, hasta que Figma defina otro.
5. **Accesibilidad:** un componente no está terminado si no cumple el patrón de la [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y WCAG 2.2 AA.

## Flujo de trabajo

Se sigue GitFlow: nunca se trabaja en `main`; todo entra por pull request desde una rama `<tipo>/<descripcion-en-kebab-case>` (`feat/`, `fix/`, `docs/`, `chore/`, `refactor/`, `release/`, `hotfix/`).

### Con Claude Code

El repositorio incluye skills en [`.claude/skills/`](.claude/skills):

- `/figma-component`: crea un componente nuevo en Figma con su ficha y su documentación.
- `/figma-to-code`: pasa un componente de Figma a React, con stories, MDX y contrato de accesibilidad.
- `/component-docs`, `/write-stories`, `/test-stories` y `/ui-review`: consultar componentes, escribir y probar stories, y revisar los cambios en Storybook.

Después de cada edición, un hook ejecuta la comprobación de tokens.
