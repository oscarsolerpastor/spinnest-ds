// ficha.js · Pégalo después de tokens.js y termina con: return await crearFicha(SPEC);
// Construye la página «↳ <nombre>» y su «Ficha del componente» con el patrón de la página ↳ Button.
// El formato de SPEC está en references/patron-ficha.md.

const ICONO_HAZ = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 12.5L9.5 17L19 7" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICONO_NO_HAGAS = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#000" stroke-width="2.2"/><path d="M12 7.5V12.5" stroke="#000" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.3" r="1.3" fill="#000"/></svg>';
// El #000 del SVG solo existe un instante: icono() enlaza todos los trazos y rellenos a un rol.

async function crearFicha(SPEC) {
  const T = await cargarTokens();
  const nodo = async (id) => {
    const n = await figma.getNodeByIdAsync(id);
    if (!n || (n.type !== 'COMPONENT_SET' && n.type !== 'COMPONENT')) throw new Error(`${id} no es un componente ni un set`);
    return n;
  };
  // Modo plantilla (SPEC.plantilla = true): huecos discontinuos en lugar de instancias.
  const maestroPrincipal = SPEC.plantilla ? null : await nodo(SPEC.maestroId);
  const creados = {};
  const hueco = async (padre, etiqueta, ancho, alto) => {
    const h = T.marco(padre, 'HORIZONTAL', { nombre: 'hueco', padY: 'space/3', padX: 'space/4', radio: 'radius/sm', alinear: 'CENTER', justificar: 'CENTER' });
    T.trazo(h, 'color/text/tertiary', 1, { discontinuo: [4, 4] });
    await T.texto(h, etiqueta, 'Ayuda', 'color/text/secondary');
    if (ancho) { h.resize(ancho, alto || h.height); h.layoutSizingHorizontal = 'FIXED'; h.layoutSizingVertical = 'FIXED'; }
    return h;
  };
  // Coloca una instancia del maestro (o un hueco en modo plantilla) dentro de «padre».
  const pieza = async (padre, maestroId, props, etiqueta) => {
    if (SPEC.plantilla) return hueco(padre, etiqueta || 'Instancia del componente');
    const inst = T.instancia(maestroId ? await nodo(maestroId) : maestroPrincipal, props || {});
    padre.appendChild(inst);
    return inst;
  };

  // ---------- página y marco raíz ----------
  let pagina, ficha;
  if (SPEC.fichaId) {
    // Continuación de una ficha empezada en otra llamada (si no cabe en una sola).
    ficha = await figma.getNodeByIdAsync(SPEC.fichaId);
    if (!ficha || ficha.type !== 'FRAME') throw new Error('fichaId no es un frame');
    pagina = ficha.parent;
    await figma.setCurrentPageAsync(pagina);
  } else {
    const nombrePagina = SPEC.pagina || `↳ ${SPEC.nombre}`;
    if (figma.root.children.some((p) => p.name === nombrePagina)) throw new Error(`Ya existe la página «${nombrePagina}»`);
    pagina = figma.createPage();
    pagina.name = nombrePagina;
    // Por defecto justo antes de Documentación; SPEC.despuesDe la coloca detrás de otra página.
    const iRef = figma.root.children.findIndex((p) => p.name === (SPEC.despuesDe || 'Documentación'));
    if (iRef >= 0) figma.root.insertChild(SPEC.despuesDe ? iRef + 1 : iRef, pagina);
    await figma.setCurrentPageAsync(pagina);
    ficha = T.marco(null, 'VERTICAL', { nombre: 'Ficha del componente', gap: 'space/10', relleno: 'color/background/page' });
    pagina.appendChild(ficha);
    // Padding 64 sin variable: igual que las fichas existentes (no hay space/16 en Medidas).
    ficha.paddingTop = ficha.paddingBottom = ficha.paddingLeft = ficha.paddingRight = 64;
    ficha.resize(1600, ficha.height);
    ficha.layoutSizingHorizontal = 'FIXED';
    ficha.layoutSizingVertical = 'HUG';
    ficha.x = 0; ficha.y = 0;
  }
  const quiere = (s) => !SPEC.secciones || SPEC.secciones.includes(s);

  // ---------- piezas ----------
  const seccion = async (titulo, texto) => {
    const s = T.marco(ficha, 'VERTICAL', { nombre: titulo, gap: 'space/4', ancho: 'FILL' });
    await T.texto(s, titulo, 'Título 2', 'color/text/primary');
    if (texto) await T.texto(s, texto, 'Cuerpo', 'color/text/secondary', { llenar: true });
    return s;
  };
  const numero = async (padre, n) => {
    const f = T.marco(padre, 'HORIZONTAL', { nombre: 'número', radio: 'radius/pill', relleno: 'color/brand', alinear: 'CENTER', justificar: 'CENTER' });
    f.resize(24, 24);
    f.layoutSizingHorizontal = 'FIXED';
    f.layoutSizingVertical = 'FIXED';
    await T.texto(f, String(n), 'Etiqueta', 'color/text/on-action');
    return f;
  };
  const icono = (padre, svg, rol) => {
    const f = figma.createNodeFromSvg(svg);
    f.name = 'icono';
    f.fills = [];
    padre.appendChild(f);
    for (const n of f.findAll(() => true)) {
      if ('strokes' in n && n.strokes.length) n.strokes = [T.pintura(rol)];
      if ('fills' in n && n.fills.length) n.fills = [T.pintura(rol)];
    }
    return f;
  };
  const tarjeta = async (padre, titulo) => {
    const c = T.marco(padre, 'VERTICAL', { nombre: titulo, gap: 'space/3', padY: 'space/6', padX: 'space/6', radio: 'radius/card', relleno: 'color/background/surface', ancho: 'FILL' });
    await T.texto(c, titulo, 'Título de tarjeta', 'color/text/primary');
    return c;
  };

  // ---------- Cabecera ----------
  if (quiere('cabecera')) {
    const cab = T.marco(ficha, 'VERTICAL', { nombre: 'Cabecera', gap: 'space/2', ancho: 'FILL' });
    await T.texto(cab, 'Componente', 'Etiqueta', 'color/brand');
    const tit = T.marco(cab, 'HORIZONTAL', { nombre: 'Título', gap: 'space/4', alinear: 'CENTER' });
    await T.texto(tit, SPEC.nombre, 'Título 1', 'color/text/primary');
    const est = T.marco(tit, 'HORIZONTAL', { nombre: 'Estado', padY: 'space/1', padX: 'space/2', radio: 'radius/pill', relleno: 'color/background/surface' });
    await T.texto(est, SPEC.estado || 'Estable · 1.0', 'Ayuda', 'color/success');
    await T.texto(cab, SPEC.descripcion, 'Cuerpo', 'color/text/secondary', { llenar: true });
    const nota = T.marco(cab, 'HORIZONTAL', { nombre: 'Nota', padY: 'space/2', padX: 'space/4', radio: 'radius/sm', relleno: 'color/background/surface' });
    await T.texto(nota, SPEC.nota || `El componente maestro está en la página Componentes · ${SPEC.nombre}`, 'Ayuda', 'color/text/primary');
    creados.cabecera = cab.id;
  }

  // ---------- Variantes (una sección por familia) ----------
  if (quiere('variantes')) {
    creados.variantes = [];
    for (const m of SPEC.variantes || []) {
      const s = await seccion(m.titulo || 'Variantes', m.texto);
      const matriz = T.marco(s, 'VERTICAL', { nombre: 'Matriz', gap: 'space/4', ancho: 'FILL' });
      const columnas = m.columnas ? m.columnas.valores : [null];
      const filas = m.filas ? m.filas.valores : [m.etiqueta || ''];
      if (m.columnas) {
        const cab = T.marco(matriz, 'HORIZONTAL', { nombre: 'Columnas', gap: 'space/4', ancho: 'FILL' });
        const esquina = figma.createFrame();
        esquina.name = 'esquina';
        esquina.fills = [];
        esquina.resize(176, 1);
        cab.appendChild(esquina);
        for (const c of columnas) {
          const h = T.marco(cab, 'HORIZONTAL', { nombre: c, ancho: 'FILL' });
          await T.texto(h, c, 'Ayuda', 'color/text/secondary');
        }
      }
      for (const f of filas) {
        const fila = T.marco(matriz, 'HORIZONTAL', { nombre: f || 'fila', gap: 'space/4', alinear: 'CENTER', ancho: 'FILL' });
        const et = T.marco(fila, 'HORIZONTAL', { nombre: 'etiqueta', ancho: 176 });
        if (f) await T.texto(et, f, 'Ayuda', 'color/text/secondary');
        for (const c of columnas) {
          const celda = T.marco(fila, 'HORIZONTAL', { nombre: [f, c].filter(Boolean).join(' ') || 'celda', padY: 'space/6', padX: 'space/4', alinear: 'CENTER', justificar: 'CENTER', ancho: 'FILL' });
          T.trazo(celda, 'color/brand', 1, { discontinuo: [6, 6] });
          const props = { ...(m.fijas || {}), ...((m.porFila || {})[f] || {}) };
          if (m.filas) props[m.filas.prop] = f;
          if (m.columnas) props[m.columnas.prop] = c;
          await pieza(celda, m.maestroId, props, [f, c].filter(Boolean).join(' · ') || 'Instancia');
        }
      }
      creados.variantes.push(s.id);
    }
  }

  // ---------- Anatomía ----------
  if (quiere('anatomia') && SPEC.anatomia) {
    const A = SPEC.anatomia;
    const s = await seccion('Anatomía');
    const fila = T.marco(s, 'HORIZONTAL', { nombre: 'Anatomía', gap: 'space/10', alinear: 'CENTER', ancho: 'FILL' });
    const lienzo = figma.createFrame();
    lienzo.name = 'Lienzo';
    lienzo.fills = [];
    lienzo.clipsContent = false;
    fila.appendChild(lienzo);
    T.trazo(lienzo, 'color/brand', 1, { discontinuo: [6, 6] });
    const inst = SPEC.plantilla ? await hueco(lienzo, 'Instancia del componente', 280, 48) : await pieza(lienzo, A.maestroId, A.props);
    lienzo.resize(Math.max(720, inst.width + 160), Math.max(212, inst.height + 168));
    inst.x = Math.round((lienzo.width - inst.width) / 2);
    inst.y = Math.round((lienzo.height - inst.height) / 2);

    const ax = lienzo.absoluteTransform[0][2];
    for (const [i, p] of A.partes.entries()) {
      const capa = p.capa && !SPEC.plantilla ? inst.findOne((n) => n.name === p.capa) : null;
      if (p.capa && !SPEC.plantilla && !capa) throw new Error(`La instancia no tiene la capa «${p.capa}» (anatomía: ${p.nombre})`);
      // posicion (0–1): punto horizontal sobre la instancia cuando no hay capa (plantilla o parte sin capa).
      const cx = capa ? capa.absoluteTransform[0][2] - ax + capa.width / 2 : inst.x + inst.width * (p.posicion ?? 0.5);
      const arriba = (p.lado || 'arriba') === 'arriba';
      const borde = arriba ? inst.y : inst.y + inst.height;
      const guia = figma.createRectangle();
      guia.name = 'guía';
      guia.resize(1.5, 32);
      guia.x = cx - 0.75;
      guia.y = arriba ? borde - 32 : borde;
      T.relleno(guia, 'color/brand');
      const punto = figma.createEllipse();
      punto.name = 'punto';
      punto.resize(7, 7);
      punto.x = cx - 3.5;
      punto.y = borde - 3.5;
      T.relleno(punto, 'color/brand');
      lienzo.appendChild(guia);
      lienzo.appendChild(punto);
      const num = await numero(lienzo, i + 1);
      num.x = cx - 12;
      num.y = arriba ? borde - 56 : borde + 32;
    }

    const leyenda = T.marco(fila, 'VERTICAL', { nombre: 'Leyenda', gap: 'space/6', ancho: 'FILL' });
    for (const [i, p] of A.partes.entries()) {
      const item = T.marco(leyenda, 'HORIZONTAL', { nombre: p.nombre, gap: 'space/4', ancho: 'FILL' });
      await numero(item, i + 1);
      const tx = T.marco(item, 'VERTICAL', { nombre: 'texto', gap: 'space/1', ancho: 'FILL' });
      await T.texto(tx, p.nombre, 'Título de tarjeta', 'color/text/primary');
      await T.texto(tx, p.texto, 'Ayuda', 'color/text/secondary', { llenar: true });
    }
    creados.anatomia = s.id;
  }

  // ---------- Uso ----------
  if (quiere('uso') && SPEC.uso) {
    const s = await seccion('Uso');
    const fila = T.marco(s, 'HORIZONTAL', { nombre: 'Uso', gap: 'space/6', ancho: 'FILL' });
    for (const [clave, titulo, rol, svg] of [['haz', 'Haz', 'color/success', ICONO_HAZ], ['noHagas', 'No hagas', 'color/error', ICONO_NO_HAGAS]]) {
      const u = SPEC.uso[clave];
      const card = T.marco(fila, 'VERTICAL', { nombre: titulo, radio: 'radius/card', ancho: 'FILL' });
      T.trazo(card, 'color/border/default', 'border/width');
      card.clipsContent = true;
      const ej = T.marco(card, 'HORIZONTAL', { nombre: 'ejemplo', gap: 'space/4', padY: 'space/8', padX: 'space/6', relleno: 'color/background/surface', alinear: 'CENTER', justificar: 'CENTER', ancho: 'FILL' });
      for (const e of u.ejemplos || []) await pieza(ej, e.maestroId, e.props, e.etiqueta);
      const tx = T.marco(card, 'VERTICAL', { nombre: 'texto', gap: 'space/2', padY: 'space/6', padX: 'space/6', ancho: 'FILL' });
      const cab = T.marco(tx, 'HORIZONTAL', { nombre: 'cabecera', gap: 'space/2', alinear: 'CENTER' });
      icono(cab, svg, rol);
      await T.texto(cab, titulo, 'Título de tarjeta', rol);
      await T.texto(tx, u.texto, 'Cuerpo', 'color/text/primary', { llenar: true });
    }
    creados.uso = s.id;
  }

  // ---------- Accesibilidad y código ----------
  if (quiere('accesibilidad') && SPEC.accesibilidad) {
    const a = SPEC.accesibilidad;
    const s = await seccion('Accesibilidad y código');
    const f1 = T.marco(s, 'HORIZONTAL', { nombre: 'fila', gap: 'space/6', ancho: 'FILL' });
    const na = await tarjeta(f1, 'Nombre accesible');
    await T.texto(na, a.nombreAccesible, 'Cuerpo', 'color/text/secondary', { llenar: true });
    const tec = await tarjeta(f1, 'Teclado');
    for (const [tecla, efecto] of a.teclado || []) {
      const r = T.marco(tec, 'HORIZONTAL', { nombre: 'tecla', gap: 'space/4', alinear: 'CENTER', ancho: 'FILL' });
      const k = T.marco(r, 'HORIZONTAL', { nombre: 'tecla', padY: 'space/1', padX: 'space/2', radio: 'radius/sm' });
      T.trazo(k, 'color/text/tertiary', 1);
      await T.texto(k, tecla, 'Ayuda', 'color/text/primary');
      await T.texto(r, efecto, 'Cuerpo', 'color/text/secondary', { llenar: true });
    }
    const f2 = T.marco(s, 'HORIZONTAL', { nombre: 'fila', gap: 'space/6', ancho: 'FILL' });
    const es = await tarjeta(f2, 'Estados');
    await T.texto(es, a.estados, 'Cuerpo', 'color/text/secondary', { llenar: true });
    const co = await tarjeta(f2, 'En código (hoy)');
    const bloque = T.marco(co, 'VERTICAL', { nombre: 'código', padY: 'space/3', padX: 'space/4', radio: 'radius/sm', relleno: 'color/background/page', ancho: 'FILL' });
    T.codigo(bloque, a.codigo);
    if (a.notaCodigo) await T.texto(co, a.notaCodigo, 'Ayuda', 'color/text/secondary', { llenar: true });
    creados.accesibilidad = s.id;
  }

  return { paginaId: pagina.id, fichaId: ficha.id, secciones: creados, alto: Math.round(ficha.height), monoDisponible: T.hayMono };
}
