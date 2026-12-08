import { useSyncExternalStore } from 'react';
import { breakpoints } from '../../tokens/tokens';

/*
 * Una variable CSS no funciona dentro de @media, así que el punto de corte
 * (breakpoint/desktop) se lee de tokens.ts y se consulta con matchMedia.
 * Devuelve el mismo nombre que la propiedad `device` de Figma.
 */
const query = `(min-width: ${breakpoints.desktop.px}px)`;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const getSnapshot = () => window.matchMedia(query).matches;
const getServerSnapshot = () => true;

export function useDevice(): 'desktop' | 'mobile' {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) ? 'desktop' : 'mobile';
}
