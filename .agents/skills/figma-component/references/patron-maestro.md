# Patrón del maestro (página Componentes)

## Dónde vive

Página **Componentes** → frame `Componentes` → frame `familias`. Cada componente es una **familia**:

```
familia · <Nombre>            FRAME, auto-layout vertical, gap space/4
├── <Nombre>                  TEXT, estilo «Título 2», color/text/primary
└── <Nombre>                  COMPONENT_SET (o COMPONENT si no tiene variantes)
    ├── variant=primary, state=default     COMPONENT
    └── …
```

El set conserva el aspecto por defecto de Figma (trazo discontinuo violeta): no le añadas relleno ni trazo. `scripts/maestro.js` crea la familia, combina las variantes, las coloca en rejilla y la sitúa debajo de la última familia.

Componentes compuestos (como Navigation) son **varias familias** (`NavItem`, `Counter`, `Header`, `Footer`) documentadas en una sola página `↳`.

Iconos: componentes sueltos `Icon/<Name>` (inglés, PascalCase: `Icon/Heart`, `Icon/ArrowDown`) de 24×24 en `familia · Icons`. Un icono nuevo se pide al usuario o se genera con `generate_vector_illustration`; nunca se dibuja dentro de otro componente.

## Nombres

- Set: el nombre del componente en inglés y PascalCase, el mismo que tendrá en React: `Button`, `TextField`, `AlbumCard`. Si React Aria Components tiene un componente equivalente, usa su nombre (`TextField`, `Checkbox`, `Slider`). Su página es `↳ <Nombre>` y su familia `familia · <Nombre>`.
- **Propiedades y valores, en inglés y en camelCase**, exactamente como se llaman en el código (React + Storybook). Así Figma y código usan los mismos nombres:
  - Propiedades: `variant`, `state`, `label`, `showIcon`. Las booleanas de visibilidad empiezan por `show…`; las de situación, por `is…` (`isAdded`, `isFollowing`).
  - Valores de variante: en minúsculas y kebab-case: `primary`, `single-line`, `mobile-open`. Una variante de dos valores sí/no se escribe `false` / `true` (Figma la muestra como interruptor).
  - `Tipo` es siempre `variant` (nunca `type`, que choca con el atributo `type` del `<button>`).
- Variantes: `propiedad=valor, propiedad=valor`. Orden de las propiedades: `variant` primero, `state` después, luego el resto.
- Capas internas: en minúscula y en castellano, por su función: `icono`, `texto`, `portada`, `título`, `acciones`.
- Los textos visibles de ejemplo siguen en castellano («Añadir a mis álbumes»).

### Vocabulario ya en uso (reutilízalo)

| Propiedad | Tipo | Valores / por defecto vistos |
|---|---|---|
| `variant` | VARIANT | Button: `primary`, `secondary`, `danger`, `ghost` · TextField: `single-line`, `multiline`, `select` · Message: `error`, `success` |
| `state` | VARIANT | `default`, `hover`, `focus`, `disabled`, `active`, `selected`, `inactive` (TextField: `default`, `focus`, `filled`, `invalid`) |
| `isAdded` | VARIANT | `false`, `true` (AlbumCard: si el álbum está en la colección) |
| `isFollowing` | VARIANT | `false`, `true` (UserCard) |
| `device` | VARIANT | `desktop`, `mobile`, `mobile-open` |
| `label` | TEXT | texto visible del control (y etiqueta de un campo) |
| `value`, `description`, `message` | TEXT | valor de un campo o contador, texto de ayuda, texto de un Message |
| `title`, `name`, `artist`, `username`, `summary` | TEXT | datos de tarjeta |
| `startValue`, `endValue`, `minValue`, `maxValue` | TEXT | rango seleccionado y límites de un deslizador (nombres de React Aria) |
| `showIcon`, `showWishlist`, `showCounter`, `showEdit`, `showMarks` | BOOLEAN | visibilidad de una capa opcional |
| `icon` | INSTANCE_SWAP | por defecto `Icon/Heart` |

El estado de reposo es siempre `default`. Si necesitas una propiedad o un valor que no está en la tabla, usa el nombre que tiene en React Aria Components (`isDisabled` → valor `disabled`, `isSelected` → `selected`, `isInvalid` → `invalid`) y pregunta antes de crearlo.

### Qué es `state` en código

`state` solo existe en Figma, como matriz visual. En código no es una prop: `hover` y `focus` los pone React Aria (`[data-hovered]`, `[data-focus-visible]`); `disabled` → `isDisabled`, `selected` → `isSelected`, `active` → `isCurrent` (`aria-current`), `invalid` → `isInvalid`; `filled` es tener valor.

### Qué hace cada estado (para mantener la coherencia)

- **hover**: cambia el relleno al rol `-hover` correspondiente (`color/action/primary-hover`…).
- **focus**: capa `anillo de foco` (RECTANGLE en posición absoluta, 4 px fuera del componente por cada lado, trazo `INSIDE` de `focus/width` en `color/border/focus`, mismo radio que el componente, restricciones `STRETCH`). El componente no cambia de tamaño y no recorta su contenido. Créala con `anilloFoco(T, variante, 'radius/pill')` de `maestro.js`.
- **disabled**: opacidad de la variante al 50 %.
- **selected**: trazo `border/width` con `color/border/selected`.
- **invalid**: trazo y mensaje en `color/error`.

## Construcción de cada variante

- Auto-layout siempre (`figma.createComponent()` + `layoutMode`), tamaño `HUG` salvo que el componente tenga ancho fijo de diseño (tarjetas, campos).
- Enlaza **todas** las medidas: `itemSpacing` y `padding*` → `space/*`; radios → `radius/*`; grosores de trazo → `border/width` o `focus/width`; alto mínimo de un control táctil → `target/min`.
- Rellenos y trazos → variables de **Roles**. Textos: estilo de texto + relleno `color/text/*`.
- Las propiedades TEXT, BOOLEAN e INSTANCE_SWAP se crean en el set y se enlazan en cada variante a la capa por su nombre (`maestro.js` → `propiedades`).
- `description` del set: una frase de propósito y, si aplica, cuándo usar otro componente. Ejemplo real: «Lanza una acción: añadir un álbum, seguir a un usuario, eliminar. Si lleva a otra página, usa Link.» Las variantes no llevan descripción.

## Ejemplo de llamada (tokens.js + maestro.js + esto)

```js
await irA('Componentes'); // primero la página: así las variantes nacen donde van a vivir
const T = await cargarTokens();
const variantes = [];
for (const variant of ['neutral', 'brand']) {
  for (const state of ['default', 'hover']) {
    const c = T.componente(`variant=${variant}, state=${state}`, 'HORIZONTAL', {
      gap: 'space/1', padY: 'space/1', padX: 'space/3', radio: 'radius/pill',
      relleno: variant === 'brand' ? 'color/brand' : 'color/background/surface',
      alinear: 'CENTER',
    });
    await T.texto(c, 'Rock', 'Etiqueta', variant === 'brand' ? 'color/text/on-action' : 'color/text/primary', { nombre: 'texto' });
    variantes.push(c);
  }
}
return await crearFamilia(T, {
  nombre: 'Tag',
  descripcion: 'Clasifica un álbum por género o formato. No es interactiva: para filtrar usa Button.',
  variantes,
  columnas: 2,
  propiedades: [{ nombre: 'label', tipo: 'TEXT', defecto: 'Rock', capa: 'texto' }],
});
```
