/**
 * Tokens de Spinnest como datos, para la documentación de Foundations.
 * Fuente de la verdad: Figma (página "Fundamentos"). Los valores visuales
 * viven en tokens.css; aquí solo hay nombres, usos y contrastes.
 */

export type PaletteToken = {
  /** Nombre en Figma y variable CSS (`--night`). */
  name: string;
  /** Hex de referencia, solo para mostrarlo en la documentación. */
  hex: string;
  /** Nombre de Tailwind que usa el código hoy. */
  tailwind: string;
};

export const palette: PaletteToken[] = [
  { name: 'night', hex: '#17161A', tailwind: 'dark' },
  { name: 'graphite', hex: '#262529', tailwind: 'darkaccent' },
  { name: 'mist-100', hex: '#EDECF9', tailwind: 'light' },
  { name: 'mist-50', hex: '#FCFBFF', tailwind: 'lightaccent' },
  { name: 'slate-500', hex: '#6D6B7B', tailwind: 'neutral' },
  { name: 'slate-400', hex: '#85838F', tailwind: '—' },
  { name: 'slate-300', hex: '#A3A2AD', tailwind: 'neutralaccent' },
  { name: 'violet-500', hex: '#8D81F7', tailwind: 'primary' },
  { name: 'violet-300', hex: '#A499FF', tailwind: 'accent' },
  { name: 'mint-300', hex: '#81F7B6', tailwind: 'secondary' },
  { name: 'red-400', hex: '#F87171', tailwind: '—' },
  { name: 'red-500', hex: '#EF4444', tailwind: 'red-500' },
  { name: 'red-700', hex: '#B91C1C', tailwind: 'red-700' },
  { name: 'black', hex: '#000000', tailwind: 'black' },
  { name: 'white', hex: '#FFFFFF', tailwind: 'white' },
];

export type RoleToken = {
  /** Nombre en Figma, p. ej. `color/text/primary`. */
  figma: string;
  /** Variable CSS, p. ej. `--color-text-primary`. */
  variable: string;
  /** Color de la paleta al que apunta. */
  palette: string;
  hex: string;
  /** Para qué se usa. */
  usage: string;
  /** Contraste tal como lo documenta Figma. */
  contrast: string;
  /** `false` si Figma marca que no cumple AA. */
  passesAA: boolean;
};

export type RoleGroup = { name: string; roles: RoleToken[] };

