/**
 * Qué deben anunciar VoiceOver y NVDA en cada story `ScreenReader…`.
 *
 * Cada caso repite, con un lector real, el contrato de una story que el
 * simulador (`@guidepup/virtual-screen-reader`) ya comprueba en cada PR. Los
 * lectores reales no dicen lo mismo ni en el mismo orden («Menú, collapsed,
 * button» en VoiceOver, «Menú button collapsed» en NVDA), así que no se compara
 * el texto exacto: cada paso lista patrones que tienen que aparecer, en
 * cualquier orden, en lo que el lector dijo durante ese paso.
 *
 * Los patrones de rol y estado aceptan las palabras en inglés (los runners de
 * CI) y en castellano (un Mac o un Windows en español).
 */

/** Pulsa una tecla y escucha lo que dice el lector. */
export interface PressStep {
  press: 'Tab' | 'Enter' | 'Space' | 'Escape' | 'ArrowRight' | 'ArrowDown';
  /** Patrones que tienen que oírse tras la pulsación. Vacío: solo se pulsa. */
  hear: RegExp[];
}

/** Lee hacia delante (VO+→ en VoiceOver, ↓ en el modo exploración de NVDA). */
export interface ReadStep {
  /** Se lee elemento a elemento hasta oír todos los patrones o llegar a `max`. */
  read: RegExp[];
  max?: number;
}

export type Step = PressStep | ReadStep;

export interface Case {
  /** Carpeta del componente en `src/components/` y archivo de stories. */
  file: string;
  /** Nombre de la story exportada (`exportName` en el índice de Storybook). */
  story: string;
  /** El contrato, como en el comentario `// Lector de pantalla · «…»` de la story. */
  contract: string;
  /** Lo que el simulador no detecta y el lector real sí debe anunciar. */
  realOnly?: string;
  steps: Step[];
}

// Roles -------------------------------------------------------------------

const BUTTON = /button|botón/i;
/** Un botón que abre una lista: VoiceOver dice «pop-up button», NVDA a veces «combo box». */
const POPUP_BUTTON = /button|botón|combo ?box|cuadro combinado|pop-?up|emergente/i;
const LINK = /link|enlace|vínculo/i;
const CHECKBOX = /check ?box|casilla/i;
const SLIDER = /slider|deslizante|regulador/i;
/** VoiceOver: «edit text»; NVDA: «edit». */
const TEXTBOX = /edit|text ?field|text ?box|campo de texto|edición/i;
const IMAGE = /image|graphic|imagen|gráfico/i;
const ARTICLE = /article|artículo/i;
const HEADING = /heading|encabezado/i;
const LEVEL_3 = /level 3|nivel 3/i;
const GROUP = /group|grupo|agrupación/i;
const BANNER = /banner|encabezado|cabecera/i;
const NAVIGATION = /navigation|navegación/i;

// Estados -----------------------------------------------------------------

const NOT_EXPANDED = /collapsed|not expanded|contraído|no expandido/i;
const EXPANDED = /(?<!not |un|no )expanded|(?<!no )expandido/i;
const NOT_CHECKED = /unchecked|not checked|no marcad[oa]|no seleccionad[oa]/i;
const CHECKED = /(?<!un|not )checked|(?<!no )marcad[oa]|(?<!no )seleccionad[oa]/i;
/** VoiceOver: «dimmed»; NVDA: «unavailable». */
const DISABLED = /dimmed|unavailable|disabled|atenuado|no disponible|desactivado/i;
const CURRENT_PAGE = /current page|página actual/i;
/** VoiceOver: «invalid data»; NVDA: «invalid entry». */
const INVALID = /invalid|no válid/i;
const REQUIRED = /required|obligatori|necesari/i;

/**
 * Un texto de la interfaz como patrón: sin distinguir mayúsculas, con
 * cualquier espacio o una coma entre palabras (las pausas que mete cada lector),
 * la puntuación final de cada palabra opcional (un lector puede quitarla) y el
 * apóstrofo tipográfico igual que el recto.
 */
export function text(value: string): RegExp {
  const pattern = value
    .trim()
    .split(/\s+/)
    .map((word) => {
      const bare = word.replace(/[.,:;]+$/, '');
      const escaped = bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]?\\s?");
      return `${escaped}[.,:;]?`;
    })
    .join('[\\s,]+');
  return new RegExp(pattern, 'i');
}

const ERROR = 'La colección debe tener al menos un nombre y un álbum.';
const SUCCESS = 'Colección guardada.';

