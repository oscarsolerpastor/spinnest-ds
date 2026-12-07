# Actualizar la página Documentación

Página **Documentación** → frame `Cómo usar este sistema`. Dos tablas se tocan al añadir un componente. Ambas son un frame `Tabla` (auto-layout vertical) con un `Encabezado` y una fila por elemento; cada fila es un frame horizontal (gap 24) con un texto por columna en `FILL` y alto automático.

## 1. «De Figma a código» (siempre)

| Componente en Figma | Dónde está en el código | Elemento HTML | Siguiente paso |
|---|---|---|---|
| nombre exacto (`Button`) | archivo de `spinnest-app` o «No existe todavía» | `button`, `a`, `div + Link`… | una acción corta: «Extraer un Button con variant», «Crear el componente» |

## 2. «Deuda de accesibilidad» (solo si hay problemas)

Añade una fila por cada problema detectado (contraste < 4,5:1, foco invisible, control sin nombre, input oculto…).

| Dónde | Problema | Propuesta |
|---|---|---|
| componente y variante: «Button, variant=danger y state=hover» | el dato medido: «Texto black sobre red-700: 3,2:1.» | la corrección con su cifra: «Texto mist-100 en hover (5,5:1).» |

No corrijas el diseño para que desaparezca la deuda sin que el usuario lo pida: la tabla documenta el estado real.

## Procedimiento ✋

1. Redacta las filas y enséñalas al usuario como tabla markdown.
2. Tras su sí, añádelas clonando la última fila de cada tabla (así heredan estilos y tokens):

```js
const pagina = await irA('Documentación');
const T = await cargarTokens(); // carga las fuentes
const marco = pagina.findOne((n) => n.type === 'FRAME' && n.name === 'Cómo usar este sistema');
const seccion = marco.findOne((n) => n.type === 'FRAME' && n.name === 'De Figma a código');
const tabla = seccion.findOne((n) => n.type === 'FRAME' && n.name === 'Tabla');
const ultima = tabla.children[tabla.children.length - 1];
const fila = ultima.clone();
tabla.appendChild(fila);
fila.name = 'Etiqueta';
const valores = ['Etiqueta', 'No existe todavía', 'span', 'Crear el componente Etiqueta'];
fila.children.forEach((t, i) => { if (t.type === 'TEXT') { t.characters = valores[i]; t.name = valores[i]; } });
return { filaId: fila.id };
```

Para la deuda, la sección se llama `Deuda de accesibilidad` y las filas tienen tres textos.
