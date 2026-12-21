---
name: figma-to-code
description: Pasa a código un componente del Figma de Spinnest (archivo UN5ZJh6DfcubzUtEWpEHjH) - componente React sobre react-aria-components, solo con tokens, con stories de Storybook para cada variante y estado, pruebas con lector de pantalla de lo que se oye en cada interacción, documentación MDX con especificación y accesibilidad, y verificación contra el patrón de la WAI-ARIA APG (teclado, roles, estados y propiedades) y WCAG 2.2 AA, cerrada por una auditoría independiente de solo lectura (subagente accessibility-auditor). Úsala siempre que se pida implementar, pasar a código, llevar a Storybook, programar o maquetar un componente que ya existe en Figma, aunque no se diga «skill». No la uses para crear o cambiar el componente en Figma (eso es /figma-component) ni para cambiar tokens.
---

# Pasar un componente de Figma a código

Archivo: **Spinnest App - Design System** · file key `UN5ZJh6DfcubzUtEWpEHjH`. Figma es la única fuente de la verdad (ver `AGENTS.md`).

El resultado es un componente React accesible, documentado y probado. **Un componente que no cumple el patrón de la APG o WCAG 2.2 AA no está terminado**: no lo des por bueno, no hagas commit y no lo presentes como hecho.

## Antes de empezar

1. `git branch --show-current`: nunca en `main`. Rama `feat/<nombre>-component` (por ejemplo `feat/button-component`).
2. Invoca `/component-docs` (qué componentes existen ya y cuáles reutilizar) y `/write-stories` (reglas de stories de este proyecto), como pide `AGENTS.md`. Sigue sus salidas.
3. Carga `get_figma_skill` con `skill://figma/figma-use/SKILL.md` antes de cualquier `use_figma`. `create_session` con el file key y reutiliza el `sessionId`.
4. Comprueba que `react-aria-components` está en `package.json`. Si no está, instálalo (`npm install react-aria-components`): es una decisión ya tomada para el proyecto.

## Reglas duras

1. **Nombres de Figma, sin alias.** El componente se llama igual que en Figma (`Button`, `AlbumCard`). Cada propiedad de Figma es una prop con el mismo nombre y los mismos valores (`variant="primary"`, `showIcon`, `label`). Ver `references/patron-codigo.md` para `state` y los booleanos.
2. **Solo tokens.** Nada de `#hex`, `rgb()`, `px`, `rem` ni colores de la paleta en el componente: solo roles `var(--color-*)` y tokens de `src/tokens/tokens.css`. `scripts/auditar-tokens.mjs` debe dar 0 incidencias. Si falta un token, **para y pregunta**; no escribas el valor a mano.
3. **APG en vivo, no de memoria.** Lee la página del patrón en el momento (WebFetch o el agente `web-fetch`) y anota la fecha de consulta en la documentación. El contrato de accesibilidad sale de esa lectura.
4. **Primero HTML nativo y React Aria; nunca ARIA a mano si existe un componente que lo resuelve.** «No ARIA is better than bad ARIA»: un `role` obliga a implementar todo su teclado. Nunca escribas a mano el teclado de un widget compuesto (tabs, menú, listbox, combobox, grid) si React Aria lo ofrece.
5. **Si Figma, la APG y el código no coinciden, para y pregunta.** Describe la diferencia (qué dice cada uno) y espera. Si Figma documenta menos de lo que exige la APG, propón además una fila para Documentación · Deuda de accesibilidad.
6. **Cada fila del contrato tiene un test.** Sin test que la cubra, el componente no está terminado. Esto incluye las filas de **Lector de pantalla**: lo que se oye al llegar, al leer y tras cada tecla.
7. **Pide confirmación** en los puntos marcados (✋).
8. **Quien construye no se aprueba a sí mismo.** El componente no está terminado sin un veredicto `CUMPLE` del subagente `accessibility-auditor` (Fase 7b). No discutas ni rebajes sus hallazgos: si crees que se equivoca, enséñale al usuario el hallazgo y tu argumento, y espera su decisión.