export const cases: Case[] = [
  {
    file: 'AlbumCard/AlbumCard',
    story: 'ScreenReaderToggle',
    contract: 'Cada control nombra el álbum; al añadir, el botón anuncia la acción contraria',
    realOnly: 'El nombre nuevo del botón enfocado se anuncia solo, sin volver a pedir el foco.',
    steps: [
      { press: 'Tab', hear: [LINK, text('Ver detalles de Dirt')] },
      { press: 'Tab', hear: [BUTTON, text('Añadir a mis álbumes: Dirt')] },
      { press: 'Enter', hear: [text('Eliminar de mis álbumes: Dirt')] },
      { press: 'Tab', hear: [BUTTON, text('Añadir a mi wishlist: Dirt')] },
    ],
  },
  {
    file: 'AlbumSelector/AlbumSelector',
    story: 'ScreenReaderStates',
    contract: 'Se anuncia como checkbox con álbum y artista, y su estado',
    realOnly: 'Al marcar con Espacio se anuncia «checked» (el simulador lee `checked` como atributo).',
    steps: [
      { press: 'Tab', hear: [CHECKBOX, text('Dirt'), text('Alice In Chains'), NOT_CHECKED] },
      { press: 'Space', hear: [CHECKED] },
      { press: 'Tab', hear: [CHECKBOX, text('Dirt'), CHECKED] },
    ],
  },
  {
    file: 'AlbumSelector/AlbumSelector',
    story: 'ScreenReaderGroup',
    contract: 'En grupo, se anuncia el nombre del grupo al entrar',
    steps: [{ read: [GROUP, text('Álbumes'), CHECKBOX, text('Dirt'), NOT_CHECKED], max: 8 }],
  },
  {
    file: 'Button/Button',
    story: 'ScreenReaderTab',
    contract: 'Tab anuncia rol y nombre; el botón desactivado se lee como "disabled" aunque no reciba el foco',
    steps: [
      { read: [text('Añadir a mis álbumes'), DISABLED, text('Cancelar')], max: 6 },
      { press: 'Tab', hear: [BUTTON, text('Cancelar')] },
    ],
  },
  {
    file: 'CollectionCard/CollectionCard',
    story: 'ScreenReaderTab',
    contract: 'Artículo con nombre; las portadas son imágenes con alt; los controles nombran la colección',
    steps: [
      {
        read: [ARTICLE, text('Grunge 90’s'), IMAGE, text('Dirt'), text('Nevermind'), text('Ten'), HEADING, LEVEL_3],
        max: 15,
      },
      { press: 'Tab', hear: [LINK, text('Ver colección Grunge 90’s')] },
      { press: 'Tab', hear: [LINK, text('Editar Colección: Grunge 90’s')] },
    ],
  },
  {
    file: 'Link/Link',
    story: 'ScreenReaderTab',
    contract: 'Tab anuncia "link" y el nombre de cada enlace, en orden',
    steps: [
      { press: 'Tab', hear: [LINK, text('Ver detalles')] },
      { press: 'Tab', hear: [LINK, text('Ver colección')] },
    ],
  },
  {
    file: 'Link/Link',
    story: 'ScreenReaderAriaLabel',
    contract: 'aria-label sustituye al texto visible en el nombre que se anuncia',
    steps: [{ press: 'Tab', hear: [LINK, text('Ver detalles de Dirt')] }],
  },
  {
    file: 'Message/Message',
    story: 'ScreenReaderReading',
    contract: 'Los mensajes se leen con su rol: alert para el error, status para la confirmación',
    // En modo lectura, VoiceOver y NVDA no siempre nombran los roles alert y
    // status (no son hitos): se comprueba que los dos textos se leen.
    steps: [{ read: [text(ERROR), text(SUCCESS)], max: 10 }],
  },
  {
    file: 'Message/Message',
    story: 'ScreenReaderAlertAnnounced',
    contract: 'El error que aparece tras enviar se anuncia sin mover el foco (WCAG 4.1.3)',
    steps: [
      { press: 'Tab', hear: [BUTTON, text('Guardar colección')] },
      { press: 'Enter', hear: [text(ERROR)] },
    ],
  },
  {
    file: 'Message/Message',
    story: 'ScreenReaderStatusAnnounced',
    contract: 'La confirmación se anuncia de forma educada, sin mover el foco (WCAG 4.1.3)',
    steps: [
      { press: 'Tab', hear: [BUTTON, text('Guardar colección')] },
      { press: 'Enter', hear: [text(SUCCESS)] },
    ],
  },
  {
    file: 'Navigation/Header',
    story: 'ScreenReaderMenu',
    contract: 'El botón Menú anuncia "not expanded"/"expanded"; Escape devuelve el foco y se vuelve a anunciar',
    realOnly: 'El cambio a «expanded» se anuncia solo, sin volver a pedir el foco.',
    steps: [
      { press: 'Tab', hear: [BUTTON, text('Menú'), NOT_EXPANDED] },
      { press: 'Enter', hear: [EXPANDED] },
      { press: 'Tab', hear: [LINK, text('Explorar'), CURRENT_PAGE] },
      { press: 'Escape', hear: [text('Menú'), NOT_EXPANDED] },
    ],
  },
  {
    file: 'Navigation/Header',
    story: 'ScreenReaderLandmarks',
    contract: 'Hito banner, navegación "Principal" y página actual',
    steps: [{ read: [BANNER, NAVIGATION, text('Principal'), text('Explorar'), CURRENT_PAGE], max: 20 }],
  },
  {
    file: 'Navigation/NavItem',
    story: 'ScreenReaderTab',
    contract: 'El contador forma parte del nombre; la página actual se anuncia como "current page"',
    steps: [
      { press: 'Tab', hear: [LINK, text('Albums')] },
      { press: 'Tab', hear: [LINK, text('Albums 12')] },
      { press: 'Tab', hear: [LINK, text('Explorar'), CURRENT_PAGE] },
    ],
  },
  {
    file: 'Navigation/NavItem',
    story: 'ScreenReaderUnread',
    contract: 'La descripción del contador se lee tras el número ("2 sin leer")',
    steps: [{ press: 'Tab', hear: [LINK, text('Mensajes 2 sin leer')] }],
  },
  {
    file: 'RangeSlider/RangeSlider',
    story: 'ScreenReaderArrows',
    contract: 'Cada tirador se anuncia con su nombre, límites y valor; el valor nuevo se lee al moverlo',
    realOnly: 'El valor nuevo se anuncia solo al pulsar la flecha, sin volver a pedir el foco.',
    steps: [
      { press: 'Tab', hear: [SLIDER, text('Año de lanzamiento mínimo'), /1970/] },
      { press: 'ArrowRight', hear: [/1971/] },
    ],
  },
  {
    file: 'RangeSlider/RangeSlider',
    story: 'ScreenReaderUnit',
    contract: 'Con unidad, el valor se anuncia con la unidad (aria-valuetext)',
    steps: [{ press: 'Tab', hear: [SLIDER, text('Precio mínimo'), /5\s*(€|euros?)/i] }],
  },
  {
    file: 'TextField/TextField',
    story: 'ScreenReaderFocus',
    contract: 'Al entrar se anuncian etiqueta, descripción y placeholder',
    steps: [{ press: 'Tab', hear: [TEXTBOX, text('Nombre'), text('Así te verán otros coleccionistas.')] }],
  },
  {
    file: 'TextField/TextField',
    story: 'ScreenReaderInvalid',
    contract: 'Con error se anuncia "invalid" y el mensaje de error como descripción (WCAG 3.3.1)',
    steps: [
      {
        press: 'Tab',
        hear: [TEXTBOX, text('Nombre'), INVALID, text('Escribe tu nombre para guardar el perfil.')],
      },
    ],
  },
  {
    file: 'TextField/TextField',
    story: 'ScreenReaderRequired',
    contract: 'Obligatorio se anuncia como "required"',
    steps: [{ press: 'Tab', hear: [TEXTBOX, text('Nombre'), REQUIRED] }],
  },
  {
    file: 'TextField/TextField',
    story: 'ScreenReaderSelect',
    contract: 'El select se anuncia como botón con listbox; al elegir, el valor nuevo forma parte del nombre',
    steps: [
      { press: 'Tab', hear: [POPUP_BUTTON, text('Privacidad'), text('Elige quién la ve')] },
      { press: 'Enter', hear: [] },
      { press: 'ArrowDown', hear: [] },
      { press: 'Enter', hear: [text('Solo seguidores')] },
    ],
  },
  {
    file: 'UserCard/UserCard',
    story: 'ScreenReaderFollow',
    contract: 'El botón Seguir dice a quién sigue; al pulsar, se anuncia el nombre nuevo',
    realOnly: 'El nombre nuevo del botón enfocado se anuncia solo, sin volver a pedir el foco.',
    steps: [
      { press: 'Tab', hear: [BUTTON, text('Seguir a turntablehero')] },
      { press: 'Enter', hear: [text('Dejar de seguir a turntablehero')] },
    ],
  },
];
