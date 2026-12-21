import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { RouterProvider, withExternalHrefs } from '../../router';
import { expect, fn } from 'storybook/test';
import { Link } from './Link';

// Como en la app, la navegación pasa por el enrutador (RouterProvider de React Aria).
// Aquí `navigate` es un espía: activar el enlace no saca la story de su página.
const navigate = fn();

const meta = preview.meta({
  component: Link,
  args: { label: 'Ver detalles', href: '/album/dirt', onPress: fn() },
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

// Contrato · «role="link" en un <a href> nativo, nombre = texto visible»
export const Default = meta.story({
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Ver detalles' });
    await expect(link.tagName).toBe('A');
    await expect(link).toHaveAttribute('href', '/album/dirt');
    // Contrato · «Siempre subrayado» (WCAG 1.4.1)
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');
  },
});

export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link');
    await userEvent.hover(link);
    await expect(link).toHaveAttribute('data-hovered');
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');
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

// Contrato · «El foco con ratón no dibuja el anillo» (solo foco de teclado)
export const PointerFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link');
    await userEvent.click(link);
    await expect(link).not.toHaveAttribute('data-focus-visible');
  },
});

// Contrato · «Intro activa el enlace» (APG Link, Keyboard Interaction)
export const KeyboardEnter = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledOnce();
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/album/dirt');
  },
});

// Contrato · «Espacio no activa el enlace» (un enlace no es un botón)
export const KeyboardSpace = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onPress).not.toHaveBeenCalled();
    await expect(navigate).not.toHaveBeenCalled();
  },
});

// Contrato · «Tab sale del enlace» (2.1.2) y orden del foco (2.4.3)
export const KeyboardTabOut = meta.story({
  render: (args) => (
    <p>
      <Link {...args} /> · <Link label="Ver colección" href="/coleccion/grunge" />
    </p>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Ver detalles' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Ver colección' })).toHaveFocus();
  },
});

// Contrato · «aria-label con el objeto cuando el texto se repite» (2.5.3: empieza por el texto visible)
export const WithAriaLabel = meta.story({
  args: { 'aria-label': 'Ver detalles de Dirt' },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Ver detalles de Dirt' });
    await expect(link).toHaveTextContent('Ver detalles');
  },
});

// Contrato · «Dentro de un párrafo se distingue sin depender del color» (1.4.1)
export const InParagraph = meta.story({
  args: { label: 'Regístrate aquí', href: '/registro' },
  render: (args) => (
    <p>
      Guarda tus álbumes favoritos y sigue a otros coleccionistas. ¿Aún no tienes cuenta?{' '}
      <Link {...args} />
    </p>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Regístrate aquí' });
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');
  },
});

// Como el `useHref` de React Router: resuelve cualquier href contra la ruta actual.
const useRouterHref = (href: string) => (href.startsWith('/') ? `/app${href}` : `/app/ruta/actual/${href}`);
const useAppHref = withExternalHrefs(useRouterHref);

// Enrutador · «Con withExternalHrefs, las URLs con esquema no pasan por el useHref del enrutador»
export const ExternalHref = meta.story({
  render: (args) => (
    <RouterProvider navigate={navigate} useHref={useAppHref}>
      <p>
        <Link {...args} label="Ver en Discogs" href="https://www.discogs.com/master/12345" /> ·{' '}
        <Link {...args} label="Escríbenos" href="mailto:hola@example.com" /> ·{' '}
        <Link {...args} label="Ver detalles" href="/album/dirt" />
      </p>
    </RouterProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Ver en Discogs' })).toHaveAttribute(
      'href',
      'https://www.discogs.com/master/12345',
    );
    await expect(canvas.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute('href', 'mailto:hola@example.com');
    // Las rutas de la app sí pasan por el enrutador.
    await expect(canvas.getByRole('link', { name: 'Ver detalles' })).toHaveAttribute('href', '/app/album/dirt');
  },
});

// Lector de pantalla · «Tab anuncia "link" y el nombre de cada enlace, en orden»
export const ScreenReaderTab = meta.story({
  render: KeyboardTabOut.input.render,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver detalles');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver colección');
  },
});

// Lector de pantalla · «aria-label sustituye al texto visible en el nombre que se anuncia»
export const ScreenReaderAriaLabel = meta.story({
  args: WithAriaLabel.input.args,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver detalles de Dirt');
  },
});
