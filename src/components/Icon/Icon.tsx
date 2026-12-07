import type { ReactNode } from 'react';
import './Icon.css';

/*
 * Iconos de Figma (página Componentes · Icon/*), exportados en SVG.
 * Los trazados son datos del recurso (viewBox de 24); el tamaño lo da --icon-size
 * y el color, currentColor (el del texto del control que los contiene).
 */

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const stroke = {
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const heartPath =
  'M12 20.5C12 20.5 4.2 15.8 2.6 10.8C1.5 7.4 3.6 4.5 6.8 4.5C8.8 4.5 10.4 5.5 12 7.5C13.6 5.5 15.2 4.5 17.2 4.5C20.4 4.5 22.5 7.4 21.4 10.8C19.8 15.8 12 20.5 12 20.5Z';

/** Corazón de contorno. Figma: Icon/Heart */
function Heart() {
  return (
    <Svg>
      <path d={heartPath} {...stroke} />
    </Svg>
  );
}

/** Corazón relleno. Figma: Icon/HeartFilled */
function HeartFilled() {
  return (
    <Svg>
      <path d={heartPath} fill="currentColor" />
    </Svg>
  );
}

/** Tres líneas: abrir el menú. Figma: Icon/Menu */
function Menu() {
  return (
    <Svg>
      <path d="M3 5H21V7.5H3V5ZM3 10.75H21V13.25H3V10.75ZM3 16.5H21V19H3V16.5Z" fill="currentColor" />
    </Svg>
  );
}

/** Sobre de correo. Figma: Icon/Mail */
function Mail() {
  return (
    <Svg>
      <path
        d="M2 6.5C2 5.83696 2.26339 5.20107 2.73223 4.73223C3.20107 4.26339 3.83696 4 4.5 4H19.5C20.163 4 20.7989 4.26339 21.2678 4.73223C21.7366 5.20107 22 5.83696 22 6.5V7.2L12 13.4L2 7.2V6.5ZM2 9.7L11.4 15.5C11.5824 15.6053 11.7894 15.6608 12 15.6608C12.2106 15.6608 12.4176 15.6053 12.6 15.5L22 9.7V17.5C22 18.163 21.7366 18.7989 21.2678 19.2678C20.7989 19.7366 20.163 20 19.5 20H4.5C3.83696 20 3.20107 19.7366 2.73223 19.2678C2.26339 18.7989 2 18.163 2 17.5V9.7Z"
        fill="currentColor"
      />
    </Svg>
  );
}

/** Aspa: cerrar. Figma: Icon/Close */
function Close() {
  return (
    <Svg>
      <path d="M6 6L18 18M18 6L6 18" {...stroke} />
    </Svg>
  );
}

/** Flecha hacia abajo: desplegar. Figma: Icon/ArrowDown */
function ArrowDown() {
  return (
    <Svg>
      <path d="M6 9L12 15L18 9" {...stroke} />
    </Svg>
  );
}

/**
 * Iconos decorativos de 24 px. Siempre llevan `aria-hidden`: el nombre accesible
 * lo da el texto del control (o su `aria-label` si no tiene texto visible).
 * Se usan como `<Icon.Heart />`, igual que `Icon/Heart` en Figma.
 */
export const Icon = { Heart, HeartFilled, Menu, Mail, Close, ArrowDown };

export type IconName = keyof typeof Icon;
