# Criterios WCAG 2.2 AA que se comprueban siempre

El objetivo es WCAG 2.2 nivel AA. axe (addon-a11y, en modo `error`) detecta parte de estos problemas automáticamente; el resto se comprueba con `play` o se revisa a mano. La columna «Cómo» dice cuál.

| Criterio | Qué exige | Cómo se comprueba en Spinnest |
|---|---|---|
| 1.1.1 Contenido no textual | Imágenes con alternativa; las decorativas, ocultas | axe + revisión. Iconos decorativos con `aria-hidden="true"`; un botón solo con icono lleva `aria-label`. |
| 1.3.1 Información y relaciones | La estructura visual existe en el código | Revisión: `label` asociada, encabezados reales, listas, `fieldset`/`legend`, landmarks. |
| 1.3.5 Propósito de los campos | Campos de datos personales con `autocomplete` | Revisión en `TextField`: `autoComplete` como prop. |
| 1.4.1 Uso del color | El color no es el único indicador | Revisión: enlaces subrayados en texto, errores con texto además del rojo, seleccionado con borde. |
| 1.4.3 Contraste (mínimo) | 4,5:1 texto normal, 3:1 texto grande | axe + las cifras medidas en la ficha de Figma (tarjeta Estados). Las que no llegan ya están en la deuda de accesibilidad: no las «arregles» sin preguntar. |
| 1.4.4 Cambio de tamaño del texto | Usable al 200 % | Revisión: tamaños con tokens, nada de alturas fijas que recorten texto. |
| 1.4.10 Reajuste (reflow) | Sin scroll horizontal a 320 px | Revisión en la story a 320 px de ancho. |
| 1.4.11 Contraste no textual | 3:1 en bordes de controles, foco e iconos con significado | Revisión con las cifras de Figma. |
| 1.4.12 Espaciado del texto | No se rompe al aumentar interlineado y espaciado | Revisión: sin alturas fijas en contenedores de texto. |
| 1.4.13 Contenido al pasar el cursor o enfocar | Descartable, persistente y que se pueda recorrer | Solo `Tooltip` y popovers: `Escape` lo cierra, se puede mover el puntero encima. |
| 2.1.1 Teclado | Todo funciona con teclado | `play` por cada fila de teclado del contrato. |
| 2.1.2 Sin trampas para el foco | Se puede salir con el teclado | `play`: tras recorrer el componente, `Tab` sale de él (salvo diálogos modales, que devuelven el foco al cerrar). |
| 2.4.3 Orden del foco | Orden lógico | `play` con `userEvent.tab()` comprobando el orden. |
| 2.4.6 Encabezados y etiquetas | Descriptivos | Revisión. |
| 2.4.7 Foco visible | El foco se ve | Story `Focus` con `play` que enfoca con teclado + revisión visual: anillo con `--focus-width` y `--color-border-focus`. |
| 2.4.11 Foco no tapado | El elemento enfocado no queda oculto | Revisión en contextos con cabeceras fijas o popovers. |
| 2.5.3 Etiqueta en el nombre | El nombre accesible contiene el texto visible | `play`: `getByRole('button', { name: /texto visible/ })`. Un `aria-label` debe empezar por el texto visible. |
| 2.5.7 Movimientos de arrastre | Alternativa sin arrastrar | Sliders: flechas y clic en la pista. |
| 2.5.8 Tamaño del objetivo (mínimo) | 24 × 24 px como mínimo | El sistema usa `--target-min` (44 px): el área táctil de todo control interactivo mide al menos eso. |
| 3.2.1 / 3.2.2 Al recibir el foco / al introducir datos | Sin cambios de contexto inesperados | Revisión: enfocar o escribir no navega ni envía. |
| 3.3.1 Identificación de errores | El error se describe en texto | `TextField` y formularios: mensaje visible + `aria-invalid` + asociado con `aria-describedby` (o `FieldError` de React Aria). |
| 3.3.2 Etiquetas o instrucciones | Todo campo tiene etiqueta visible | Revisión. |
| 4.1.2 Nombre, función, valor | Rol, nombre y estado expuestos | axe + `play` comprobando `aria-pressed`, `aria-expanded`, `aria-checked`, `aria-current`, `aria-selected`… según el contrato. |
| 4.1.3 Mensajes de estado | Se anuncian sin mover el foco | `Message`: `role="alert"` (error) o `role="status"` (éxito). |

Además, como buena práctica del sistema:

- **Movimiento reducido**: toda transición o animación se desactiva o se reduce con `@media (prefers-reduced-motion: reduce)`.
- **Modo de alto contraste de Windows** (`forced-colors: active`): el foco y los bordes siguen viéndose (usa `outline`, no solo `box-shadow`).
