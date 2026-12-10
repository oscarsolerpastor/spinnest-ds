# @oscarsolerpastor/spinnest-ds

## 0.2.0

### Minor Changes

- 4403320: Reexporta `RouterProvider` de React Aria (con sus tipos `RouterProviderProps` y `RouterConfig`) para que la app conecte los enlaces con su router usando la misma copia de `react-aria-components` que los componentes. Añade `withExternalHrefs(useHref)`, que deja pasar sin tocar las URLs externas (`https:`, `mailto:`, `//…`) al usar el `useHref` de React Router, e `isExternalHref(href)`.