export const roleGroups: RoleGroup[] = [
  {
    name: 'Fondos',
    roles: [
      {
        figma: 'color/background/page',
        variable: '--color-background-page',
        palette: 'night',
        hex: '#17161A',
        usage: 'Fondo general de las pantallas, cabecera y pie.',
        contrast: 'Texto principal: 15,4:1',
        passesAA: true,
      },
      {
        figma: 'color/background/surface',
        variable: '--color-background-surface',
        palette: 'graphite',
        hex: '#262529',
        usage: 'Campos, tarjetas en hover y contadores.',
        contrast: 'Texto principal: 13,0:1',
        passesAA: true,
      },
    ],
  },
  {
    name: 'Texto',
    roles: [
      {
        figma: 'color/text/primary',
        variable: '--color-text-primary',
        palette: 'mist-100',
        hex: '#EDECF9',
        usage: 'Títulos y texto principal.',
        contrast: '15,4:1 sobre background/page',
        passesAA: true,
      },
      {
        figma: 'color/text/secondary',
        variable: '--color-text-secondary',
        palette: 'slate-300',
        hex: '#A3A2AD',
        usage: 'Texto de apoyo y acciones secundarias.',
        contrast: '7,1:1 sobre page · 6,0:1 sobre surface',
        passesAA: true,
      },
      {
        figma: 'color/text/tertiary',
        variable: '--color-text-tertiary',
        palette: 'slate-500',
        hex: '#6D6B7B',
        usage: 'Ayudas y metadatos poco importantes.',
        contrast: '3,5:1 sobre page · 2,9:1 sobre surface',
        passesAA: false,
      },
      {
        figma: 'color/text/on-action',
        variable: '--color-text-on-action',
        palette: 'black',
        hex: '#000000',
        usage: 'Texto sobre botones de color.',
        contrast: '6,6:1 sobre action/primary',
        passesAA: true,
      },
      {
        figma: 'color/text/primary-hover',
        variable: '--color-text-primary-hover',
        palette: 'mist-50',
        hex: '#FCFBFF',
        usage: 'Texto de los elementos de navegación al pasar el cursor.',
        contrast: '17,5:1 sobre background/page',
        passesAA: true,
      },
    ],
  },
  {
    name: 'Marca y acción',
    roles: [
      {
        figma: 'color/brand',
        variable: '--color-brand',
        palette: 'violet-500',
        hex: '#8D81F7',
        usage: 'Logotipo, enlaces y navegación activa.',
        contrast: '5,7:1 sobre page',
        passesAA: true,
      },
      {
        figma: 'color/action/primary',
        variable: '--color-action-primary',
        palette: 'violet-500',
        hex: '#8D81F7',
        usage: 'Fondo del botón principal.',
        contrast: '6,6:1 con on-action',
        passesAA: true,
      },
      {
        figma: 'color/action/primary-hover',
        variable: '--color-action-primary-hover',
        palette: 'violet-300',
        hex: '#A499FF',
        usage: 'Button primary al pasar el cursor.',
        contrast: '8,6:1 con on-action',
        passesAA: true,
      },
      {
        figma: 'color/action/secondary',
        variable: '--color-action-secondary',
        palette: 'slate-400',
        hex: '#85838F',
        usage: 'Fondo del botón secundario.',
        contrast: '5,6:1 con on-action',
        passesAA: true,
      },
      {
        figma: 'color/action/secondary-hover',
        variable: '--color-action-secondary-hover',
        palette: 'slate-300',
        hex: '#A3A2AD',
        usage: 'Button secondary al pasar el cursor.',
        contrast: '8,3:1 con on-action',
        passesAA: true,
      },
      {
        figma: 'color/action/danger',
        variable: '--color-action-danger',
        palette: 'red-500',
        hex: '#EF4444',
        usage: 'Fondo del botón de peligro.',
        contrast: '5,6:1 con on-action',
        passesAA: true,
      },
      {
        figma: 'color/action/danger-hover',
        variable: '--color-action-danger-hover',
        palette: 'red-400',
        hex: '#F87171',
        usage: 'Button danger al pasar el cursor.',
        contrast: '7,6:1 con on-action',
        passesAA: true,
      },
    ],
  },
  {
    name: 'Bordes y foco',
    roles: [
      {
        figma: 'color/border/default',
        variable: '--color-border-default',
        palette: 'graphite',
        hex: '#262529',
        usage: 'Separadores de cabecera y pie. Decorativo.',
        contrast: 'Solo decorativo: no transmite información',
        passesAA: true,
      },
      {
        figma: 'color/border/focus',
        variable: '--color-border-focus',
        palette: 'violet-500',
        hex: '#8D81F7',
        usage: 'Anillo de foco de 2 px en campos.',
        contrast: '5,7:1 sobre page · cumple 3:1 para no texto',
        passesAA: true,
      },
      {
        figma: 'color/border/selected',
        variable: '--color-border-selected',
        palette: 'violet-500',
        hex: '#8D81F7',
        usage: 'Borde de un selector de álbum elegido.',
        contrast: '5,7:1 sobre page · cumple 3:1 para no texto',
        passesAA: true,
      },
    ],
  },
  {
    name: 'Estado',
    roles: [
      {
        figma: 'color/error',
        variable: '--color-error',
        palette: 'red-500',
        hex: '#EF4444',
        usage: 'Mensajes de error.',
        contrast: '4,8:1 sobre page',
        passesAA: true,
      },
      {
        figma: 'color/success',
        variable: '--color-success',
        palette: 'mint-300',
        hex: '#81F7B6',
        usage: 'Mensajes de éxito (nuevo, aún no se usa en la app).',
        contrast: '13,6:1 sobre page',
        passesAA: true,
      },
    ],
  },
];

