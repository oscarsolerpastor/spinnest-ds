import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { expect, fn } from 'storybook/test';
import { Icon } from '../Icon';
import { Button } from './Button';
import './Button.stories.css';

const meta = preview.meta({
  component: Button,
  args: { label: 'Añadir a mis álbumes', onPress: fn() },
  argTypes: {
    icon: { control: false },
  },
});

export const Primary = meta.story({
  args: { variant: 'primary' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes' })).toBeVisible();
  },
});

export const Secondary = meta.story({
  args: { variant: 'secondary', label: 'Eliminar de mis álbumes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Eliminar de mis álbumes' })).toBeVisible();
  },
});

export const Danger = meta.story({
  args: { variant: 'danger', label: 'Eliminar colección' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Eliminar colección' })).toBeVisible();
  },
});

export const Ghost = meta.story({
  args: { variant: 'ghost', label: 'Añadir a mi wishlist', showIcon: true, icon: <Icon.Heart /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Añadir a mi wishlist' })).toBeVisible();
  },
});

// Contrato · «El icono es decorativo: el nombre accesible es solo el texto»
export const WithIcon = meta.story({
  args: { showIcon: true, icon: <Icon.HeartFilled /> },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes' })).toBeVisible();
    const svg = canvasElement.querySelector('svg');
    await expect(svg).not.toBeNull();
    await expect(svg?.closest('[aria-hidden="true"]')).not.toBeNull();
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: (args) => (
    <div className="button-stories__row">
      <Button {...args} variant="primary" label="Añadir a mis álbumes" />
      <Button {...args} variant="secondary" label="Eliminar de mis álbumes" />
      <Button {...args} variant="danger" label="Eliminar colección" />
      <Button {...args} variant="ghost" label="Añadir a mi wishlist" showIcon icon={<Icon.Heart />} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(4);
  },
});

export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    await userEvent.hover(button);
    await expect(button).toHaveAttribute('data-hovered');
  },
});

// Contrato · «Tab lleva el foco al botón» y el anillo se ve (2.4.7)
export const Focus = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('data-focus-visible');
  },
});

// Contrato · «Desactivado: no se puede activar»
export const Disabled = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
});

// Contrato · «Intro activa el botón» (APG Button, Keyboard Interaction)
export const KeyboardEnter = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
});

// Contrato · «Espacio activa el botón» (APG Button, Keyboard Interaction)
export const KeyboardSpace = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
});

// Contrato · «Tab sale del botón: no atrapa el foco» (2.1.2)
export const TabLeaves = meta.story({
  render: (args) => (
    <div className="button-stories__row">
      <Button {...args} label="Añadir a mis álbumes" />
      <Button {...args} variant="secondary" label="Cancelar" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  },
});

// Contrato · «Desactivado: no recibe el foco con Tab»
export const DisabledSkipsTab = meta.story({
  render: (args) => (
    <div className="button-stories__row">
      <Button {...args} label="Añadir a mis álbumes" isDisabled />
      <Button {...args} variant="secondary" label="Cancelar" />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
});

// Lector de pantalla · «Tab anuncia rol y nombre; el botón desactivado se lee como "disabled" aunque no reciba el foco»
export const ScreenReaderTab = meta.story({
  render: DisabledSkipsTab.input.render,
  play: async ({ canvasElement, userEvent }) => {
    const reading = await screenReader.readAll(canvasElement);
    await expect(reading).toEqual(['button, Añadir a mis álbumes, disabled', 'button, Cancelar']);
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Cancelar');
  },
});
