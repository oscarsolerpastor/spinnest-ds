// tokens.js · Preludio para use_figma. Pégalo al principio de toda llamada que escriba.
// Resuelve variables y estilos de texto POR NOMBRE y lanza un error si no existen:
// nunca sustituyas un token que falta por un valor en crudo.

const ESTILOS_HEREDADOS = ['Body Text', 'Heading Text', 'Title Text', 'Small Text'];
const FUENTE_CODIGO = { family: 'Atkinson Hyperlegible Mono', style: 'Regular' };

// Cambia de página una sola vez por llamada (si ya estás en ella, no hace nada).
async function irA(nombrePagina) {
  const pagina = figma.root.children.find((p) => p.name === nombrePagina);
  if (!pagina) throw new Error(`No encuentro la página «${nombrePagina}»`);
  if (figma.currentPage !== pagina) await figma.setCurrentPageAsync(pagina);
  return pagina;
}

async function cargarTokens() {
  const colecciones = await figma.variables.getLocalVariableCollectionsAsync();
  const nombreColeccion = {};
  for (const c of colecciones) nombreColeccion[c.id] = c.name;
  const vars = {};
  for (const v of await figma.variables.getLocalVariablesAsync()) {
    vars[v.name] = { v, coleccion: nombreColeccion[v.variableCollectionId] };
  }
  const estilos = {};
  for (const s of await figma.getLocalTextStylesAsync()) estilos[s.name] = s;

  function v(nombre) {
    const e = vars[nombre];
    if (!e) throw new Error(`Falta la variable «${nombre}» en Figma. Para y pregunta al usuario.`);
    return e;
  }
  function color(nombre) {
    const e = v(nombre);
    if (e.coleccion !== 'Roles') throw new Error(`«${nombre}» no es un rol (colección ${e.coleccion}). Usa una variable de Roles.`);
    return e.v;
  }
  function medida(nombre) { return v(nombre).v; }

  const pintura = (nombre) =>
    figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', color(nombre));

  function relleno(nodo, nombre) { nodo.fills = nombre ? [pintura(nombre)] : []; return nodo; }
  function trazo(nodo, nombre, grosor = 'border/width', opciones = {}) {
    nodo.strokes = [pintura(nombre)];
    if (grosor === 1) nodo.strokeWeight = 1; // trazo guía de 1 px (marcos discontinuos de la ficha): no hay token
    else for (const k of ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) nodo.setBoundVariable(k, medida(grosor));
    if (opciones.discontinuo) nodo.dashPattern = opciones.discontinuo;
    if (opciones.alinear) nodo.strokeAlign = opciones.alinear;
    return nodo;
  }
  function num(nodo, prop, nombre) { nodo.setBoundVariable(prop, medida(nombre)); return nodo; }
  function radio(nodo, nombre) {
    for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) nodo.setBoundVariable(k, medida(nombre));
    return nodo;
  }
  function padding(nodo, y, x = y) {
    if (y) { num(nodo, 'paddingTop', y); num(nodo, 'paddingBottom', y); }
    if (x) { num(nodo, 'paddingLeft', x); num(nodo, 'paddingRight', x); }
    return nodo;
  }

  // Carga las fuentes de los estilos de la casa (y la monoespaciada del código).
  for (const s of Object.values(estilos)) {
    if (!ESTILOS_HEREDADOS.includes(s.name)) await figma.loadFontAsync(s.fontName);
  }
  let hayMono = true;
  try { await figma.loadFontAsync(FUENTE_CODIGO); } catch (e) { hayMono = false; }

  function estilo(nombre) {
    if (ESTILOS_HEREDADOS.includes(nombre)) throw new Error(`«${nombre}» es un estilo heredado: no se usa.`);
    const s = estilos[nombre];
    if (!s) throw new Error(`Falta el estilo de texto «${nombre}». Para y pregunta al usuario.`);
    return s;
  }

  // Marco con auto-layout. o: { nombre, gap, padY, padX, radio, relleno, alinear, justificar, ancho, alto }
  function marco(padre, dir, o = {}) {
    const f = figma.createAutoLayout(dir, { name: o.nombre || 'marco' });
    f.fills = [];
    f.clipsContent = false;
    if (padre) padre.appendChild(f);
    configurar(f, o);
    return f;
  }
  function configurar(f, o) {
    if (o.gap) num(f, 'itemSpacing', o.gap);
    if (o.padY || o.padX) padding(f, o.padY, o.padX);
    if (o.radio) radio(f, o.radio);
    if (o.relleno) relleno(f, o.relleno);
    if (o.alinear) f.counterAxisAlignItems = o.alinear;
    if (o.justificar) f.primaryAxisAlignItems = o.justificar;
    if (o.ancho === 'FILL') f.layoutSizingHorizontal = 'FILL';
    else if (typeof o.ancho === 'number') { f.resize(o.ancho, f.height); f.layoutSizingHorizontal = 'FIXED'; }
    if (o.alto === 'FILL') f.layoutSizingVertical = 'FILL';
    else if (typeof o.alto === 'number') { f.resize(f.width, o.alto); f.layoutSizingVertical = 'FIXED'; }
    return f;
  }
  // Variante de componente con auto-layout (mismas opciones que marco()).
  function componente(nombre, dir, o = {}) {
    const c = figma.createComponent();
    c.name = nombre;
    c.layoutMode = dir;
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.fills = [];
    configurar(c, o);
    return c;
  }

  // Texto con estilo + color de rol (async: usa await). o: { nombre, llenar (ancho FILL con salto de línea), alinear }
  async function texto(padre, caracteres, nombreEstilo, nombreColor, o = {}) {
    const t = figma.createText();
    const s = estilo(nombreEstilo);
    t.fontName = s.fontName;
    t.characters = caracteres;
    await t.setTextStyleIdAsync(s.id);
    relleno(t, nombreColor);
    if (o.nombre) t.name = o.nombre;
    if (o.alinear) t.textAlignHorizontal = o.alinear;
    if (padre) padre.appendChild(t);
    if (o.llenar) { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; }
    return t;
  }
  // Código monoespaciado (no hay estilo de texto de código en Figma): tamaño enlazado a font-size/small.
  function codigo(padre, caracteres) {
    const t = figma.createText();
    if (hayMono) t.fontName = FUENTE_CODIGO;
    t.characters = caracteres;
    t.name = 'código';
    num(t, 'fontSize', 'font-size/small');
    relleno(t, 'color/text/primary');
    padre.appendChild(t);
    t.textAutoResize = 'HEIGHT';
    t.layoutSizingHorizontal = 'FILL';
    return t;
  }

  // Instancia de un set/componente con propiedades por nombre legible: { variant: 'primary', label: 'Seguir' }.
  function instancia(maestro, props = {}) {
    const base = maestro.type === 'COMPONENT_SET' ? maestro.defaultVariant : maestro;
    const i = base.createInstance();
    if (Object.keys(props).length) {
      const claves = Object.keys(i.componentProperties);
      const traducido = {};
      for (const [k, valor] of Object.entries(props)) {
        const clave = claves.find((c) => c === k || c.split('#')[0] === k);
        if (!clave) throw new Error(`El componente no tiene la propiedad «${k}». Tiene: ${claves.map((c) => c.split('#')[0]).join(', ')}`);
        traducido[clave] = valor;
      }
      i.setProperties(traducido);
    }
    return i;
  }

  return { v, color, medida, pintura, relleno, trazo, num, radio, padding, estilo, marco, componente, texto, codigo, instancia, hayMono };
}