export type TextStyleToken = {
  /** Nombre del estilo en Figma. */
  name: string;
  weight: 'Regular' | 'Medium';
  /** Variable CSS del tamaño. */
  sizeVariable: string;
  size: number;
  lineHeight: number;
  usage: string;
  sample: string;
  note?: string;
};

export const textStyles: TextStyleToken[] = [
  { name: 'Portada', weight: 'Medium', sizeVariable: '--font-size-display', size: 72, lineHeight: 80, usage: 'Solo en la portada del sistema.', sample: 'Spinnest' },
  { name: 'Título 1', weight: 'Medium', sizeVariable: '--font-size-title-1', size: 30, lineHeight: 36, usage: 'Título de página. Uno por pantalla.', sample: 'Tu colección de discos, en un solo lugar' },
  { name: 'Título 2', weight: 'Medium', sizeVariable: '--font-size-title-2', size: 24, lineHeight: 32, usage: 'Títulos de sección y de formulario.', sample: 'Todos los álbumes' },
  { name: 'Título de tarjeta', weight: 'Medium', sizeVariable: '--font-size-large', size: 18, lineHeight: 28, usage: 'Nombre de álbum, colección o usuario.', sample: 'Dirt' },
  { name: 'Cuerpo', weight: 'Regular', sizeVariable: '--font-size-body', size: 16, lineHeight: 24, usage: 'Texto general, metadatos y enlaces.', sample: 'Artista: Alice In Chains · Año: 2009 · Género: Rock' },
  { name: 'Campo', weight: 'Regular', sizeVariable: '--font-size-large', size: 18, lineHeight: 28, usage: 'Texto escrito dentro de un campo de formulario.', sample: 'email@email.com' },
  { name: 'Etiqueta', weight: 'Medium', sizeVariable: '--font-size-small', size: 14, lineHeight: 20, usage: 'Etiquetas de los campos de formulario.', sample: 'Nombre de la colección' },
  { name: 'Ayuda', weight: 'Regular', sizeVariable: '--font-size-small', size: 14, lineHeight: 20, usage: 'Feedback y texto de ayuda bajo un campo.', sample: 'La colección debe tener al menos un álbum.' },
  { name: 'Botón', weight: 'Medium', sizeVariable: '--font-size-large', size: 18, lineHeight: 28, usage: 'Etiquetas de todos los botones.', sample: 'Añadir a mis álbumes' },
  { name: 'Enlace', weight: 'Regular', sizeVariable: '--font-size-body', size: 16, lineHeight: 24, usage: 'Texto de los enlaces, en color/brand.', sample: 'Ver detalles', note: 'Subrayado al pasar el cursor.' },
  { name: 'Contador', weight: 'Regular', sizeVariable: '--font-size-caption', size: 12, lineHeight: 16, usage: 'Números dentro de las insignias de navegación.', sample: '12' },
];

export const fontSizes = [
  { variable: '--font-size-display', px: 72 },
  { variable: '--font-size-title-1', px: 30 },
  { variable: '--font-size-title-2', px: 24 },
  { variable: '--font-size-large', px: 18 },
  { variable: '--font-size-body', px: 16 },
  { variable: '--font-size-small', px: 14 },
  { variable: '--font-size-caption', px: 12 },
];

/** Alturas de línea con variable en Figma (line-height/*). */
export const lineHeights = [
  { figma: 'line-height/xsmall', variable: '--line-height-xsmall', px: 16, usage: 'Estilo Contador.' },
  { figma: 'line-height/small', variable: '--line-height-small', px: 20, usage: 'Estilos Etiqueta y Ayuda.' },
  { figma: 'line-height/medium', variable: '--line-height-medium', px: 24, usage: 'Estilos Cuerpo y Enlace.' },
  { figma: 'line-height/large', variable: '--line-height-large', px: 28, usage: 'Estilo Campo.' },
  { figma: 'line-height/xlarge', variable: '--line-height-xlarge', px: 36, usage: 'Estilo Título 1.' },
];

/**
 * Puntos de corte (breakpoint/*). Se usan como min-width: por debajo, móvil.
 * Una variable CSS no funciona dentro de @media, así que los componentes leen este valor
 * con matchMedia (ver Header) en vez de escribir el número.
 */
