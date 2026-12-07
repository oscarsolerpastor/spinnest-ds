# Patrón de la Ficha del componente (página `↳ <Nombre>`)

Ejemplo canónico: página `↳ Button`, frame `Ficha del componente` (nodo `4011:2`). Ante cualquier duda, inspecciónalo con `get_metadata` y `get_screenshot`.

**Plantilla en Figma:** la página `Plantilla · Ficha de componente` (después de `Documentación`, frame `4035:3`) tiene la misma ficha con huecos discontinuos en lugar de instancias y, en cada texto, la indicación de qué escribir. Es para quien documente a mano (duplicar la página, renombrarla `↳ Nombre`, moverla antes de `Documentación`) y sirve de referencia de redacción. La skill no la duplica: genera la ficha con `ficha.js`, que produce la misma estructura. Si cambias el patrón, cambia `ficha.js` y regenera la plantilla con `SPEC.plantilla = true` (ver al final).

## Árbol de capas

```
Ficha del componente        1600 px, vertical, gap space/10, padding 64 (sin token), fondo color/background/page
├── Cabecera                vertical, gap space/2
│   ├── Componente          «Etiqueta» · color/brand
│   ├── Título              horizontal, gap space/4, centrado
│   │   ├── <Nombre>        «Título 1» · color/text/primary
│   │   └── Estado          píldora: padding space/1 × space/2, radius/pill, fondo color/background/surface
│   │       └── Estable · 1.0   «Ayuda» · color/success
│   ├── <descripción>       «Cuerpo» · color/text/secondary · ancho completo
│   └── Nota                padding space/2 × space/4, radius/sm, fondo surface
│       └── El componente maestro está en la página Componentes · <Nombre>   «Ayuda» · color/text/primary
├── Variantes               vertical, gap space/4   (una sección por familia en componentes compuestos)
│   ├── Variantes           «Título 2» · color/text/primary
│   ├── <explicación>       «Cuerpo» · secondary: tipos, estados, «Propiedades: …» y qué cambia en cada estado
│   └── Matriz              vertical, gap space/4
│       ├── Columnas        horizontal, gap space/4: esquina (176×1) + una cabecera por valor («Ayuda» · secondary)
│       └── <Fila>          horizontal, gap space/4, centrado
│           ├── etiqueta    176 px («Ayuda» · secondary)
│           └── <Fila> <Columna>   celda: padding space/6 × space/4, trazo 1 px discontinuo [6,6] color/brand, instancia centrada
├── Anatomía
│   ├── Anatomía            «Título 2»
│   └── Anatomía            horizontal, gap space/10
│       ├── Lienzo          720×212 mín., trazo discontinuo brand; instancia centrada y por cada parte:
│       │                   guía (1,5×32) + punto (7 px) + número (círculo 24 px, radius/pill, color/brand,
│       │                   «Etiqueta» · color/text/on-action), arriba o abajo de la instancia
│       └── Leyenda         vertical, gap space/6; por parte: número + texto (nombre «Título de tarjeta», regla «Ayuda»)
├── Uso
│   └── Uso                 horizontal, gap space/6: tarjetas «Haz» y «No hagas»
│       └── Haz             radius/card, trazo border/width color/border/default
│           ├── ejemplo     padding space/8 × space/6, fondo surface, instancias reales centradas
│           └── texto       padding space/6, gap space/2: cabecera (icono ✓/ⓘ + título «Título de tarjeta»
│                           en color/success / color/error) + frase «Cuerpo» · color/text/primary
└── Accesibilidad y código  dos filas de dos tarjetas (surface, radius/card, padding space/6, gap space/3)
    ├── Nombre accesible    qué lo nombra y cuándo hace falta aria-label
    ├── Teclado             filas «tecla»: keycap (trazo 1 px color/text/tertiary, radius/sm) + efecto
    ├── Estados             estados que existen + contrastes medidos («no llega a AA» y remisión a
    │                       Documentación · Deuda de accesibilidad si alguno < 4,5:1)
    └── En código (hoy)     bloque «código» monoespaciado sobre color/background/page + «Siguiente paso»
```

## Cómo se escriben los textos

- **Descripción**: verbo + qué hace + cuándo usar otro componente. «Lanza una acción en la página: añadir un álbum, seguir a un usuario, eliminar. Si lleva a otra página, usa Link.»
- **Explicación de Variantes**: «Cuatro variantes en cuatro estados. Propiedades: variant, state, label, showIcon e icon. En hover el fondo cambia al rol -hover; en focus se dibuja un anillo de 2 px separado 2 px; en disabled la opacidad baja al 50 %.» Las propiedades y los valores se escriben tal cual (inglés, camelCase); el resto de la frase, en castellano.
- **Anatomía**: una regla por parte, con su medida y su token: «Píldora de 44 px de alto (padding 8 / 16 px) y radio radius/pill.»
- **Haz / No hagas**: una frase imperativa y concreta; el ejemplo usa instancias reales con textos del dominio.
- **Estados**: cifras de `auditar.js` con `CONTRASTES = true`, con coma decimal: «primary 6,6:1, secondary 4,0:1 (no llega a AA)».
- Castellano, frases cortas, sin jerga; números con coma decimal y espacio antes de `%`.

