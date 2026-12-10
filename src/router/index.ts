// Enrutador de la app para los enlaces del sistema (Link, NavItem, AlbumCard, CollectionCard).
// Se reexporta desde el paquete para que la app use la misma copia de react-aria-components
// que los componentes: con dos copias el contexto no llega y los enlaces recargan la página.
import type { ComponentProps } from 'react';
import { RouterProvider } from 'react-aria-components';

export { RouterProvider };
export type { RouterConfig } from 'react-aria-components';

export type RouterProviderProps = ComponentProps<typeof RouterProvider>;

type UseHref = NonNullable<RouterProviderProps['useHref']>;

// Con esquema (`https:`, `mailto:`, `tel:`…) o relativa al protocolo (`//cdn…`).
const EXTERNAL_HREF = /^([a-z][a-z\d+\-.]*:|\/\/)/i;

/** Indica si `href` apunta fuera de la app: tiene esquema (`https:`, `mailto:`…) o empieza por `//`. */
export function isExternalHref(href: string): boolean {
  return EXTERNAL_HREF.test(href);
}

/**
 * Envuelve el `useHref` del enrutador para que las URLs externas pasen sin tocar.
 *
 * El `useHref` de React Router trata cualquier `href` como una ruta de la app, así que
 * `https://www.discogs.com/…` acabaría en `/ruta/actual/https:/www.discogs.com/…`.
 *
 * @example
 * const useAppHref = withExternalHrefs(useHref);
 * <RouterProvider navigate={navigate} useHref={useAppHref}>…</RouterProvider>
 */
export function withExternalHrefs(useHref: UseHref): UseHref {
  return function useExternalSafeHref(href) {
    // El hook se llama siempre, para respetar las reglas de los hooks.
    const resolved = useHref(href);
    return typeof href === 'string' && isExternalHref(href) ? href : resolved;
  };
}