export const breakpoints = {
  desktop: { figma: 'breakpoint/desktop', variable: '--breakpoint-desktop', px: 768, usage: 'A partir de este ancho, Header usa device=desktop.' },
} as const;

export const spaces = [
  { figma: 'space/1', variable: '--space-1', px: 4 },
  { figma: 'space/2', variable: '--space-2', px: 8 },
  { figma: 'space/3', variable: '--space-3', px: 12 },
  { figma: 'space/4', variable: '--space-4', px: 16 },
  { figma: 'space/5', variable: '--space-5', px: 20 },
  { figma: 'space/6', variable: '--space-6', px: 24 },
  { figma: 'space/8', variable: '--space-8', px: 32 },
  { figma: 'space/10', variable: '--space-10', px: 40 },
];

export const radii = [
  { figma: 'radius/sm', variable: '--radius-sm', value: '4 px', usage: 'Campos de texto.' },
  { figma: 'radius/md', variable: '--radius-md', value: '6 px', usage: 'Miniaturas del mosaico de colección.' },
  { figma: 'radius/card', variable: '--radius-card', value: '16 px', usage: 'Tarjetas e imágenes de álbum.' },
  { figma: 'radius/xl', variable: '--radius-xl', value: '32 px', usage: 'Reservado para superficies grandes.' },
  { figma: 'radius/pill', variable: '--radius-pill', value: 'círculo/pastilla', usage: 'Botones, avatares y contadores.' },
];

export const shapeTokens = [
  {
    figma: 'focus/width',
    variable: '--focus-width',
    value: '2 px',
    usage: 'Los campos al recibir foco dibujan un borde de 2 px con color/border/focus. Hoy el código lo hace con ring-2; no lo quites nunca.',
  },
  {
    figma: 'focus/offset',
    variable: '--focus-offset',
    value: '2 px',
    usage: 'Separación entre el anillo de foco y el control (outline-offset).',
  },
  {
    figma: 'opacity/disabled',
    variable: '--opacity-disabled',
    value: '50 %',
    usage: 'Opacidad de los controles desactivados.',
  },
  {
    figma: 'icon/size',
    variable: '--icon-size',
    value: '24 × 24 px',
    usage: 'Tamaño de los iconos (Icon/*).',
  },
  {
    figma: 'border/width',
    variable: '--border-width',
    value: '2 px',
    usage: 'Línea inferior de la cabecera y superior del pie, en color/border/default. Borde de los campos de TextField.',
  },
  {
    figma: 'size/textarea',
    variable: '--size-textarea',
    value: '160 px',
    usage: 'Alto del campo de TextField en variant=multiline.',
  },
  {
    figma: 'size/card',
    variable: '--size-card',
    value: '272 px',
    usage: 'Ancho máximo de las tarjetas (AlbumCard); por debajo, la tarjeta ocupa el ancho de su contenedor.',
  },
  {
    figma: 'size/avatar',
    variable: '--size-avatar',
    value: '112 px',
    usage: 'Diámetro del avatar de UserCard.',
  },
  {
    figma: 'size/album-selector',
    variable: '--size-album-selector',
    value: '176 px',
    usage: 'Ancho de AlbumSelector.',
  },
  {
    figma: 'size/cover-sm',
    variable: '--size-cover-sm',
    value: '96 px',
    usage: 'Lado de la portada de AlbumSelector.',
  },
  {
    figma: 'size/track',
    variable: '--size-track',
    value: '8 px',
    usage: 'Alto de la pista y del rango seleccionado de RangeSlider.',
  },
  {
    figma: 'size/thumb',
    variable: '--size-thumb',
    value: '24 px',
    usage: 'Diámetro de los tiradores de RangeSlider. Su zona táctil es mayor: --target-min.',
  },
  {
    figma: 'target/min',
    variable: '--target-min',
    value: '44 × 44 px',
    usage: 'Ningún control que se pueda pulsar mide menos. El botón actual (padding 8/16 y texto de 28 px de línea) ya mide 44 de alto.',
  },
];
