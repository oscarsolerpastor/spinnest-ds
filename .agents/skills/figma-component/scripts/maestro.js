// maestro.js · Pégalo después de tokens.js. Crea la familia del componente en la página Componentes.

// Capa «anillo de foco» como la del Botón: rectángulo absoluto 4 px fuera, trazo focus/width en color/border/focus.
function anilloFoco(T, variante, nombreRadio) {
  const r = figma.createRectangle();
  r.name = 'anillo de foco';
  r.fills = [];
  variante.appendChild(r);
  r.layoutPositioning = 'ABSOLUTE';
  r.resize(variante.width + 8, variante.height + 8);
  r.x = -4;
  r.y = -4;
  r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  T.trazo(r, 'color/border/focus', 'focus/width', { alinear: 'INSIDE' });
  if (nombreRadio) T.radio(r, nombreRadio);
  variante.clipsContent = false;
  return r;
}

// o: { nombre, descripcion, variantes: COMPONENT[], columnas, propiedades: [{ nombre, tipo, defecto, capa }] }
// tipo: 'TEXT' (enlaza characters), 'BOOLEAN' (enlaza visible), 'INSTANCE_SWAP' (enlaza mainComponent; defecto = id del componente).
async function crearFamilia(T, o) {
  const pagina = await irA('Componentes');
  const familias = pagina.findOne((n) => n.type === 'FRAME' && n.name === 'familias');
  if (!familias) throw new Error('No encuentro el frame «familias» en Componentes');
  if (familias.findOne((n) => n.name === `familia · ${o.nombre}`)) throw new Error(`Ya existe «familia · ${o.nombre}»`);

  const familia = T.marco(null, 'VERTICAL', { nombre: `familia · ${o.nombre}`, gap: 'space/4' });
  familias.appendChild(familia); // «familias» es auto-layout horizontal con salto de línea
  await T.texto(familia, o.nombre, 'Título 2', 'color/text/primary');

  let maestro;
  if (o.variantes.length === 1 && !o.variantes[0].name.includes('=')) {
    maestro = o.variantes[0];
    maestro.name = o.nombre;
    familia.appendChild(maestro);
  } else {
    maestro = figma.combineAsVariants(o.variantes, familia);
    maestro.name = o.nombre;
    // Rejilla: margen 24, columnas del ancho de la variante más ancha + 40, filas de la más alta + 24.
    const cols = o.columnas || 4;
    const anchoCol = Math.max(...o.variantes.map((v) => v.width)) + 40;
    const altoFila = Math.max(...o.variantes.map((v) => v.height)) + 24;
    o.variantes.forEach((v, i) => { v.x = 24 + (i % cols) * anchoCol; v.y = 24 + Math.floor(i / cols) * altoFila; });
    const filas = Math.ceil(o.variantes.length / cols);
    maestro.resize(24 + cols * anchoCol - 16, 24 + filas * altoFila);
  }
  maestro.description = o.descripcion;

  const claves = {};
  const variantes = maestro.type === 'COMPONENT_SET' ? maestro.children : [maestro];
  for (const p of o.propiedades || []) {
    const clave = maestro.addComponentProperty(p.nombre, p.tipo, p.defecto);
    claves[p.nombre] = clave;
    const ref = p.tipo === 'TEXT' ? 'characters' : p.tipo === 'BOOLEAN' ? 'visible' : 'mainComponent';
    for (const v of variantes) {
      const capa = v.findOne((n) => n.name === p.capa);
      if (!capa) throw new Error(`La variante «${v.name}» no tiene la capa «${p.capa}» para la propiedad «${p.nombre}»`);
      capa.componentPropertyReferences = { ...(capa.componentPropertyReferences || {}), [ref]: clave };
    }
  }

  return {
    familiaId: familia.id,
    maestroId: maestro.id,
    tipo: maestro.type,
    variantes: variantes.map((v) => ({ id: v.id, name: v.name })),
    propiedades: claves,
  };
}
