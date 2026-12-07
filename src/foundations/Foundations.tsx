import type { CSSProperties } from 'react';
import {
  fontSizes,
  palette,
  radii,
  roleGroups,
  shapeTokens,
  spaces,
  textStyles,
  type RoleToken,
  type TextStyleToken,
} from '../tokens/tokens';
import './foundations.css';

const swatchColor = (name: string): CSSProperties => ({
  background: `var(--${name})`,
});

/** Los 13 colores base de la paleta. */
export function PaletteGrid() {
  return (
    <div className="fd-grid fd-grid--palette">
      {palette.map((color) => (
        <figure key={color.name} className="fd-swatch">
          <div className="fd-swatch__color" style={swatchColor(color.name)} />
          <figcaption>
            <strong className="fd-swatch__name">{color.name}</strong>
            <code className="fd-code">{`var(--${color.name})`}</code>
            <span className="fd-meta">
              {color.hex} · Tailwind: {color.tailwind}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function RoleCard({ role }: { role: RoleToken }) {
  return (
    <article className="fd-card fd-role">
      <div
        className="fd-role__color"
        style={{ background: `var(${role.variable})` }}
      />
      <h4 className="fd-role__name">{role.figma}</h4>
      <code className="fd-code">{`var(${role.variable})`}</code>
      <p className="fd-meta">
        Palette: {role.palette} · {role.hex}
      </p>
      <p className="fd-role__usage">{role.usage}</p>
      <p
        className={
          role.passesAA ? 'fd-badge fd-badge--ok' : 'fd-badge fd-badge--warn'
        }
      >
        {role.contrast} · {role.passesAA ? 'cumple AA' : 'NO cumple AA'}
      </p>
    </article>
  );
}

/** Los roles de color, agrupados como en Figma. */
export function RoleGroups({ only }: { only?: string }) {
  const groups = only
    ? roleGroups.filter((group) => group.name === only)
    : roleGroups;
  return (
    <>
      {groups.map((group) => (
        <section key={group.name} className="fd-section">
          <h3 className="fd-section__title">{group.name}</h3>
          <div className="fd-grid fd-grid--roles">
            {group.roles.map((role) => (
              <RoleCard key={role.figma} role={role} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/** Tabla de roles con avisos de contraste. */
export function ContrastTable() {
  const roles = roleGroups.flatMap((group) => group.roles);
  return (
    <table className="fd-table">
      <thead>
        <tr>
          <th>Rol</th>
          <th>Palette</th>
          <th>Contraste</th>
          <th>AA</th>
        </tr>
      </thead>
      <tbody>
        {roles.map((role) => (
          <tr key={role.figma}>
            <td>
              <code className="fd-code">{role.figma}</code>
            </td>
            <td>{role.palette}</td>
            <td>{role.contrast}</td>
            <td className={role.passesAA ? 'fd-ok' : 'fd-warn'}>
              {role.passesAA ? 'Cumple' : 'Revisar'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TextStyleRow({ style }: { style: TextStyleToken }) {
  const specimen: CSSProperties = {
    fontSize: `var(${style.sizeVariable})`,
    fontWeight: `var(--font-weight-${style.weight.toLowerCase()})`,
    lineHeight: `${style.lineHeight}px`,
  };
  return (
    <div className="fd-card fd-type">
      <div className="fd-type__data">
        <h4 className="fd-type__name">{style.name}</h4>
        <p className="fd-meta">
          Atkinson Hyperlegible Next {style.weight} · {style.size} px ·
          interlineado {style.lineHeight} px
        </p>
        <p className="fd-type__usage">
          {style.usage}
          {style.note ? ` ${style.note}` : ''}
        </p>
        <code className="fd-code">{`var(${style.sizeVariable})`}</code>
      </div>
      <p className="fd-type__sample" style={specimen}>
        {style.sample}
      </p>
    </div>
  );
}

/** Los 11 estilos de texto con una muestra real. */
export function TypeScale() {
  return (
    <div className="fd-stack">
      {textStyles.map((style) => (
        <TextStyleRow key={style.name} style={style} />
      ))}
    </div>
  );
}

/** Variables de tamaño de fuente. */
export function FontSizeTable() {
  return (
    <table className="fd-table">
      <thead>
        <tr>
          <th>Variable</th>
          <th>Tamaño</th>
          <th>Estilos que la usan</th>
        </tr>
      </thead>
      <tbody>
        {fontSizes.map((size) => (
          <tr key={size.variable}>
            <td>
              <code className="fd-code">{`var(${size.variable})`}</code>
            </td>
            <td>{size.px} px</td>
            <td>
              {textStyles
                .filter((style) => style.sizeVariable === size.variable)
                .map((style) => style.name)
                .join(', ')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Escala de espacio con base de 4 px. */
export function SpaceScale() {
  return (
    <div className="fd-card fd-stack">
      {spaces.map((space) => (
        <div key={space.figma} className="fd-space">
          <span className="fd-space__label">
            {space.figma} · {space.px} px
          </span>
          <code className="fd-code">{`var(${space.variable})`}</code>
          <span
            className="fd-space__bar"
            style={{ width: `var(${space.variable})` }}
          />
        </div>
      ))}
    </div>
  );
}

/** Radios de esquina. */
export function RadiusScale() {
  return (
    <div className="fd-stack">
      {radii.map((radius) => (
        <div key={radius.figma} className="fd-card fd-radius">
          <span
            className="fd-radius__sample"
            style={{ borderRadius: `var(${radius.variable})` }}
          />
          <div>
            <h4 className="fd-radius__name">
              {radius.figma} · {radius.value}
            </h4>
            <code className="fd-code">{`var(${radius.variable})`}</code>
            <p className="fd-meta">{radius.usage}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Foco, grosor de borde y objetivo mínimo. */
export function ShapeTokens() {
  return (
    <div className="fd-stack">
      {shapeTokens.map((token) => (
        <div key={token.figma} className="fd-card">
          <h4 className="fd-radius__name">
            {token.figma} · {token.value}
          </h4>
          <code className="fd-code">{`var(${token.variable})`}</code>
          <p className="fd-meta">{token.usage}</p>
        </div>
      ))}
    </div>
  );
}

/** Campo con el anillo de foco de 2 px. */
export function FocusDemo() {
  return (
    <div className="fd-card">
      <label className="fd-field__label" htmlFor="fd-focus-demo">
        Correo electrónico
      </label>
      <input
        id="fd-focus-demo"
        className="fd-field"
        defaultValue="email@email.com"
      />
    </div>
  );
}

/** Cuadrado del objetivo mínimo pulsable. */
export function TargetDemo() {
  return (
    <div className="fd-card">
      <span className="fd-target" role="img" aria-label="Objetivo mínimo" />
    </div>
  );
}

/** Sombra de la portada de un álbum. */
export function ElevationDemo() {
  return (
    <div className="fd-card">
      <span className="fd-elevation" role="img" aria-label="Elevación/Imagen" />
      <h4 className="fd-radius__name">Elevación/Imagen</h4>
      <code className="fd-code">var(--elevation-image)</code>
      <p className="fd-meta">
        Una sola sombra para la portada de un álbum. El resto de superficies se
        separan con color, no con sombra.
      </p>
    </div>
  );
}
