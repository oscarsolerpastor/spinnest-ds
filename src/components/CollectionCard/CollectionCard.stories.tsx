import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { RouterProvider } from '../../router';
import { expect, fn } from 'storybook/test';
import { CollectionCard } from './CollectionCard';
import cover1 from './cover-placeholder-1.svg';
import cover2 from './cover-placeholder-2.svg';
import cover3 from './cover-placeholder-3.svg';
import './CollectionCard.stories.css';

// Como en la app, la navegación pasa por el enrutador (RouterProvider de React Aria).
// `navigate` es un espía: activar un enlace no saca la story de su página.
const navigate = fn();

// Datos de ejemplo, los de la ficha de Figma: tres portadas y un hueco vacío.
// Las portadas son marcadores de posición (los degradados de Figma), no portadas reales.
const covers = [
  { src: cover1, alt: 'Dirt' },
  { src: cover2, alt: 'Nevermind' },
  { src: cover3, alt: 'Ten' },
];

const meta = preview.meta({
  component: CollectionCard,
  args: {
    name: 'Grunge 90’s',
    description: 'Colección de discos de la época',
    covers,
    href: '/collection/grunge-90s',
    editHref: '/collection/grunge-90s/edit',
  },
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

// Contrato · «article con nombre = nombre de la colección; encabezado; portadas con alt = álbum; huecos ocultos»
// Figma: showEdit=false
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const article = canvas.getByRole('article', { name: 'Grunge 90’s' });
    await expect(article.tagName).toBe('ARTICLE');
    await expect(canvas.getByRole('heading', { level: 3, name: 'Grunge 90’s' })).toBeVisible();
    const images = canvas.getAllByRole('img').map((img) => img.getAttribute('alt'));
    await expect(images).toEqual(['Dirt', 'Nevermind', 'Ten']);
    const empty = canvasElement.querySelectorAll('.collection-card__empty');
    await expect(empty).toHaveLength(1);
    await expect(empty[0]).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByText('Colección de discos de la época')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Ver colección Grunge 90’s' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: /Editar/ })).toBeNull();
  },
});

// Figma: showEdit=true · «Editar Colección» es un enlace con aspecto de Button secondary.
export const WithEdit = meta.story({
  args: { showEdit: true },
  play: async ({ canvas }) => {
    const edit = canvas.getByRole('link', { name: 'Editar Colección: Grunge 90’s' });
    await expect(edit).toHaveAttribute('href', '/collection/grunge-90s/edit');
    await expect(edit).toHaveClass('button');
    await expect(edit).toHaveAttribute('data-variant', 'secondary');
    await expect(canvas.queryByRole('button')).toBeNull();
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: (args) => (
    <div className="collection-card-stories__row">
      <CollectionCard {...args} showEdit={false} />
      <CollectionCard {...args} showEdit />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(2);
  },
});

// Figma: state=hover · la tarjeta se rellena con background/surface y los huecos pasan a background/page.
export const Hover = meta.story({
  args: { showEdit: true },
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const resolve = (token: string) => {
      const probe = document.createElement('div');
      probe.style.background = `var(${token})`;
      canvasElement.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    };
    const surfaceColor = resolve('--color-background-surface');
    const pageColor = resolve('--color-background-page');

    const surface = canvasElement.querySelector('.collection-card__surface') as HTMLElement;
    const empty = canvasElement.querySelector('.collection-card__empty') as HTMLElement;
    await expect(getComputedStyle(surface).backgroundColor).not.toBe(surfaceColor);
    await expect(getComputedStyle(empty).backgroundColor).toBe(surfaceColor);
    await userEvent.hover(canvas.getByRole('heading'));
    await expect(surface).toHaveAttribute('data-hovered');
    await expect(getComputedStyle(surface).backgroundColor).toBe(surfaceColor);
    await expect(getComputedStyle(empty).backgroundColor).toBe(pageColor);
  },
});

// Contrato · «Se muestran como mucho cuatro portadas: las cuatro primeras (las más recientes)»
export const MoreThanFourCovers = meta.story({
  args: {
    covers: [
      { src: cover1, alt: 'Dirt' },
      { src: cover2, alt: 'Nevermind' },
      { src: cover3, alt: 'Ten' },
      { src: cover1, alt: 'Superunknown' },
      { src: cover2, alt: 'Core' },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const images = canvas.getAllByRole('img').map((img) => img.getAttribute('alt'));
    await expect(images).toEqual(['Dirt', 'Nevermind', 'Ten', 'Superunknown']);
    await expect(canvasElement.querySelectorAll('.collection-card__empty')).toHaveLength(0);
  },
});

// Contrato · «Con menos de cuatro portadas, los huecos se rellenan y no se anuncian»
export const OneCover = meta.story({
  args: { covers: [{ src: cover1, alt: 'Dirt' }] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('img')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.collection-card__empty[aria-hidden="true"]')).toHaveLength(3);
  },
});

// Colección vacía: cuatro huecos.
export const NoCovers = meta.story({
  args: { covers: [] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvasElement.querySelectorAll('.collection-card__empty')).toHaveLength(4);
  },
});

