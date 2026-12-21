# Patrón de las stories

Antes de escribir, ejecuta `npx storybook skills write-stories` (lo hace `/write-stories`) y sigue su salida: este proyecto usa **CSF Factories** (`preview.meta()` / `meta.story()`), sin `title`, con `play: async ({ canvas, userEvent, args }) => …` y `fn`, `expect` de `storybook/test`. Lo que sigue se suma a esas reglas.

## Qué stories hay

| Story | Para qué | `play` |
|---|---|---|
| Una por valor de `variant` (`Primary`, `Secondary`…) | Variantes de Figma, con los textos de ejemplo de la ficha | comprueba el rol y el nombre accesible |
| Una por cada valor booleano de variante (`Added`, `Following`…) y por `show*` relevante (`WithIcon`) | El resto de la matriz | comprueba lo que cambia (p. ej. `aria-pressed`) |
| `AllVariants` | La matriz de Figma en estado `default`, para la documentación | — |
| `Hover` | Estado `hover` real | `userEvent.hover()` y espera `data-hovered` |
| `Focus` | Estado `focus` real (anillo visible) | `userEvent.tab()` y espera foco + `data-focus-visible` |
| `Disabled`, `Selected`, `Invalid`… | Estados que son props | comprueba el atributo (`toBeDisabled()`, `aria-checked`, `aria-invalid`) |
| Una por fila de teclado del contrato (`KeyboardEnter`, `KeyboardSpace`, `KeyboardArrows`…) | Prueba el teclado de la APG | ver abajo |
| Una por fila de **Lector de pantalla** del contrato (`ScreenReaderTab`, `ScreenReaderReading`, `ScreenReaderToggle`…) | Prueba lo que se oye | ver `patron-lector-pantalla.md` |

- Nombres de export en inglés y PascalCase; nunca el nombre de un global (`Error` → `ErrorState` con `name: 'Error'`).
- Las stories de estado que dependen de `play` (`Hover`, `Focus`) llevan `parameters: { docs: { story: { autoplay: true } } }` para que el estado se vea también en la página de documentación.
- Textos de ejemplo del dominio, en castellano, los mismos que la ficha de Figma («Añadir a mis álbumes», «Dirt», «Alice In Chains»).

## Ejemplos

```tsx
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';

const meta = preview.meta({
  component: Button,
  args: { label: 'Añadir a mis álbumes', onPress: fn() },
});

export const Primary = meta.story({
  args: { variant: 'primary' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes' })).toBeVisible();
  },
});

export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    await userEvent.hover(button);
    await expect(button).toHaveAttribute('data-hovered');
  },
});

export const Focus = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('data-focus-visible');
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
});

// Contrato · «Intro activa el botón» (APG Button, Keyboard Interaction)
export const KeyboardEnter = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
});
```

(La ruta de `preview` depende de la profundidad del archivo: desde `src/components/<Nombre>/` es `../../../.storybook/preview`.)

## Stories de teclado

- Una story por fila del contrato, con un comentario `// Contrato · «…»` que cite la fila. La tabla contrato → test de la Fase 7 se construye con esos comentarios.
- Empieza siempre con `userEvent.tab()` (el foco llega con teclado, como lo haría una persona), comprueba `toHaveFocus()` y después pulsa las teclas (`'{Enter}'`, `' '`, `'{ArrowRight}'`, `'{Home}'`, `'{End}'`, `'{Escape}'`).
- Comprueba el **resultado visible y semántico**: a dónde va el foco, qué `aria-*` cambia (`aria-selected`, `aria-expanded`, `aria-valuenow`…), qué callback se llama y cuántas veces.
- Incluye las teclas **opcionales** de la APG que el contrato diga que se implementan, y una story que compruebe que `Tab` sale del componente (2.1.2), salvo en diálogos modales.

## Stories de lector de pantalla

Van al final del archivo y se llaman `ScreenReader…`. Cada una lleva un comentario `// Lector de pantalla · «…»` con la fila del contrato. Cómo escribirlas, qué se comprueba siempre y los límites del simulador: `references/patron-lector-pantalla.md`.

## Accesibilidad automática

`.storybook/preview.tsx` tiene `a11y: { test: 'error' }`: cualquier violación de axe hace fallar la story. Nunca pongas `a11y: { test: 'off' }` ni desactives reglas en una story sin preguntar; si una violación es un falso positivo, enséñala al usuario y decide con él.
