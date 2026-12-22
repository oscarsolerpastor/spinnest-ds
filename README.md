# Spinnest Design System

Sistema de diseño de la app **Spinnest**: tokens, componentes React accesibles y su documentación en Storybook.

> **Figma es la única fuente de la verdad.** El código refleja el archivo [Spinnest App – Design System](https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/Spinnest-App---Design-System?node-id=4004-3) y nunca lo contradice. Las reglas completas están en [AGENTS.md](AGENTS.md).

Los componentes se publican como paquete npm [`@oscarsolerpastor/spinnest-ds`](https://github.com/oscarsolerpastor/spinnest-ds/pkgs/npm/spinnest-ds) en GitHub Packages.

## Usar el paquete en una app

Requiere React 19 (`react` y `react-dom` son dependencias *peer*: las pone la app).

### 1. Crea un token para GitHub Packages

GitHub Packages pide autenticarse para instalar, aunque el paquete sea público. El registro npm solo acepta tokens *classic*:

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**.
2. Marca solo el permiso `read:packages`.
3. Guárdalo en una variable de entorno, no en el repositorio:

   ```bash
   export GITHUB_PACKAGES_TOKEN=ghp_...
   ```

### 2. Añade un `.npmrc` a la app

En la raíz de la app, junto a su `package.json`:

```ini
@oscarsolerpastor:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

La primera línea manda a GitHub Packages solo los paquetes `@oscarsolerpastor/*`; el resto sigue saliendo de npmjs.com. La segunda lee el token de la variable de entorno, así que este `.npmrc` sí se puede subir al repositorio.

### 3. Instala

```bash
npm install @oscarsolerpastor/spinnest-ds
```

### 4. Importa los estilos y usa los componentes

Importa las hojas de estilo una vez, en la entrada de la app (`main.tsx`, `layout.tsx`…):

```tsx
import '@oscarsolerpastor/spinnest-ds/base.css';
import '@oscarsolerpastor/spinnest-ds/styles.css';
import { Button, Icon } from '@oscarsolerpastor/spinnest-ds';

export function AddAlbum() {
  return <Button label="Añadir álbum" showIcon icon={<Icon.Heart />} onPress={() => {}} />;
}
```

| Hoja | Qué trae | ¿Cuándo? |
| --- | --- | --- |
| `styles.css` | Tokens y estilos de todos los componentes. | Siempre. |
| `base.css` | Fuente Atkinson Hyperlegible Next y estilos de `:root` y `body` (fondo oscuro, color y tamaño de texto). | Si la app es de Spinnest y quiere su base. Cambia estilos globales. |
| `tokens.css` | Solo las variables CSS (`var(--color-text-primary)`, `var(--space-4)`…). | Si la app solo quiere los tokens para sus propios estilos. Ya van dentro de `styles.css`. |

Los componentes llevan `'use client'`, así que funcionan en Next.js App Router. Las props de cada componente están en Storybook y en sus tipos de TypeScript.

### 5. Conecta los enlaces con el router de la app

`Link`, `NavItem`, `AlbumCard` y `CollectionCard` son enlaces con `href`. Para que naveguen sin recargar la página, envuelve la app en `RouterProvider` **importado del paquete**, no de `react-aria-components`: así usa la misma copia que los componentes. Con dos copias instaladas el contexto no llega y los enlaces recargan la página sin dar ningún error.

| Export | Qué es |
| --- | --- |
| `RouterProvider` | El de React Aria. Recibe `navigate` (obligatoria) y `useHref` (opcional). |
| `RouterProviderProps`, `RouterConfig` | Sus tipos. `RouterConfig` sirve para tipar `href` y `routerOptions` (ver abajo). |
| `withExternalHrefs(useHref)` | Envuelve el `useHref` del router para que las URLs externas (`https:`, `mailto:`, `//…`) pasen sin tocar. |
| `isExternalHref(href)` | `true` si el `href` tiene esquema o empieza por `//`. |

**React Router.** Su `useHref` trata cualquier `href` como ruta de la app: sin el adaptador, `https://www.discogs.com/…` acabaría en `/ruta/actual/https:/www.discogs.com/…`. Por eso se pasa envuelto en `withExternalHrefs`:

```tsx
import { useHref, useNavigate, type NavigateOptions } from 'react-router';
import { RouterProvider, withExternalHrefs } from '@oscarsolerpastor/spinnest-ds';

const useAppHref = withExternalHrefs(useHref);

declare module '@oscarsolerpastor/spinnest-ds' {
  interface RouterConfig {
    routerOptions: NavigateOptions;
  }
}

export function AppRouterProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <RouterProvider navigate={navigate} useHref={useAppHref}>
      {children}
    </RouterProvider>
  );
}
```

Ponlo dentro del router (por ejemplo, en el layout raíz), porque `useNavigate` y `useHref` necesitan su contexto. El bloque `declare module` es opcional: tipa la prop `routerOptions` de los enlaces.

**Next.js (App Router).** No hace falta `useHref`: las rutas de Next no cambian el `href`. Como `RouterProvider` usa contexto, va en un componente de cliente:

```tsx
'use client';
import { useRouter } from 'next/navigation';
import { RouterProvider } from '@oscarsolerpastor/spinnest-ds';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return <RouterProvider navigate={router.push}>{children}</RouterProvider>;
}
```

Úsalo en `app/layout.tsx` alrededor de `{children}`.

La app no necesita instalar `react-aria-components`: llega como dependencia del paquete.

### En Vercel y en CI

- **Vercel:** añade `GITHUB_PACKAGES_TOKEN` en **Settings** → **Environment Variables** del proyecto. `npm install` lo lee desde el `.npmrc`.
- **GitHub Actions de otro repositorio:** en la página del paquete → **Package settings** → **Manage Actions access**, da acceso de lectura a ese repositorio. Después basta con el `GITHUB_TOKEN` del workflow (`permissions: packages: read`):

  ```yaml
  - run: npm ci
    env:
      GITHUB_PACKAGES_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  ```

### Para agentes de IA

El paquete trae su documentación en Markdown, de la misma versión que tienes instalada, en `node_modules/@oscarsolerpastor/spinnest-ds/dist/docs/`. Empieza por `AGENTS.md`: tiene las reglas de uso y el índice de componentes, fundamentos y utilidades. También hay `llms.txt` y `manifest.json` (componentes, props y tokens en JSON). Sale de los mismos MDX, props y stories que Storybook.

Para que el agente de la app la tenga presente en cada sesión, ejecuta en la raíz de la app, después de instalar o actualizar el paquete:

```bash
npx spinnest-ds agents
```

- Añade al `AGENTS.md` de la app un bloque entre `<!-- BEGIN:spinnest-ds -->` y `<!-- END:spinnest-ds -->` con la instrucción de leer la documentación y un índice de sus páginas. Lo que haya fuera del bloque no se toca, y repetirlo no duplica nada.
- El bloque también pide al agente que abra una issue en este repositorio, sin preguntar, cuando encuentre un bug, algo que falte o un hueco en la documentación. Necesita [`gh`](https://cli.github.com) con la sesión iniciada, y las issues son públicas: el texto le prohíbe incluir código o datos de la app. El procedimiento está en `dist/docs/feedback.md`.
- Si `CLAUDE.md` no importa `AGENTS.md`, le añade `@AGENTS.md` (o lo crea con esa línea).
- Actualiza las copias de la skill `spinnest-ds` que haya en `.claude/skills/`, `.agents/skills/`, `.cursor/skills/` o `.codex/skills/`.

En el CI de la app, `npx spinnest-ds agents --check` falla si el bloque o las copias de la skill no son de la versión instalada (por ejemplo, después de actualizar el paquete sin volver a ejecutarlo).

El paquete también trae una skill en formato Agent Skills, `skills/spinnest-ds/SKILL.md`, para quien use [TanStack Intent](https://tanstack.com/intent) o `npx skills`. Solo dice cuándo usar el sistema y dónde está la documentación, así que no repite nada que pueda quedar desfasado.

### Versiones

El paquete sigue [semver](https://semver.org/lang/es/): un cambio **major** rompe la API, por ejemplo al renombrar un componente, una prop o un token para igualarlo a Figma. Antes de actualizar, lee las [Releases](https://github.com/oscarsolerpastor/spinnest-ds/releases) y el `CHANGELOG.md`, que se escribe a partir de la segunda versión.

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
| `npm run build` | Comprueba tipos y compila la app de Vite de `index.html`. |
| `npm run build:lib` | Genera el paquete en `dist/`: JS por componente, tipos, `styles.css`, `tokens.css`, `base.css` y la documentación para agentes (`dist/docs/`). |
| `npm run build:agent-docs` | Construye Storybook en `node_modules/.cache` y genera `dist/docs/` desde sus manifiestos (MDX, props y stories) y `tokens.ts`, y la skill `skills/spinnest-ds/SKILL.md`. |
| `npm run check:lib` | Valida el paquete con publint y attw (exports, tipos y resolución), `dist/docs/` y la skill (todo lo exportado documentado, enlaces, versión, lo que entra en el paquete) y prueba `npx spinnest-ds agents`. |
| `npx changeset` | Añade un changeset: qué cambia en el paquete y si es patch, minor o major. |
| `npm run version-packages` | Sube la versión y escribe el `CHANGELOG.md` a partir de los changesets (en la rama `release/`). |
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
| `RangeSlider` | Control deslizante de rango. |
| `TextField` | Campo de texto. |
| `UserCard` | Tarjeta de usuario. |

Todos se exportan desde [`src/components/index.ts`](src/components/index.ts), y el paquete los publica desde [`src/index.ts`](src/index.ts).

## Reglas básicas

1. **Mismos nombres que en Figma** para tokens, componentes y props. Sin traducir ni abreviar.
2. **Solo tokens.** Nada de `#hex`, `rgb()`, `px` o `rem` a mano; los componentes usan roles (`--color-*`), nunca la paleta directamente. Se comprueba sola en cada commit y en cada PR.
3. **Si el código y Figma no coinciden, se pregunta** antes de cambiar nada.
4. **Solo modo oscuro**, hasta que Figma defina otro.
5. **Accesibilidad:** un componente no está terminado si no cumple el patrón de la [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y WCAG 2.2 AA.

## Flujo de trabajo

Se sigue GitFlow: nunca se trabaja en `main`; todo entra por pull request desde una rama `<tipo>/<descripcion-en-kebab-case>` (`feat/`, `fix/`, `docs/`, `chore/`, `refactor/`, `release/`, `hotfix/`).

### Publicar una versión

Cada PR que cambia lo que se publica lleva un changeset (`npx changeset`). Para sacar una versión: rama `release/X.Y.Z`, `npm run version-packages`, PR a `main` y, tras el merge, una Release `vX.Y.Z` en GitHub. El workflow `Publish` la publica en GitHub Packages. Los detalles están en [AGENTS.md](AGENTS.md#publicar-una-versión).

### Con Claude Code

El repositorio incluye skills en [`.claude/skills/`](.claude/skills):

- `/figma-component`: crea un componente nuevo en Figma con su ficha y su documentación.
- `/figma-to-code`: pasa un componente de Figma a React, con stories, MDX y contrato de accesibilidad.
- `/component-docs`, `/write-stories`, `/test-stories` y `/ui-review`: consultar componentes, escribir y probar stories, y revisar los cambios en Storybook.

Después de cada edición, un hook ejecuta la comprobación de tokens.
