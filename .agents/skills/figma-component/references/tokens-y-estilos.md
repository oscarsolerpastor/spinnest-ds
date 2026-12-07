# Tokens y estilos

Lee siempre los valores vivos con `scripts/inspeccionar.js`; esta lista es una guía y puede haberse quedado atrás. Si Figma y esta lista no coinciden, manda Figma (y avisa para actualizar la skill).

## Colecciones de variables

| Colección | Modo | Uso en componentes |
|---|---|---|
| **Roles** (`color/...`) | Oscuro | **Único origen de color** para rellenos, trazos y textos |
| **Medidas** | Valor | `space/*`, `radius/*`, `border/width`, `focus/width`, `target/min`, `font-size/*`, `font-family/base` |
| **Palette** (`palette/...`) | Valor | Solo la usan los roles. Nunca se enlaza directamente desde un componente |

### Roles

| Rol | Para qué |
|---|---|
| `color/background/page` | fondo de la página y de la ficha |
| `color/background/surface` | tarjetas, superficies elevadas, píldoras |
| `color/text/primary` · `secondary` · `tertiary` | texto principal, secundario, ayudas (tertiary no llega a AA: solo decoración o texto grande) |
| `color/text/on-action` | texto sobre un relleno de acción |
| `color/text/primary-hover` | texto enlazado en hover |
| `color/brand` | marca, enlaces, marcadores de la ficha |
| `color/action/primary` · `-hover` | acción principal |
| `color/action/secondary` · `-hover` | acción secundaria |
| `color/action/danger` · `-hover` | acción destructiva |
| `color/border/default` · `focus` · `selected` | bordes, anillo de foco, selección |
| `color/error` · `color/success` | mensajes y estados |

Si un componente necesita un color sin rol (p. ej. un aviso ámbar), **propón el rol nuevo** (nombre `color/<grupo>/<uso>` y a qué valor de Palette apuntaría) y espera. No enlaces Palette «de momento».

### Medidas

- Espacio: `space/1` 4 · `space/2` 8 · `space/3` 12 · `space/4` 16 · `space/5` 20 · `space/6` 24 · `space/8` 32 · `space/10` 40.
- Radios: `radius/sm` 4 · `radius/md` 6 · `radius/card` 16 · `radius/xl` 32 · `radius/pill` 9999.
- Trazos: `border/width` 2 · `focus/width` 2. Alto táctil mínimo: `target/min` 44.
- Fuente: `font-size/caption` 12 · `small` 14 · `body` 16 · `large` 18 · `title-2` 24 · `title-1` 30 · `display` 72.

Medidas que no son tokens y se aceptan: anchos y altos de diseño (tarjeta de 272 px, columna de etiqueta de 176 px), el padding 64 de la ficha, trazos guía de 1 px de la ficha y grosores de trazo dentro de los iconos.

## Estilos de texto (Atkinson Hyperlegible Next)

| Estilo | Uso |
|---|---|
| `Título 1` (Medium 30) | nombre del componente en la ficha |
| `Título 2` (Medium 24) | títulos de sección y de familia |
| `Título de tarjeta` (Medium 18) | títulos de tarjeta |
| `Cuerpo` (Regular 16) | texto corrido |
| `Etiqueta` (Medium 14) | etiquetas de campo, sobretítulos, números |
| `Ayuda` (Regular 14) | ayudas, cabeceras de matriz, metadatos |
| `Botón` (Medium 18) | texto de botón |
| `Enlace` (Regular 16) | enlaces |
| `Contador` (Regular 12) | cifras de contador |
| `Campo` (Regular 18) | valor dentro de un campo |
| `Portada` (Medium 72) | solo la portada |

Código: no hay estilo; se usa Atkinson Hyperlegible Mono Regular con `font-size/small` (`T.codigo`).

## Lista negra (heredados del UI Kit original)

- Estilos de texto: `Body Text`, `Heading Text`, `Title Text`, `Small Text` (Lexend Deca).
- Estilos de color: `Primary`, `Accent`, `Secondary`, `Dark`, `Dark Accent`, `Light`, `Light Accent`, `Neutral`, `Neutral Accent`.

Efecto válido: `Elevación/Imagen` (sombra de portadas).

## Del nombre de Figma al de código (referencia)

`color/text/primary` → `var(--color-text-primary)` · `space/4` → `var(--space-4)` · `palette/violet-500` → `var(--violet-500)`. Lo implementa el paso de código, no esta skill.