## Flujo

### Fase 1 · Leer Figma (solo lectura)
- Localiza el set en la página Componentes y su ficha en la página `↳ <Nombre>`.
- `get_metadata` y `get_screenshot` del set y de la ficha; `get_design_context` de una variante; `get_variable_defs` del set.
- Anota: propiedades y valores, la matriz de variantes, la anatomía, Haz / No hagas, la tarjeta Teclado, Nombre accesible, Estados (con los contrastes medidos) y la deuda de accesibilidad de Documentación que afecte al componente.
- Cruza cada variable de Figma con `src/tokens/tokens.css`. Si falta alguna o el valor difiere → regla 5.

### Fase 2 · Investigación APG y contrato de accesibilidad
1. Elige el patrón con `references/apg-indice.md`. Si encajan varios (un compuesto), uno por parte.
2. Lee **en vivo** la página del patrón (`https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`): las secciones *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties*, y al menos uno de sus ejemplos. Lee también la documentación del componente de React Aria que vas a usar (`https://react-aria.adobe.com/<Componente>`), para saber qué hace ya y qué falta.
3. Si **no hay patrón** (tarjetas, contador, mensaje de estado), dilo explícitamente y apóyate en HTML semántico y `references/wcag-criterios.md`.
4. Rellena `assets/contrato-a11y.md`: elemento nativo o componente de React Aria, tabla de teclado (cada tecla de la APG, obligatoria u opcional, si se implementa), roles / estados / propiedades, nombre accesible, gestión del foco, criterios WCAG y diferencias con Figma.
5. Rellena la tabla **Lector de pantalla** del contrato con `references/patron-lector-pantalla.md`. Cada fila de roles, estados y propiedades y cada tecla que mueve el foco o cambia un estado dan una frase esperada: rol, nombre, valor, descripción y estado. Si el ejemplo de la APG tiene la tabla de soporte de lectores (ARIA-AT, <https://aria-at.w3.org/>), úsala para saber qué tiene que transmitirse.
6. Cruza con la tarjeta Teclado de la ficha de Figma. Diferencias → regla 5.

### Fase 3 · Propuesta ✋
Presenta al usuario en una sola respuesta: la tabla de props (Figma → React, tipo, valor por defecto), el contrato de accesibilidad (con lo que debe oír un lector de pantalla) y la lista de stories, incluidas las `ScreenReader…`. Espera su sí.

### Fase 4 · Componente
Lee `references/patron-codigo.md`. Crea `src/components/<Nombre>/<Nombre>.tsx`, `<Nombre>.css` e `index.ts` y exporta el componente desde `src/components/index.ts`. Después:

```sh
node .claude/skills/figma-to-code/scripts/auditar-tokens.mjs src/components/<Nombre>
```

Tiene que dar **0 incidencias**.

### Fase 5 · Stories
Lee `references/patron-stories.md` y las reglas de `/write-stories`. Una story por cada valor de variante de Figma y por cada estado; un `play` por cada fila de teclado del contrato. Los tests de axe están en modo `error` en `.storybook/preview.tsx`: nunca los desactives para una story sin preguntar.

Después, las stories `ScreenReader…`: lee `references/patron-lector-pantalla.md` y escribe una por cada fila de la tabla **Lector de pantalla** del contrato. Escribe primero la frase esperada y luego ejecútala: si lo que se oye no coincide, no copies la salida en la aserción; decide si falla el componente o la expectativa y, si dudas, pregunta.

### Fase 6 · Documentación
Lee `references/patron-docs.md` y copia `assets/Componente.mdx` a `src/components/<Nombre>/<Nombre>.mdx`. Mismo orden que la ficha de Figma, más **Especificación** y **Accesibilidad** (con el contrato).

### Fase 7a · Autoverificación
Ejecuta y pega el resultado real:

```sh
npx tsc -b
node .claude/skills/figma-to-code/scripts/auditar-tokens.mjs src/components/<Nombre>
npx storybook tools test run src/components/<Nombre>/<Nombre>.stories.tsx
```

Todo en verde: 0 errores de tipos, 0 incidencias de tokens, todos los tests pasan (también los de lector de pantalla) y 0 violaciones de accesibilidad. Repasa `references/checklist.md` y construye la tabla **fila del contrato → story que la prueba**, con las filas de teclado, de roles y de lector de pantalla. Si algo falla, corrígelo y repite; si no puedes corregirlo, dilo tal cual y no sigas.

### Fase 7b · Auditoría independiente (puerta de salida)
Lanza el subagente `accessibility-auditor` (herramienta Agent, `subagent_type: "accessibility-auditor"`, nunca `fork`). Pásale **solo** esto:

> Audita la accesibilidad del componente `<Nombre>` en `src/components/<Nombre>`.

Nada más: ni el contrato, ni un resumen de lo hecho, ni la salida de la Fase 7a, ni lo que crees que falla. El auditor empieza sin contexto, saca sus expectativas de Figma y de la APG en vivo antes de leer tu trabajo, ejecuta las pruebas él mismo y no puede escribir.

- `CUMPLE` → Fase 8. Pega su informe en el informe final.
- `NO CUMPLE` → corrige cada hallazgo `bloqueante` e `importante`, repite la Fase 7a y lanza **un auditor nuevo** (no continúes el anterior con SendMessage: tendría tus correcciones como contexto). Como mucho 3 vueltas; si a la tercera sigue sin cumplir, para y enseña al usuario el último informe.
- `NO SE PUEDE VERIFICAR` → enseña al usuario qué no pudo comprobar y por qué (Figma sin autorización, APG no accesible, dependencias). No des el componente por terminado sin su decisión.
- Si crees que un hallazgo es un error del auditor, no lo ignores ni lo corrijas a medias: regla 8.

### Fase 8 · Cierre ✋
- Propón la fila actualizada de Documentación · «De Figma a código» (`Dónde está en el código`: `src/components/<Nombre>`) y, si la hay, la de deuda de accesibilidad. Añádelas en Figma solo tras el sí del usuario (procedimiento en `.claude/skills/figma-component/references/documentacion.md`).
- Informa: archivos creados, tabla contrato → test, resultado de la verificación, el informe del `accessibility-auditor` (veredicto y vueltas que hicieron falta), diferencias con Figma o la APG, lo que el lector virtual no pudo comprobar (sus límites) y las pruebas manuales pendientes con lector de pantalla (VoiceOver + Safari, NVDA + Firefox). El simulador no sustituye a un lector real. Si existe `tests/screen-readers/cases.ts`, añade un caso por cada story `ScreenReader…` nueva.
- Termina con: «Usa la skill /ui-review para ver los componentes cambiados en Storybook».

## Referencias

| Archivo | Cuándo leerlo |
|---|---|
| `references/apg-indice.md` | Fase 2: qué patrón aplica y qué componente de React Aria lo implementa |
| `references/wcag-criterios.md` | Fase 2 y 7: criterios WCAG 2.2 AA que se comprueban siempre |
| `references/patron-codigo.md` | Fase 4: archivos, props, estados, CSS con tokens |
| `references/patron-stories.md` | Fase 5: qué stories, `play` de teclado y de estados |
| `references/patron-lector-pantalla.md` | Fase 2 y 5: qué debe oírse según la APG y cómo se prueba con el lector virtual |
| `references/patron-docs.md` | Fase 6: estructura del MDX |
| `references/checklist.md` | Fase 7a |
| `.claude/agents/accessibility-auditor.md` | Fase 7b: el auditor independiente (solo lectura) |
| `assets/contrato-a11y.md` | Fase 2: plantilla del contrato |
| `assets/Componente.mdx` | Fase 6: plantilla de la documentación |
