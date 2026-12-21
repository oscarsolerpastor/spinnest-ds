# Checklist antes de dar el componente por terminado

## Figma y nombres
- [ ] El componente, sus props y sus valores se llaman exactamente como en Figma.
- [ ] Cada variable de Figma existe en `tokens.css` con el mismo valor; las diferencias se preguntaron.

## Accesibilidad (APG + WCAG)
- [ ] Página del patrón de la APG leída en vivo; fecha de consulta anotada en el MDX.
- [ ] Contrato completo: todas las teclas de la APG (también las opcionales, implementadas o con motivo), roles, estados, propiedades, nombre accesible y foco.
- [ ] Cada fila del contrato tiene una story que la prueba (tabla contrato → story en el informe).
- [ ] Tabla **Lector de pantalla** del contrato completa: al llegar con Tab, orden de lectura, cada cambio de estado, foco al abrir y cerrar, mensajes de estado, errores, nombres distinguibles, desactivado y requerido (las que apliquen; las demás con motivo).
- [ ] Una story `ScreenReader…` por fila, con la frase esperada escrita desde el contrato y no copiada de la salida.
- [ ] Lo que el lector virtual no puede comprobar está en **Pruebas manuales pendientes**; si existe `tests/screen-readers/cases.ts`, cada story `ScreenReader…` nueva tiene su caso.
- [ ] Ningún widget compuesto con teclado escrito a mano si React Aria lo ofrece; ningún `role` sin su teclado.
- [ ] Iconos decorativos con `aria-hidden`; controles sin texto con `aria-label`.
- [ ] El nombre accesible contiene el texto visible (2.5.3).
- [ ] Área táctil ≥ `--target-min`; foco visible con `outline` de `--focus-width`.
- [ ] Transiciones solo con `prefers-reduced-motion: no-preference`.
- [ ] Criterios de `wcag-criterios.md` revisados; contrastes de Figma citados; deuda señalada.

## Código
- [ ] `src/components/<Nombre>/` con `.tsx`, `.css`, `.stories.tsx`, `.mdx` e `index.ts`; exportado desde `src/components/index.ts`.
- [ ] Props con JSDoc en castellano que acaba en `Figma: <prop>`.
- [ ] `auditar-tokens.mjs`: 0 incidencias.
- [ ] `npx tsc -b`: sin errores.

## Stories y documentación
- [ ] Una story por valor de variante, por estado y por fila de teclado; `AllVariants` para la matriz.
- [ ] `Hover` y `Focus` con `docs.story.autoplay`.
- [ ] `npx storybook tools test run <archivo>`: todo pasa y 0 violaciones de accesibilidad.
- [ ] MDX con Cabecera, Variantes, Estados, Anatomía, Uso, Especificación y Accesibilidad.

## Auditoría independiente (Fase 7b)
- [ ] Subagente `accessibility-auditor` lanzado solo con el nombre y la ruta del componente, sin resumen ni contrato.
- [ ] Veredicto `CUMPLE` (con un auditor nuevo en cada vuelta, máximo 3); o `NO SE PUEDE VERIFICAR` / desacuerdos llevados al usuario.

## Cierre
- [ ] Filas de Documentación en Figma propuestas (y añadidas solo tras el sí).
- [ ] Informe: archivos, tabla contrato → story (con las filas de lector de pantalla), salida real de la verificación, informe del auditor, diferencias, límites del lector virtual y pruebas manuales pendientes.
- [ ] «Usa la skill /ui-review para ver los componentes cambiados en Storybook».
