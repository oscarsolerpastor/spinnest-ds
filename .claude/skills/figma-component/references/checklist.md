# Checklist antes de dar el componente por terminado

## Maestro
- [ ] Familia `familia · <Nombre>` dentro de `familias`, con título «Título 2».
- [ ] Set llamado exactamente como el componente; variantes `Propiedad=Valor, …` con el vocabulario de `patron-maestro.md`.
- [ ] Propiedades TEXT / BOOLEAN / INSTANCE_SWAP creadas y enlazadas en **todas** las variantes.
- [ ] `description` del set escrita.
- [ ] Iconos y otros componentes como instancias; nada desvinculado.
- [ ] `auditar.js` sobre el set: 0 incidencias.

## Ficha
- [ ] Página `↳ <Nombre>` justo antes de `Documentación`.
- [ ] Secciones en orden: Cabecera, Variantes (una por familia), Anatomía, Uso, Accesibilidad y código.
- [ ] La matriz cubre todas las combinaciones de variantes.
- [ ] Marcadores de anatomía sobre la parte que describen.
- [ ] Cifras de contraste medidas con `auditar.js` (`CONTRASTES = true`).
- [ ] `auditar.js` sobre la ficha: 0 incidencias.
- [ ] Captura revisada: sin textos cortados ni solapes; aspecto equivalente a `↳ Button`.

## Documentación
- [ ] Fila en «De Figma a código» aprobada y añadida.
- [ ] Filas en «Deuda de accesibilidad» si algún contraste < 4,5:1 u otro problema; aprobadas y añadidas.

## Informe al usuario
- [ ] Enlaces a la familia, a la página `↳` y a las filas de Documentación.
- [ ] Tokens o estilos que faltaron y cómo se resolvió (o qué queda pendiente de decidir).
- [ ] Siguiente paso: implementarlo en código con tokens (`src/tokens/tokens.css`) y stories (`/write-stories`).

## Referencia: incidencias conocidas en fichas antiguas
`auditar.js` sobre `↳ Botón` da 3 incidencias heredadas: trazos de 2 px de las tarjetas Haz/No hagas sin `border/width` y el tamaño del bloque de código sin `font-size/small`. Las fichas nuevas ya salen sin ellas; no hace falta corregir las antiguas salvo que se pida.
