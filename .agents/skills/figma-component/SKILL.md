---
name: figma-component
description: Crea un componente nuevo en el sistema de diseño de Spinnest en Figma (archivo UN5ZJh6DfcubzUtEWpEHjH) siguiendo el patrón de la casa - maestro con variantes en la página Componentes, página «↳ Nombre» con su Ficha del componente (Cabecera, Variantes, Anatomía, Uso, Accesibilidad y código) y filas propuestas para la página Documentación. Úsala siempre que se pida crear, añadir, diseñar o documentar un componente en el Figma de Spinnest, aunque no se diga «skill». No la uses para cambiar un token o un componente existente ni para escribir el componente en React.
---

# Crear un componente en el Figma de Spinnest

Archivo: **Spinnest App - Design System** · file key `UN5ZJh6DfcubzUtEWpEHjH`.
Figma es la única fuente de la verdad (ver `AGENTS.md`). Esta skill crea el componente **solo en Figma**; el código React y sus stories son otro paso (`/write-stories`).

## Antes de empezar

1. Carga la guía oficial de Figma: `get_figma_skill` con `skill://figma/figma-use/SKILL.md` y `skill://figma/figma-generate-library/SKILL.md`. En cada `use_figma` pasa `skillNames: "figma-component,resource:figma-use,resource:figma-generate-library"`.
2. `create_session` con el file key y una descripción corta; reutiliza el `sessionId` en todas las llamadas.

## Reglas duras

1. **Mismos nombres en Figma y en código.** Componentes en inglés y PascalCase (`Button`, `AlbumCard`); propiedades y valores de variante en inglés y camelCase (`variant=primary`, `state=hover`, `showIcon`), como las props de React; capas internas y prosa, en castellano. Sigue el vocabulario de `references/patron-maestro.md` y no inventes alias.
2. **Solo variables y estilos de texto.** Ningún color, padding, gap, radio, grosor de borde o tamaño de fuente sin enlazar a una variable. Los colores salen siempre de la colección **Roles** (`color/...`), nunca de **Paleta**. Nunca uses los estilos heredados (`Body Text`, `Heading Text`, `Title Text`, `Small Text`, `Primary`, `Accent`…). Los helpers de `scripts/tokens.js` lanzan un error si un token no existe: no lo sustituyas por un valor en crudo.
3. **Si falta un token, un estilo o una variante, o el patrón no encaja con lo que se pide: para, describe la diferencia y pregunta.** No decidas tú.
4. **Solo modo Oscuro.**
5. **Reutiliza, no redibujes.** Si el componente contiene iconos, botones u otros componentes existentes, usa instancias. Nunca desvincules una instancia.
6. **Pide confirmación** en los dos puntos marcados (✋) antes de escribir en Figma.

## Flujo

### Fase 0 · Brief (sin tocar Figma)
Copia la plantilla `assets/brief.md` en la conversación y rellénala con lo que dijo el usuario. Pregunta solo lo que falte; no inventes propósito, estados ni textos de ejemplo. Los textos de ejemplo usan el dominio de la app (álbumes, colecciones, usuarios, wishlist).

### Fase 1 · Inspección (solo lectura)
Ejecuta `scripts/inspeccionar.js` (cambia `NOMBRE` al nombre del componente). Comprueba:
- que no existe ya una familia, un set o una página `↳` con ese nombre;
- qué componentes existentes puede reutilizar (iconos `Icon/*`, `Button`…);
- que todos los roles, medidas y estilos de texto que necesitará existen (lista en la salida).
Si algo falta → regla 3.

### Fase 2 · Propuesta de API ✋
Presenta al usuario una tabla con cada propiedad (nombre exacto, tipo `VARIANT`/`TEXT`/`BOOLEAN`/`INSTANCE_SWAP`, valores y valor por defecto), la matriz de variantes resultante y los tokens que usará cada parte. Espera su sí.

### Fase 3 · Maestro
Lee `references/patron-maestro.md`. Construye cada variante con los helpers de `scripts/tokens.js` y crea el set y su familia con `scripts/maestro.js`. Después ejecuta `scripts/auditar.js` sobre el set: **0 incidencias**. Haz una captura del set.

### Fase 4 · Página y ficha
Lee `references/patron-ficha.md` (la página `Plantilla · Ficha de componente` de Figma muestra la estructura y qué escribir en cada texto). Rellena el objeto `SPEC` y ejecuta `scripts/tokens.js` + `scripts/ficha.js` en una sola llamada: crea la página `↳ <Nombre>` antes de `Documentación` y construye la Ficha con instancias del maestro. Las cifras de contraste de la tarjeta *Estados* salen de `auditar.js` (modo `contrastes`), nunca estimadas. Audita la ficha y haz una captura; compárala con la de Button (página `↳ Button`).

### Fase 5 · Documentación ✋
Lee `references/documentacion.md`. Redacta la fila de **De Figma a código** y, si hay contrastes por debajo de 4,5:1 u otros problemas, las de **Deuda de accesibilidad**. Enséñalas y añádelas solo tras el sí del usuario.

### Fase 6 · Verificación e informe
Repasa `references/checklist.md`. Informa al usuario de: páginas y nodos creados (con enlace `https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/?node-id=<id>`), diferencias o tokens que faltaban, deuda de accesibilidad añadida y el siguiente paso (implementar en código con tokens y `/write-stories`).

## Cómo usar los scripts

`use_figma` no guarda estado entre llamadas: cada script es texto que pegas en `code`.
- `tokens.js` es un preludio: pégalo **al principio** de cualquier llamada que escriba (maestro, ficha, documentación).
- `maestro.js` y `ficha.js` definen funciones; pégalos después de `tokens.js` y termina con la llamada (`return await crearFamilia(...)` o `return await crearFicha(SPEC)`).
- `inspeccionar.js` y `auditar.js` se ejecutan solos; edita las constantes de su primera línea.
- Respeta el límite de 50 000 caracteres por llamada. Si te pasas, separa la ficha en dos llamadas (ver `patron-ficha.md`).
- Sigue las reglas de `figma-use`: devuelve siempre los ids creados y, si una llamada falla, obedece `safeToRetryWithoutCanvasRead`.

## Referencias

| Archivo | Cuándo leerlo |
|---|---|
| `references/patron-maestro.md` | Fase 2 y 3: nombres, propiedades, estados, tokens por parte |
| `references/patron-ficha.md` | Fase 4: estructura exacta de la Ficha y el formato de `SPEC` |
| `references/tokens-y-estilos.md` | Siempre que dudes de qué token o estilo usar |
| `references/documentacion.md` | Fase 5 |
| `references/checklist.md` | Fase 6 |
