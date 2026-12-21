# Pruebas con lector de pantalla

axe comprueba reglas y las stories de teclado comprueban el foco y los `aria-*`, pero ninguna de las dos dice **qué oye una persona**. Estas pruebas sí: usan el lector de pantalla virtual del proyecto (Guidepup Virtual Screen Reader, en `.storybook/screen-reader/`), que recorre el árbol de accesibilidad como lo haría un lector y registra cada frase. Lo que dice aparece en la pestaña **Screen reader** del panel de Storybook.

Guía del helper y sus límites: `.storybook/screen-reader/README.md`. Léela antes de escribir la primera prueba.

## De dónde salen las frases esperadas

La APG no define frases: define **roles, estados y propiedades** y **teclado**. Lo que se oye es la suma de lo que expone el árbol de accesibilidad: **rol, nombre, valor, descripción y estados**, en ese orden en el simulador (`textbox, Nombre, Así te verán otros coleccionistas., invalid, placeholder Tu nombre`). Por eso:

1. **Cada fila de *Roles, estados y propiedades* del contrato** que cambia lo que se oye (rol, nombre, `aria-expanded`, `aria-checked`, `aria-pressed`, `aria-selected`, `aria-current`, `aria-invalid`, `aria-describedby`, `aria-valuetext`, `disabled`, `required`…) tiene una frase esperada.
2. **Cada fila de *Keyboard Interaction*** que mueve el foco o cambia un estado tiene la frase que se oye después.
3. Para saber qué tiene que transmitir un lector real, mira la tabla **Assistive Technology Support** de la página del ejemplo de la APG que leíste, si la tiene. Sale del proyecto **ARIA-AT** del W3C (<https://aria-at.w3.org/>): lista los comportamientos *Must-Have* y *Should-Have* de cada patrón (por ejemplo, que se anuncie el rol, el nombre y el estado expandido) y el porcentaje que cumplen JAWS, NVDA y VoiceOver. Úsalo como guía de **qué** se tiene que oír, no del texto exacto: ARIA-AT no fija las palabras.

## Qué se prueba siempre

Todas las que apliquen al componente. Cada una es una fila de la tabla **Lector de pantalla** del contrato (`assets/contrato-a11y.md`).

| # | Qué se oye | Cuándo aplica | Cómo se prueba | WCAG |
|---|---|---|---|---|
| 1 | **Al llegar con Tab**: rol, nombre y, si los hay, valor, descripción y estado | Todo control | `userEvent.tab()` → `sr.lastSpokenPhrase()` | 4.1.2, 2.4.6 |
| 2 | **Orden de lectura**: estructura (hitos, encabezados con su nivel, listas), `alt` de las imágenes, nada decorativo, sin texto repetido | Todo componente con contenido | `screenReader.readAll(canvasElement)` | 1.3.1, 1.3.2, 1.1.1 |
| 3 | **Cada cambio de estado tras una tecla del contrato** (expandido, marcado, pulsado, seleccionado, valor, nombre nuevo) | Controles con estado | la tecla y después `screenReader.reportFocus()` | 4.1.2 |
| 4 | **A dónde va el foco** al abrir, cerrar o activar (menú, diálogo, `Escape` devuelve el foco al disparador) | Disclosure, Dialog, Menu, Select… | la tecla y después `sr.lastSpokenPhrase()` | 2.4.3 |
| 5 | **Mensajes de estado** anunciados sin mover el foco (`assertive:` para `alert`, `polite:` para `status`) | Errores de envío, confirmaciones, contadores que cambian | la acción y después `sr.lastSpokenPhrase()` / `sr.spokenPhraseLog()` | 4.1.3 |
| 6 | **Errores de un campo**: `invalid` y el mensaje de error como descripción | Campos de formulario | `userEvent.tab()` en la story `Invalid` | 3.3.1, 3.3.2 |
| 7 | **Nombres distinguibles** cuando hay controles repetidos («Ver detalles de Dirt», no «Ver detalles») | Tarjetas, listas | `readAll` o Tab por cada control | 2.4.4, 2.4.6 |
| 8 | **Desactivado** se anuncia («disabled») aunque no reciba el foco | Controles con `isDisabled` | `readAll` | 4.1.2 |
| 9 | **Requerido** se anuncia («required») | Campos con `isRequired` | `userEvent.tab()` | 3.3.2 |

Si una fila no aplica, dilo en el contrato con el motivo. Si el componente no tiene patrón en la APG (tarjetas, mensajes), las filas 2, 5, 7 y 8 siguen aplicando.

## Cómo se escribe

Stories `ScreenReader…` en `<Nombre>.stories.tsx`, al final del archivo, con un comentario `// Lector de pantalla · «…»` que cite la fila del contrato (la tabla contrato → test de la Fase 7 se construye con esos comentarios). Reutiliza el `render` o los `args` de una story existente (`render: TabLeaves.input.render`, `args: Invalid.input.args`) en vez de repetirlos.

```tsx
import { screenReader } from '../../../.storybook/screen-reader';

// Lector de pantalla · «Cada control nombra el álbum; al añadir, el botón anuncia la acción contraria»
export const ScreenReaderToggle = meta.story({
  render: (args) => <StatefulAlbumCard {...args} />,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver detalles de Dirt');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mis álbumes: Dirt');
    await userEvent.keyboard('{Enter}');
    await expect(await screenReader.reportFocus()).toBe('button, Eliminar de mis álbumes: Dirt');
  },
});

// Lector de pantalla · «Orden de lectura: artículo con nombre, imagen con alt, encabezado de nivel 3»
export const ScreenReaderReading = meta.story({
  play: async ({ canvasElement }) => {
    const reading = await screenReader.readAll(canvasElement);
    await expect(reading.slice(0, 3)).toEqual(['article, Dirt', 'image, Dirt', 'heading, Dirt, level 3']);
  },
});
```

- **Primero escribe la frase que esperas** a partir del contrato (rol + nombre + estado). Después ejecuta la story y mira la pestaña **Screen reader**. Si lo que se oye no coincide, decide si falla el componente o tu expectativa; **nunca copies la salida a ciegas en la aserción**, porque entonces la prueba confirma un error.
- Las frases salen **en inglés** (`button`, `checked`, `level 3`) y el contenido en castellano. Compara la frase entera con `toBe` o `toEqual`; usa `toMatch` solo para lo que no controlas (el espacio que pone `Intl` en `5 €`).
- Un estado que cambia **en el elemento con el foco** se comprueba con `screenReader.reportFocus()`: el simulador solo habla al cambiar el foco, mientras que VoiceOver y NVDA también anuncian el cambio.
- Una **región viva** solo anuncia lo que cambia dentro de ella. Si el mensaje aparece al montarse, no se oye: el componente debe estar en la página desde el principio, vacío, y cambiar solo su texto (así lo hace `Message`). Si la prueba de la fila 5 falla por esto, es un fallo del componente, no de la prueba.
- Un overlay que se abre fuera del lienzo (la lista de un `Select`, un `Popover`) no se oye con el lector encendido en `canvasElement`: enciéndelo en `canvasElement.ownerDocument.body` si la fila prueba lo que se dice dentro.

## Límites del simulador

Si te topas con uno, no lo escondas: comprueba lo que sí ve (el estado inicial), deja un comentario en la story con el límite y añade la comprobación a **Pruebas manuales pendientes** del MDX.

- Lee `checked` de un checkbox nativo como atributo: no ve el cambio al marcar con Espacio.
- No reproduce la verbosidad, el orden ni los tiempos de cada lector real.
- No tiene modo exploración / foco (NVDA, JAWS) ni rotor (VoiceOver).

**No sustituye a VoiceOver ni a NVDA.** Si el repositorio tiene `tests/screen-readers/cases.ts` (pruebas con lectores reales en CI), añade un caso por cada story `ScreenReader…` nueva: la prueba de cobertura de esa carpeta falla si falta alguno.
