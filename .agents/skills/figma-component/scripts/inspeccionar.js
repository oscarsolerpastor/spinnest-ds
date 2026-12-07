// inspeccionar.js · Solo lectura. Ejecútalo solo en use_figma (Fase 1). Cambia NOMBRE.
const NOMBRE = 'Nombre del componente';

const ESTILOS_HEREDADOS = ['Body Text', 'Heading Text', 'Title Text', 'Small Text'];
const paginas = figma.root.children.map((p) => ({ id: p.id, name: p.name }));

const componentes = paginas.find((p) => p.name === 'Componentes');
if (!componentes) return { error: 'No hay página Componentes', paginas };
const pagina = await figma.getNodeByIdAsync(componentes.id);
await figma.setCurrentPageAsync(pagina);

const familiasFrame = pagina.findOne((n) => n.type === 'FRAME' && n.name === 'familias');
const familias = (familiasFrame ? familiasFrame.children : []).map((f) => {
  const m = 'children' in f ? f.children.find((c) => c.type === 'COMPONENT_SET' || c.type === 'COMPONENT') : null;
  return { familia: f.name, id: f.id, maestro: m ? { id: m.id, type: m.type, variantes: m.type === 'COMPONENT_SET' ? m.children.length : 1 } : null };
});
const iconos = pagina.findAllWithCriteria({ types: ['COMPONENT'] })
  .filter((c) => c.name.startsWith('Icono/'))
  .map((c) => ({ id: c.id, name: c.name }));

const colecciones = await figma.variables.getLocalVariableCollectionsAsync();
const variables = {};
for (const c of colecciones) {
  variables[c.name] = [];
  for (const id of c.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (v) variables[c.name].push(v.name);
  }
}
const estilosTexto = (await figma.getLocalTextStylesAsync())
  .filter((s) => !ESTILOS_HEREDADOS.includes(s.name))
  .map((s) => `${s.name} (${s.fontName.style} ${s.fontSize})`);

const n = NOMBRE.toLowerCase();
const coincidencias = {
  pagina: paginas.filter((p) => p.name.replace('↳ ', '').toLowerCase() === n),
  familia: familias.filter((f) => f.familia.replace('familia · ', '').toLowerCase() === n),
  parecidas: familias.filter((f) => f.familia.toLowerCase().includes(n.split(' ')[0])).map((f) => f.familia),
};

return { paginas, familias, iconos, variables, estilosTexto, coincidencias };
