import preview from '../../.storybook/preview';
import { expect } from 'storybook/test';
import {
  ContrastTable,
  ElevationDemo,
  FocusDemo,
  FontSizeTable,
  PaletteGrid,
  RadiusScale,
  RoleGroups,
  ShapeTokens,
  SpaceScale,
  TargetDemo,
  TypeScale,
} from './Foundations';

const meta = preview.meta({
  component: PaletteGrid,
  parameters: { layout: 'padded' },
});

export const Palette = meta.story({
  name: 'Palette',
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('figure')).toHaveLength(13);
  },
});

export const Roles = meta.story({
  name: 'Roles de color',
  render: () => <RoleGroups />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('color/text/primary')).toBeVisible();
    await expect(canvas.getAllByText(/NO cumple AA/)).toHaveLength(3);
  },
});

export const Contrast = meta.story({
  name: 'Tabla de contraste',
  render: () => <ContrastTable />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Revisar')).toHaveLength(3);
  },
});

export const Typography = meta.story({
  name: 'Estilos de texto',
  render: () => <TypeScale />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 4 })).toHaveLength(11);
  },
});

export const FontSizes = meta.story({
  name: 'Tamaños de fuente',
  render: () => <FontSizeTable />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(8);
  },
});

export const Space = meta.story({
  name: 'Espacio',
  render: () => <SpaceScale />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('space/4 · 16 px')).toBeVisible();
  },
});

export const Radius = meta.story({
  name: 'Radios',
  render: () => <RadiusScale />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('radius/card · 16 px')).toBeVisible();
  },
});

export const Shape = meta.story({
  name: 'Foco, borde y objetivo mínimo',
  render: () => <ShapeTokens />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/target\/min/)).toBeVisible();
  },
});

export const Focus = meta.story({
  name: 'Anillo de foco',
  render: () => <FocusDemo />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByLabelText('Correo electrónico');
    await userEvent.click(field);
    await expect(field).toHaveFocus();
  },
});

export const MinimumTarget = meta.story({
  name: 'Objetivo mínimo',
  render: () => <TargetDemo />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Objetivo mínimo' })).toBeVisible();
  },
});

export const Elevation = meta.story({
  name: 'Elevación',
  render: () => <ElevationDemo />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Elevación/Imagen' })).toBeVisible();
  },
});
