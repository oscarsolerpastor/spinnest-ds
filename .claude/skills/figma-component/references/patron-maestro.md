# Patrón del maestro (página Componentes)

## Dónde vive

Página **Componentes** → frame `Componentes` → frame `familias`. Cada componente es una **familia**:

```
familia · <Nombre>            FRAME, auto-layout vertical, gap space/4
├── <Nombre>                  TEXT, estilo «Título 2», color/text/primary
└── <Nombre>                  COMPONENT_SET (o COMPONENT si no tiene variantes)
    ├── Tipo=Principal, Estado=Normal     COMPONENT
    └── …
```

El set conserva el aspecto por defecto de Figma (trazo discontinuo violeta): no le añadas relleno ni trazo. `scripts/maestro.js` crea la familia, combina las variantes, las coloca en rejilla y la sitúa debajo de la última familia.

Componentes compuestos (como Navegación) son **varias familias** (`Elemento de navegación`, `Contador`, `Cabecera`, `Pie de página`) documentadas en una sola página `↳`.

Iconos: componentes sueltos `Icono/<Nombre>` de 24×24 en `familia · Iconos`. Un icono nuevo se pide al usuario o se genera con `generate_vector_illustration`; nunca se dibuja dentro de otro componente.

## Nombres

- Set: el nombre del componente, en castellano y con mayúscula inicial solo en la primera palabra: `Botón`, `Campo de texto`, `Tarjeta de álbum`.
- Variantes: `Propiedad=Valor, Propiedad=Valor`. Orden de las propiedades: `Tipo` primero, `Estado` después, luego el resto.
- Capas internas: en minúscula y en castellano, por su función: `icono`, `texto`, `portada`, `título`, `acciones`.

### Vocabulario ya en uso (reutilízalo)

| Propiedad | Tipo | Valores / por defecto vistos |
|---|---|---|
| `Tipo` | VARIANT | Botón: `Principal`, `Secundario`, `Peligro`, `Fantasma` · Campo de texto: `Línea`, `Multilínea`, `Selector` · Mensaje: `Error`, `Éxito` |
| `Estado` | VARIANT | `Normal`, `Hover`, `Foco`, `Desactivado`, `Activo`, `Seleccionado`, `Inactivo` (Campo de texto usa `Reposo`, `Foco`, `Relleno`, `Error`) |
| `Colección` | VARIANT | `Sin añadir`, `Añadida` |
| `Seguimiento` | VARIANT | `No sigues`, `Sigues` |
| `Dispositivo` | VARIANT | `Escritorio`, `Móvil`, `Móvil abierto` |
| `Texto` | TEXT | texto visible del control |
| `Título`, `Artista` | TEXT | datos de tarjeta |
| `Mostrar icono`, `Mostrar wishlist` | BOOLEAN | visibilidad de una capa opcional |
| `Icono` | INSTANCE_SWAP | por defecto `Icono/Corazón` |

Para el estado de reposo usa `Normal` (es el más extendido). Si el componente es un campo de formulario, pregunta si prefiere `Reposo` como Campo de texto.

### Qué hace cada estado (para mantener la coherencia)

- **Hover**: cambia el relleno al rol `-hover` correspondiente (`color/action/primary-hover`…).
- **Foco**: capa `anillo de foco` (RECTANGLE en posición absoluta, 4 px fuera del componente por cada lado, trazo `INSIDE` de `focus/width` en `color/border/focus`, mismo radio que el componente, restricciones `STRETCH`). El componente no cambia de tamaño y no recorta su contenido. Créala con `anilloFoco(T, variante, 'radius/pill')` de `maestro.js`.
- **Desactivado**: opacidad de la variante al 50 %.
- **Seleccionado**: trazo `border/width` con `color/border/selected`.
- **Error**: trazo y mensaje en `color/error`.

## Construcción de cada variante

- Auto-layout siempre (`figma.createComponent()` + `layoutMode`), tamaño `HUG` salvo que el componente tenga ancho fijo de diseño (tarjetas, campos).
- Enlaza **todas** las medidas: `itemSpacing` y `padding*` → `space/*`; radios → `radius/*`; grosores de trazo → `border/width` o `focus/width`; alto mínimo de un control táctil → `target/min`.
- Rellenos y trazos → variables de **Roles**. Textos: estilo de texto + relleno `color/text/*`.
- Las propiedades TEXT, BOOLEAN e INSTANCE_SWAP se crean en el set y se enlazan en cada variante a la capa por su nombre (`maestro.js` → `propiedades`).
- `description` del set: una frase de propósito y, si aplica, cuándo usar otro componente. Ejemplo real: «Lanza una acción: añadir un álbum, seguir a un usuario, eliminar. Si lleva a otra página, usa Enlace.» Las variantes no llevan descripción.

## Ejemplo de llamada (tokens.js + maestro.js + esto)

```js
await irA('Componentes'); // primero la página: así las variantes nacen donde van a vivir
const T = await cargarTokens();
const variantes = [];
for (const tipo of ['Neutra', 'Marca']) {
  for (const estado of ['Normal', 'Hover']) {
    const c = T.componente(`Tipo=${tipo}, Estado=${estado}`, 'HORIZONTAL', {
      gap: 'space/1', padY: 'space/1', padX: 'space/3', radio: 'radius/pill',
      relleno: tipo === 'Marca' ? 'color/brand' : 'color/background/surface',
      alinear: 'CENTER',
    });
    await T.texto(c, 'Rock', 'Etiqueta', tipo === 'Marca' ? 'color/text/on-action' : 'color/text/primary', { nombre: 'texto' });
    variantes.push(c);
  }
}
return await crearFamilia(T, {
  nombre: 'Etiqueta',
  descripcion: 'Clasifica un álbum por género o formato. No es interactiva: para filtrar usa Botón.',
  variantes,
  columnas: 2,
  propiedades: [{ nombre: 'Texto', tipo: 'TEXT', defecto: 'Rock', capa: 'texto' }],
});
```