## SPEC para `scripts/ficha.js`

```js
const SPEC = {
  maestroId: '4008:95',               // set (o componente) principal
  nombre: 'Button',                   // título de la ficha y página «↳ Button»
  estado: 'Estable · 1.0',
  descripcion: 'Lanza una acción en la página: …',
  // nota: '…',                       // opcional; por defecto «El componente maestro está en la página Componentes · <nombre>»
  variantes: [{                       // una entrada por familia; componentes compuestos: varias, cada una con su maestroId
    titulo: 'Variantes',
    texto: 'Cuatro tipos en cuatro estados. Propiedades: …',
    filas: { prop: 'variant', valores: ['primary', 'secondary', 'danger', 'ghost'] },      // opcional
    columnas: { prop: 'state', valores: ['default', 'hover', 'focus', 'disabled'] },        // opcional
    fijas: { label: 'Añadir a mis álbumes' },                                               // props de todas las celdas
    porFila: { secondary: { label: 'Eliminar de mis álbumes' }, ghost: { showIcon: true } },
  }],
  anatomia: {
    props: { showIcon: true },
    partes: [
      { nombre: 'Icono', capa: 'icono', lado: 'arriba', texto: 'Opcional y decorativo: …' },
      { nombre: 'Texto', capa: 'texto', lado: 'arriba', texto: 'Un verbo que dice qué pasa al pulsar: …' },
      { nombre: 'Contenedor', lado: 'abajo', texto: 'Píldora de 44 px de alto …' },   // sin capa = la instancia entera
    ],
  },
  uso: {
    haz: { texto: 'Una sola acción principal por formulario. …', ejemplos: [{ props: { variant: 'secondary', label: 'Volver a Colecciones' } }, { props: { label: 'Crear Colección' } }] },
    noHagas: { texto: 'No pongas dos botones principales juntos: …', ejemplos: [{ props: { label: 'Volver a Colecciones' } }, { props: { label: 'Crear Colección' } }] },
  },
  accesibilidad: {
    nombreAccesible: 'El texto visible. …',
    teclado: [['Tab', 'Lleva el foco al botón.'], ['Intro o Espacio', 'Lo activa.']],
    estados: 'default, hover, focus y disabled en las cuatro variantes. Contraste de texto sobre el fondo: …',
    codigo: '<button className="…">Añadir a mis álbumes</button>',
    notaCodigo: 'Hoy cada botón repite sus clases de Tailwind. Siguiente paso: …',
  },
};
return await crearFicha(SPEC);
```

Las claves de `props` son los nombres que se ven en Figma (`label`, `showIcon`), sin el sufijo `#123:4`; `T.instancia` las traduce.

Si la llamada no cabe en 50 000 caracteres o falla a medias: la primera llamada con `secciones: ['cabecera', 'variantes']`; las siguientes con `fichaId` (devuelto por la primera) y `secciones: ['anatomia', 'uso', 'accesibilidad']`.

### Modo plantilla

Con `plantilla: true` no hace falta `maestroId`: cada instancia se sustituye por un `hueco` (trazo discontinuo `color/text/tertiary`, radio `radius/sm`, etiqueta «variant-a · default»). Opciones extra:
- `pagina`: nombre de la página (por defecto `↳ <nombre>`); `despuesDe`: página detrás de la que se inserta (por defecto, antes de `Documentación`).
- En `anatomia.partes`, `posicion` (0–1) sitúa el marcador sobre el hueco; en `uso.*.ejemplos`, `etiqueta` es el texto del hueco.

Para regenerar la plantilla: borra la página `Plantilla · Ficha de componente` (pide permiso) y ejecuta `ficha.js` con `plantilla: true`, `pagina: 'Plantilla · Ficha de componente'`, `despuesDe: 'Documentación'`, `nombre: 'Nombre del componente'`, `estado: 'Borrador · 0.1'`, filas `variant-a/b/c`, columnas `default/hover/focus/disabled` y, como textos, las indicaciones de «Cómo se escriben los textos».

## Después de construir

1. `auditar.js` con `RAIZ_ID = fichaId`: 0 incidencias.
2. Una captura (`get_screenshot` de la ficha) y compárala con la de `↳ Button`: textos sin cortar, nada solapado, marcadores de anatomía sobre la parte correcta.
3. Corrige solo lo que falle, con un script dirigido; no rehagas la ficha.
