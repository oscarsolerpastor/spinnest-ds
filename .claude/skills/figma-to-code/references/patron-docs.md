# Patrón de la documentación (`<Nombre>.mdx`)

Una página MDX por componente, junto a sus stories, que sustituye a la página automática. Sigue el **mismo orden que la ficha de Figma** (`↳ <Nombre>`) y añade dos secciones que en Figma son tarjetas: **Especificación** y **Accesibilidad**. Plantilla: `assets/Componente.mdx`.

No añadas `tags: ['autodocs']` a las stories: la página es este MDX, enlazado con `<Meta of={…Stories} />`.

## Secciones

1. **Cabecera**: nombre, estado de madurez (el de la ficha: `Estable · 1.0`), la descripción de Figma («verbo + qué hace + cuándo usar otro componente») y el enlace al nodo del set en Figma (`https://www.figma.com/design/UN5ZJh6DfcubzUtEWpEHjH/?node-id=<id>`).
2. **Variantes**: `<Canvas of={Stories.AllVariants} />` y un `<Canvas>` por variante con una frase de cuándo usarla.
3. **Estados**: `<Canvas>` de `Hover`, `Focus`, `Disabled`… con qué cambia en cada uno (lo que dice la ficha).
4. **Anatomía**: lista numerada de las partes de la ficha, cada una con su medida y su token («Píldora de `--target-min` de alto, radio `--radius-pill`»).
5. **Uso**: «Haz» y «No hagas» de la ficha, con un ejemplo real en cada uno cuando se pueda.
6. **Especificación**:
   - `<Controls of={Stories.Primary} />` o `<ArgTypes of={Stories} />` (tabla de props generada desde los tipos).
   - Tabla **Figma → React**: propiedad de Figma, prop, tipo, valor por defecto.
   - Tabla **Estado de Figma → código** (la de `patron-codigo.md` aplicada al componente).
   - Tabla **Tokens por parte**: parte, propiedad CSS, token.
7. **Accesibilidad**: el contrato, ya verificado.
   - Patrón de la APG con enlace y **fecha de consulta**; componente de React Aria que lo implementa.
   - Tabla **Teclado** (tecla, acción) y tabla **Roles, estados y propiedades** (atributo, cuándo, valor).
   - Nombre accesible y gestión del foco.
   - Tabla **Lector de pantalla** (qué se oye, story): la del contrato, verificada con el lector virtual.
   - Criterios WCAG 2.2 que aplican y cómo se cumplen.
   - Contraste: las cifras medidas en Figma y, si alguna no llega, la remisión a Documentación · Deuda de accesibilidad.
   - **Pruebas manuales pendientes** con lector de pantalla (VoiceOver + Safari, NVDA + Firefox): qué hay que escuchar, empezando por lo que el lector virtual no puede comprobar.

## Cómo se escribe

Castellano, frases cortas, sin jerga; números con coma decimal. Las props, valores y tokens van tal cual, entre comillas invertidas (`variant="primary"`, `--color-brand`). No copies párrafos de la APG: resume y enlaza.
