import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { RouterProvider } from '../../router';
import { expect, fn } from 'storybook/test';
import { NavItem } from './NavItem';
import './NavItem.stories.css';

// Como en la app, la navegación pasa por el enrutador (RouterProvider de React Aria).
const navigate = fn();

const meta = preview.meta({
  component: NavItem,
  args: { label: 'Albums', href: '/albums', value: 12, onPress: fn() },
  decorators: [
    (Story) => (
      <RouterProvider navigate={navigate}>
        <Story />
      </RouterProvider>
    ),
  ],
  beforeEach: () => {
    navigate.mockClear();
  },
});

// Figma: state=default, showCounter=false
export const Default = meta.story({
  args: { showCounter: false },
  play: async ({ canvas }) => {
    // Contrato · «Enlace nativo <a href>; nombre = texto visible»
    const link = canvas.getByRole('link', { name: 'Albums' });
    await expect(link.tagName).toBe('A');
    await expect(link).not.toHaveAttribute('aria-current');
  },
});

// Figma: state=default, showCounter=true
export const WithCounter = meta.story({
  play: async ({ canvas }) => {
    // Contrato · «El contador forma parte del nombre del enlace»
    await expect(canvas.getByRole('link', { name: 'Albums 12' })).toBeVisible();
  },
});

// Figma: state=active
export const Current = meta.story({
  args: { isCurrent: true },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Albums 12' });
    // Contrato · «aria-current="page" en la página actual»
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByText('12')).toHaveAttribute('data-state', 'active');
  },
});

// La matriz de Figma en estado default y active, con y sin contador.
export const AllVariants = meta.story({
  render: (args) => (
    <div className="nav-item-stories__row">
      <NavItem {...args} showCounter={false} />
      <NavItem {...args} />
      <NavItem {...args} label="Explorar" href="/explorar" showCounter={false} isCurrent />
      <NavItem {...args} label="Colecciones" href="/colecciones" value={3} />
    </div>
  ),
});

// Figma: state=hover
export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link');
    await userEvent.hover(link);
    await expect(link).toHaveAttribute('data-hovered');
  },
});

// Contrato · «Tab lleva el foco al enlace» y foco visible (2.4.7)
export const Focus = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole('link');
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute('data-focus-visible');
    await expect(getComputedStyle(link).outlineStyle).toBe('solid');
  },
});

// Contrato · «Intro abre la página» (APG Link, Keyboard Interaction)
export const KeyboardEnter = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledOnce();
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/albums');
  },
});

// Contrato · «Si el contador es de mensajes sin leer, dilo» (ficha · Nombre accesible; 2.5.3)
export const UnreadMessages = meta.story({
  args: { label: 'Mensajes', href: '/mensajes', value: 2, counterDescription: 'sin leer' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Mensajes 2 sin leer' })).toBeVisible();
    // Lo que se ve sigue siendo «Mensajes 2»: el texto «sin leer» no ocupa espacio en pantalla.
    await expect(canvas.getByText('sin leer').getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
});

// Lector de pantalla · «El contador forma parte del nombre; la página actual se anuncia como "current page"»
export const ScreenReaderTab = meta.story({
  render: AllVariants.input.render,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Albums');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Albums 12');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Explorar, current page');
  },
});

// Lector de pantalla · «La descripción del contador se lee tras el número ("2 sin leer")»
export const ScreenReaderUnread = meta.story({
  args: UnreadMessages.input.args,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Mensajes 2 sin leer');
  },
});
