# @oscarsolerpastor/spinnest-ds

## 0.3.0

### Minor Changes

- 92a9632: El paquete trae su documentación para agentes de IA en `dist/docs/`, con la versión instalada: `AGENTS.md` (punto de entrada con las reglas y el índice), una página Markdown por componente (variantes, ejemplos, props, estados, tokens y accesibilidad), los fundamentos, `llms.txt` y `manifest.json` (componentes, props y tokens en JSON). Se genera en el build a partir de los mismos MDX, JSDoc y stories que Storybook, así que no hay que escribirla aparte. Se importa también como `@oscarsolerpastor/spinnest-ds/docs/*`.
- e54909e: Nuevo comando `npx spinnest-ds agents`: añade al `AGENTS.md` de la app un bloque con la instrucción de leer la documentación del paquete y un índice de sus páginas, importa `AGENTS.md` desde `CLAUDE.md` y actualiza las copias de la skill. Con `--check`, falla en el CI de la app si algo no es de la versión instalada. El paquete trae también la skill `skills/spinnest-ds/SKILL.md` (formato Agent Skills, compatible con TanStack Intent y `npx skills`).
- c2dd867: El bloque que `npx spinnest-ds agents` escribe en el `AGENTS.md` de la app tiene un apartado de feedback: pide al agente que abra una issue en el repositorio del sistema cuando encuentre un bug, una necesidad funcional o un hueco en la documentación, sin incluir nada privado de la app. La página nueva `dist/docs/feedback.md` explica cómo comprobar el problema, buscar duplicados y redactar la issue. Para recibirlo, vuelve a ejecutar `npx spinnest-ds agents` después de actualizar.

### Patch Changes

- 75380f0: `Message` acepta `message=""` para estar en la página desde el principio, vacío y sin ocupar espacio. Así la región viva (`role="alert"` / `role="status"`) ya existe cuando llega el texto, y el lector de pantalla lo anuncia. Móntalo con el formulario y cambia solo el texto al enviar, en vez de montarlo cuando hay error.

## 0.2.0

### Minor Changes

- 4403320: Reexporta `RouterProvider` de React Aria (con sus tipos `RouterProviderProps` y `RouterConfig`) para que la app conecte los enlaces con su router usando la misma copia de `react-aria-components` que los componentes. Añade `withExternalHrefs(useHref)`, que deja pasar sin tocar las URLs externas (`https:`, `mailto:`, `//…`) al usar el `useHref` de React Router, e `isExternalHref(href)`.
