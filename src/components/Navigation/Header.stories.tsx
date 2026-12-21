import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { RouterProvider } from '../../router';
import { expect, fn } from 'storybook/test';
import { Header } from './Header';
import type { NavItemProps } from './NavItem';

const navigate = fn();

// Los elementos de la ficha de Figma (Header · desktop).
const items: NavItemProps[] = [
  { label: 'Explorar', href: '/explorar', showCounter: false, isCurrent: true },
  { label: 'Feed', href: '/feed', showCounter: false },
  { label: 'Albums', href: '/albums', value: 12 },
  { label: 'Colecciones', href: '/colecciones', value: 3 },
  { label: 'Seguidores', href: '/seguidores', value: 8 },
  { label: 'Siguiendo', href: '/siguiendo', value: 5 },
  { label: 'Mensajes', href: '/mensajes', value: 2, counterDescription: 'sin leer' },
  { label: 'Wishlist', href: '/wishlist', value: 4 },
  { label: 'Perfil', href: '/perfil', showCounter: false },
];

/*
 * La vista (device) la decide el ancho de la ventana con matchMedia y breakpoint/desktop.
 * Para que cada story muestre siempre la misma vista, se fija la respuesta de matchMedia
 * a esa consulta (el resto de consultas siguen yendo al navegador) y se restaura al salir.
 */
function withDevice(device: 'desktop' | 'mobile') {
  return () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => {
      if (!query.startsWith('(min-width:')) return original.call(window, query);
      return {
        matches: device === 'desktop',
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      } satisfies MediaQueryList;
    };
    return () => {
      window.matchMedia = original;
    };
  };
}

const meta = preview.meta({
  component: Header,
  args: { items },
  parameters: { layout: 'fullscreen' },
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

const mobile = {
  beforeEach: withDevice('mobile'),
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};

// Figma: device=desktop
export const Desktop = meta.story({
  beforeEach: withDevice('desktop'),
  play: async ({ canvas }) => {
    // Contrato · «<header> (banner) y <nav aria-label="Principal">»
    await expect(canvas.getByRole('banner')).toBeVisible();
    const nav = canvas.getByRole('navigation', { name: 'Principal' });
    await expect(nav).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Menú' })).toBeNull();
    await expect(canvas.getAllByRole('link')).toHaveLength(items.length);
    // Contrato · «Un solo enlace con aria-current="page"» (Figma · No hagas)
    const current = canvas.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
    await expect(current).toHaveLength(1);
    await expect(current[0]).toHaveAccessibleName('Explorar');
  },
});

// Figma: device=mobile
export const Mobile = meta.story({
  ...mobile,
  play: async ({ canvas }) => {
    // Contrato · «Botón con nombre "Menú" y aria-expanded="false"; la navegación oculta»
    const button = canvas.getByRole('button', { name: 'Menú' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('navigation')).toBeNull();
    // Contrato · «aria-controls apunta a la navegación»
    const controlled = document.getElementById(button.getAttribute('aria-controls') ?? '');
    await expect(controlled?.tagName).toBe('NAV');
    // Contrato · «Área táctil del botón de target/min» (2.5.8)
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
});

// Figma: device=mobile-open
export const MobileOpen = meta.story({
  ...mobile,
  args: { defaultMenuOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Menú' })).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(items.length);
  },
});

// Contrato · «Intro y Espacio en el botón abren y cierran el menú» (APG Disclosure)
export const KeyboardToggleMenu = meta.story({
  ...mobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: 'Menú' });
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await userEvent.keyboard(' ');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('navigation')).toBeNull();
  },
});

// Contrato · «Escape cierra el menú y devuelve el foco al botón» (APG Disclosure Navigation)
export const KeyboardEscape = meta.story({
  ...mobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: 'Menú' });
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Explorar' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
    await expect(canvas.queryByRole('navigation')).toBeNull();
  },
});

// Contrato · «Tab recorre los enlaces en orden» (2.4.3) e «Intro abre la página»
export const KeyboardTabOrder = meta.story({
  beforeEach: withDevice('desktop'),
  play: async ({ canvas, userEvent }) => {
    const links = canvas.getAllByRole('link');
    for (const [index, item] of items.slice(0, 3).entries()) {
      await userEvent.tab();
      await expect(links[index]).toHaveFocus();
      await expect(links[index]).toHaveTextContent(item.label);
    }
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/albums');
  },
});

// En móvil, al elegir una página el menú se cierra.
export const CloseOnNavigate = meta.story({
  ...mobile,
  args: { defaultMenuOpen: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Feed' }));
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('button', { name: 'Menú' })).toHaveAttribute('aria-expanded', 'false');
  },
});

// Lector de pantalla · «El botón Menú anuncia "not expanded"/"expanded"; Escape devuelve el foco y se vuelve a anunciar»
export const ScreenReaderMenu = meta.story({
  ...mobile,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Menú, 1 control, not expanded');
    await userEvent.keyboard('{Enter}');
    await expect(await screenReader.reportFocus()).toBe('button, Menú, 1 control, expanded');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Explorar, current page');
    await userEvent.keyboard('{Escape}');
    await expect(await sr.lastSpokenPhrase()).toBe('button, Menú, 1 control, not expanded');
  },
});

// Lector de pantalla · «Hito banner, navegación "Principal" y página actual»
export const ScreenReaderLandmarks = meta.story({
  beforeEach: Desktop.input.beforeEach,
  play: async ({ canvasElement }) => {
    const reading = await screenReader.readAll(canvasElement);
    await expect(reading[0]).toBe('banner');
    await expect(reading).toContain('navigation, Principal');
    await expect(reading).toContain('link, Explorar, current page');
  },
});