// Figma · Anatomía: «Descripción opcional: si no hay descripción, se omite».
export const NoDescription = meta.story({
  args: { description: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.collection-card__description')).toBeNull();
  },
});

// Contrato · «El nombre va en una línea con puntos suspensivos, pero el nombre accesible es completo»
export const LongName = meta.story({
  args: {
    name: 'Grunge, post-grunge y rock alternativo de Seattle de los noventa',
    description: 'Todo lo que salió de Sub Pop entre 1988 y 1996, y algo más',
  },
  render: (args) => (
    <div className="collection-card-stories__row">
      <CollectionCard {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const heading = canvas.getByRole('heading', { name: args.name });
    await expect(getComputedStyle(heading).textOverflow).toBe('ellipsis');
    await expect(heading.scrollWidth).toBeGreaterThan(heading.clientWidth);
    await expect(canvas.getByRole('article', { name: args.name })).toBeVisible();
  },
});

// Contrato · «headingLevel elige el nivel del encabezado según la página»
export const HeadingLevel = meta.story({
  args: { headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Grunge 90’s' })).toBeVisible();
  },
});

// Contrato · «Cada acción lleva la colección en su nombre y empieza por el texto visible» (2.5.3)
export const AccessibleNames = meta.story({
  args: { showEdit: true },
  play: async ({ canvas }) => {
    const pairs: Array<[HTMLElement, string]> = [
      [canvas.getByRole('link', { name: 'Ver colección Grunge 90’s' }), 'Ver colección'],
      [canvas.getByRole('link', { name: 'Editar Colección: Grunge 90’s' }), 'Editar Colección'],
    ];
    for (const [element, visible] of pairs) {
      await expect(element).toHaveTextContent(visible);
      await expect(element.getAttribute('aria-label')?.startsWith(visible)).toBe(true);
    }
  },
});

// Contrato · «Tab recorre "Ver colección" y "Editar Colección", en ese orden, con anillo visible» (2.4.3, 2.4.7)
export const TabOrder = meta.story({
  args: { showEdit: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole('link', { name: 'Ver colección Grunge 90’s' });
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute('data-focus-visible');
    await userEvent.tab();
    const edit = canvas.getByRole('link', { name: 'Editar Colección: Grunge 90’s' });
    await expect(edit).toHaveFocus();
    await expect(edit).toHaveAttribute('data-focus-visible');
    await expect(getComputedStyle(edit).outlineStyle).toBe('solid');
  },
});

// Contrato · «Intro en "Ver colección" lleva a la colección» (APG Link)
export const KeyboardEnterLink = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Ver colección/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/collection/grunge-90s');
  },
});

// Contrato · «Intro en "Editar Colección" lleva a la edición» (APG Link)
export const KeyboardEnterEdit = meta.story({
  args: { showEdit: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Editar Colección/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/collection/grunge-90s/edit');
  },
});

// Contrato · «Tras el último control, Tab sale de la tarjeta» (2.1.2)
export const TabLeaves = meta.story({
  args: { showEdit: true },
  render: (args) => (
    <div className="collection-card-stories__row">
      <CollectionCard {...args} />
      <CollectionCard {...args} name="Seattle" showEdit={false} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Editar Colección: Grunge 90’s' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Ver colección Seattle' })).toHaveFocus();
  },
});

// Contrato · «Sin scroll horizontal a 320 px» (1.4.10)
export const Narrow = meta.story({
  args: { showEdit: true },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas }) => {
    const article = canvas.getByRole('article');
    await expect(article.scrollWidth).toBeLessThanOrEqual(article.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

// Lector de pantalla · «Artículo con nombre; las portadas son imágenes con alt; los controles nombran la colección»
export const ScreenReaderTab = meta.story({
  args: { showEdit: true },
  play: async ({ canvasElement, userEvent }) => {
    const reading = await screenReader.readAll(canvasElement);
    await expect(reading.slice(0, 5)).toEqual([
      'article, Grunge 90’s',
      'image, Dirt',
      'image, Nevermind',
      'image, Ten',
      'heading, Grunge 90’s, level 3',
    ]);
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver colección Grunge 90’s');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Editar Colección: Grunge 90’s');
  },
});
