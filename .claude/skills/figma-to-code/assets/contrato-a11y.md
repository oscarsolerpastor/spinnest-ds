# Contrato de accesibilidad · <Nombre>

Rellénalo en la Fase 2, después de leer la APG **en vivo**. Lo enseñas al usuario en la Fase 3 y acaba, verificado, en la sección Accesibilidad del MDX.

| Campo | Valor |
|---|---|
| Componente de Figma | `<Nombre>` (set `<id>`, ficha `↳ <Nombre>`) |
| Patrón de la APG | <nombre> · `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/` · consultado el <AAAA-MM-DD> — o «sin patrón: <por qué>» |
| Ejemplo de la APG leído | <URL del ejemplo> |
| Implementación | `<Componente>` de React Aria Components — o elemento HTML `<…>` |
| Por qué no hace falta ARIA a mano | <qué da ya el elemento nativo o React Aria> |

## Teclado

Todas las filas de *Keyboard Interaction* de la APG, también las opcionales.

| Tecla | Comportamiento | APG | Se implementa | Story |
|---|---|---|---|---|
| `Tab` | <…> | obligatoria | sí | `<Story>` |
| `<tecla>` | <…> | opcional | sí / no (motivo) | `<Story>` |

## Roles, estados y propiedades

| Atributo | Elemento | Cuándo / valor | Lo pone | Story |
|---|---|---|---|---|
| `role="<…>"` | <…> | <…> | React Aria / nativo / nosotros | `<Story>` |

## Lector de pantalla

Lo que debe oírse, sacado de las dos tablas anteriores (ver `references/patron-lector-pantalla.md`). Frase en el formato del lector virtual: rol, nombre, valor, descripción, estados. Una fila por cada situación de la guía que aplique; si una no aplica, dilo con el motivo.

| # | Situación | Se oye | Se comprueba con | Story |
|---|---|---|---|---|
| 1 | Al llegar con `Tab` | `<rol>, <nombre>[, <estado>]` | `lastSpokenPhrase()` | `ScreenReader<…>` |
| 2 | Orden de lectura | <hitos, encabezados, imágenes, en orden> | `readAll()` | `ScreenReader<…>` |
| 3 | Tras `<tecla>` | `<rol>, <nombre>, <estado nuevo>` | `reportFocus()` | `ScreenReader<…>` |
| 5 | Mensaje de estado | `assertive: <texto>` / `polite: <texto>` | `lastSpokenPhrase()` | `ScreenReader<…>` |

Lo que el lector virtual no puede comprobar (sus límites) va a **Pruebas manuales pendientes**.

## Nombre accesible

<De dónde sale (texto visible, `aria-labelledby`, `aria-label`) y cuándo es obligatorio `aria-label`. El nombre contiene el texto visible (2.5.3).>

## Foco

<Orden, a dónde va el foco tras cada acción (abrir, cerrar, activar), si queda atrapado y cómo se sale.>

## Criterios WCAG 2.2 AA

| Criterio | Cómo se cumple | Cómo se comprueba (axe / story / revisión) |
|---|---|---|
| <…> | <…> | <…> |

## Diferencias

| Fuente | Dice | Decisión del usuario |
|---|---|---|
| Ficha de Figma (tarjeta Teclado) | <…> | <pendiente> |
| APG | <…> | |
| React Aria | <…> | |
