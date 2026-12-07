# Patrón del código

## Archivos

```
src/components/
├── index.ts                    exporta todos los componentes (créalo con el primero)
└── <Nombre>/                   el nombre de Figma: Button, AlbumCard…
    ├── <Nombre>.tsx            componente
    ├── <Nombre>.css            estilos, solo con tokens
    ├── <Nombre>.stories.tsx    stories (patron-stories.md)
    ├── <Nombre>.mdx            documentación (patron-docs.md)
    └── index.ts                export { <Nombre> } y export type { <Nombre>Props }
```

`src/index.css` ya importa los tokens; el componente importa solo su CSS (`import './Button.css'`).

## De propiedades de Figma a props

| En Figma | En React |
|---|---|
| `TEXT` (`label`, `title`, `value`…) | prop `string` con el mismo nombre. Obligatoria si el componente no tiene sentido sin ella. |
| `BOOLEAN` (`showIcon`…) | prop `boolean` con el mismo nombre y el mismo valor por defecto que Figma. |
| `INSTANCE_SWAP` (`icon`) | prop `ReactNode` con el mismo nombre. Si hace falta un icono que no existe en código, para y pregunta. |
| `VARIANT` `variant` | unión de los valores de Figma (`'primary' \| 'secondary' \| …`), por defecto el de Figma; se pinta como `data-variant={variant}`. |
| `VARIANT` `false`/`true` (`isAdded`, `isFollowing`) | prop `boolean` con el mismo nombre. |
| `VARIANT` `state` | **no es una prop**. Ver la tabla siguiente. |
| `VARIANT` `device` | no es una prop: es diseño adaptable con media queries. No hay tokens de punto de corte todavía: pregunta antes. |

Cada prop lleva un comentario JSDoc en castellano que acaba con su nombre en Figma (`Figma: showIcon`): Storybook lo muestra en la tabla de props.

### Qué es cada valor de `state` en código

| `state` en Figma | En código |
|---|---|
| `default` | sin atributo |
| `hover` | `[data-hovered]` de React Aria (no `:hover`: React Aria ignora el hover emulado en táctil) |
| `focus` | `[data-focus-visible]` de React Aria (solo foco de teclado) |
| `disabled` | prop `isDisabled` → `[data-disabled]` |
| `selected` | prop `isSelected` → `[data-selected]` |
| `active` (navegación) | prop `isCurrent` → `aria-current="page"` (`[data-current]` en `Link`) |
| `invalid` | prop `isInvalid` → `[data-invalid]` |
| `filled` | no es estado: es tener valor |
| otro (`inactive`, `active` en Counter…) | pregunta qué lo controla antes de inventar una prop |

Los atributos `data-*` exactos de cada componente están en la sección de estilos de su página de React Aria (`https://react-aria.adobe.com/<Componente>`): compruébalos allí y no los des por supuestos.

## Componente

- Envuelve el componente de React Aria; no reimplementes su comportamiento. Si no hay componente de React Aria (tarjetas, mensaje), usa el elemento HTML semántico (`article`, `nav`, `p role="status"`).
- Hereda las props de React Aria (eventos `onPress`, `onChange`; `aria-*`; `id`) con `Omit<…, 'children' | 'className' | 'style'>`: los estilos los decide el sistema.
- Los iconos decorativos van con `aria-hidden="true"`. Un control sin texto visible exige `aria-label` (tipa la prop como obligatoria en ese caso).
- Textos de ejemplo y nombres accesibles por defecto en castellano.

```tsx
import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import './Button.css';

export interface ButtonProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style'> {
  /** Texto visible: un verbo que dice qué pasa al pulsar. Figma: label */
  label: string;
  /** Estilo del botón según la importancia de la acción. Figma: variant */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** Muestra el icono a la izquierda del texto. Figma: showIcon */
  showIcon?: boolean;
  /** Icono decorativo; el nombre accesible lo da `label`. Figma: icon */
  icon?: ReactNode;
}

/** Lanza una acción en la página. Si lleva a otra página, usa Link. */
export function Button({ label, variant = 'primary', showIcon = false, icon, ...props }: ButtonProps) {
  return (
    <AriaButton {...props} className="button" data-variant={variant}>
      {showIcon && icon ? <span className="button__icon" aria-hidden="true">{icon}</span> : null}
      <span className="button__label">{label}</span>
    </AriaButton>
  );
}
```

(Ejemplo de estructura. Las props reales salen de Figma y del contrato, no de aquí.)

## CSS

- Clase raíz con el nombre en kebab-case (`.button`, `.album-card`) y partes con `__` (`.album-card__title`), en castellano o inglés como la capa de Figma traducida a su función.
- Variantes con `[data-variant="…"]`; estados con los atributos de React Aria.
- **Solo tokens**: colores con roles `var(--color-*)`; medidas con `--space-*`, `--radius-*`, `--border-width`, `--focus-width`, `--target-min`; tipografía con `--font-*`. `0`, `100%`, `auto`, `none`, `inherit` y `currentColor` sí se pueden escribir.
- Área táctil: `min-height` (y `min-width` si es cuadrado) `var(--target-min)`.
- Foco: `outline` (no `box-shadow`, para que se vea en `forced-colors`) de `var(--focus-width)` en `var(--color-border-focus)`.
- Transiciones dentro de `@media (prefers-reduced-motion: no-preference)`.

```css
.button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--target-min);
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--radius-pill);
  font-family: var(--font-family);
  font-size: var(--font-size-large);
  font-weight: var(--font-weight-medium);
  background: var(--color-action-primary);
  color: var(--color-text-on-action);
}
.button[data-hovered] { background: var(--color-action-primary-hover); }
.button[data-focus-visible] { outline: var(--focus-width) solid var(--color-border-focus); }
.button[data-variant='secondary'] { background: var(--color-action-secondary); }
```

### Huecos de tokens conocidos

Figma usa estos valores y todavía no tienen token. La primera vez que un componente los necesite, **para y pregunta** (regla 2): hay que crear el token en Figma y en `tokens.css`, no escribir el número.

- Separación del anillo de foco (2 px en las fichas: «anillo de 2 px separado 2 px»).
- Opacidad de `disabled` (50 %).
- Puntos de corte para `device=mobile` / `desktop`.
- Duración y curva de las transiciones.
