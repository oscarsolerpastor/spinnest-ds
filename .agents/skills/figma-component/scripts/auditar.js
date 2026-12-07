// auditar.js · Solo lectura. Ejecútalo solo en use_figma. Cambia las constantes.
// Comprueba que un maestro o una ficha cumplen «solo tokens» y, con CONTRASTES, mide el contraste de cada variante.
const RAIZ_ID = '0:0';      // id del COMPONENT_SET, del COMPONENT o de la «Ficha del componente»
const CONTRASTES = false;   // true: además, contraste texto/fondo de cada variante (para la tarjeta Estados)

const ESTILOS_HEREDADOS = ['Body Text', 'Heading Text', 'Title Text', 'Small Text'];
const raiz = await figma.getNodeByIdAsync(RAIZ_ID);
if (!raiz || !('children' in raiz)) return { error: `${RAIZ_ID} no existe o no tiene hijos` };
let p = raiz;
while (p.type !== 'PAGE') p = p.parent;
await figma.setCurrentPageAsync(p);

const colecciones = {};
for (const c of await figma.variables.getLocalVariableCollectionsAsync()) colecciones[c.id] = c;
const cacheVar = {};
const variable = async (id) => (cacheVar[id] ??= await figma.variables.getVariableByIdAsync(id));

const incidencias = [];
const anota = (n, problema) => { if (incidencias.length < 150) incidencias.push({ id: n.id, capa: n.name, problema }); };

async function revisaPinturas(n, prop) {
  const pinturas = n[prop];
  if (!Array.isArray(pinturas)) return;
  for (const pi of pinturas) {
    if (pi.visible === false) continue;
    if (pi.type !== 'SOLID') { if (pi.type !== 'IMAGE') anota(n, `${prop}: pintura ${pi.type} sin token`); continue; }
    const ref = pi.boundVariables && pi.boundVariables.color;
    if (!ref) { anota(n, `${prop}: color sin variable`); continue; }
    const v = await variable(ref.id);
    const col = v && colecciones[v.variableCollectionId];
    if (col && col.name !== 'Roles') anota(n, `${prop}: usa ${v.name} de ${col.name}; usa un rol`);
  }
}
const ligado = (n, k) => n.boundVariables && n.boundVariables[k];

async function revisa(n, dentroDeInstancia) {
  if (n.visible === false) return;
  if (!dentroDeInstancia && n.type !== 'COMPONENT_SET') {
    await revisaPinturas(n, 'fills');
    await revisaPinturas(n, 'strokes');
    if ('strokes' in n && n.strokes.length && n.strokeWeight > 1 && n.type !== 'VECTOR' && !ligado(n, 'strokeTopWeight')) anota(n, `grosor de trazo ${n.strokeWeight} sin variable`);
    if ('effects' in n && n.effects.length && !n.effectStyleId) anota(n, 'efecto sin estilo');
    if ('layoutMode' in n && n.layoutMode !== 'NONE') {
      const raizFicha = n.name === 'Ficha del componente';
      if (n.itemSpacing > 0 && !ligado(n, 'itemSpacing') && n.primaryAxisAlignItems !== 'SPACE_BETWEEN') anota(n, `gap ${n.itemSpacing} sin variable`);
      for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) {
        if (n[k] > 0 && !ligado(n, k) && !(raizFicha && n[k] === 64)) anota(n, `${k} ${n[k]} sin variable`);
      }
    }
    if ('topLeftRadius' in n && n.type !== 'INSTANCE') {
      for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) {
        if (n[k] > 0 && !ligado(n, k)) { anota(n, `radio ${n[k]} sin variable`); break; }
      }
    }
    if (n.type === 'TEXT') {
      const esCodigo = n.name === 'código';
      if (!n.textStyleId && !esCodigo) anota(n, 'texto sin estilo de texto');
      if (typeof n.textStyleId === 'string' && n.textStyleId) {
        const s = await figma.getStyleByIdAsync(n.textStyleId);
        if (s && ESTILOS_HEREDADOS.includes(s.name)) anota(n, `estilo heredado «${s.name}»`);
      }
      if (esCodigo && !ligado(n, 'fontSize')) anota(n, 'código: tamaño sin variable');
    }
  }
  if (n.type === 'INSTANCE') {
    const m = await n.getMainComponentAsync();
    if (!m) anota(n, 'instancia sin componente principal');
    else if (m.remote) anota(n, `instancia de un componente externo (${m.name})`);
  }
  if ('children' in n) for (const c of n.children) await revisa(c, dentroDeInstancia || n.type === 'INSTANCE');
}
await revisa(raiz, false);

// Reglas propias de un maestro.
if (raiz.type === 'COMPONENT_SET') {
  if (!raiz.description) anota(raiz, 'el set no tiene descripción');
  for (const v of raiz.children) if (!/^[^=,]+=[^=,]+(, [^=,]+=[^=,]+)*$/.test(v.name)) anota(v, 'nombre de variante fuera del patrón «Propiedad=Valor, …»');
}

// Contraste texto/fondo por variante (valores resueltos de las variables, modo por defecto).
let contrastes;
if (CONTRASTES && (raiz.type === 'COMPONENT_SET' || raiz.type === 'COMPONENT')) {
  async function resuelve(id) {
    let v = await variable(id);
    const rol = v && v.name;
    for (let i = 0; v && i < 10; i++) {
      const val = v.valuesByMode[colecciones[v.variableCollectionId].defaultModeId];
      if (val && val.type === 'VARIABLE_ALIAS') v = await variable(val.id);
      else return { nombre: rol, rgb: val };
    }
    return null;
  }
  const lum = ({ r, g, b }) => { const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10; };
  const colorDe = (n, prop) => { const pi = (n[prop] || []).find((q) => q.type === 'SOLID' && q.visible !== false); return pi && pi.boundVariables && pi.boundVariables.color ? pi.boundVariables.color.id : null; };
  // Fondo: el primer relleno de la variante o de un ancestro hasta la página (por defecto color/background/page).
  const page = (await figma.variables.getLocalVariablesAsync()).find((v) => v.name === 'color/background/page');
  contrastes = [];
  for (const v of raiz.type === 'COMPONENT_SET' ? raiz.children : [raiz]) {
    const fondoId = colorDe(v, 'fills') || (page && page.id);
    const fondo = fondoId && (await resuelve(fondoId));
    for (const t of v.findAllWithCriteria({ types: ['TEXT'] })) {
      const tid = colorDe(t, 'fills');
      const tx = tid && (await resuelve(tid));
      if (!tx || !fondo) continue;
      const r = ratio(tx.rgb, fondo.rgb);
      contrastes.push({ variante: v.name, capa: t.name, texto: tx.nombre, fondo: fondo.nombre, ratio: r, AA: r >= 4.5 ? 'sí' : 'no', opacidad: v.opacity });
    }
  }
}

return { raiz: { id: raiz.id, name: raiz.name, type: raiz.type }, total: incidencias.length, incidencias, contrastes };
