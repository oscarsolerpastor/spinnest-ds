import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { useState } from 'react';
import { RouterProvider } from '../../router';
import { expect, fn } from 'storybook/test';
import { AlbumCard, type AlbumCardProps } from './AlbumCard';
import coverPlaceholder from './cover-placeholder.svg';
import './AlbumCard.stories.css';

// Como en la app, la navegación pasa por el enrutador (RouterProvider de React Aria).
// `navigate` es un espía: activar «Ver detalles» no saca la story de su página.
const navigate = fn();

const meta = preview.meta({
  component: AlbumCard,
  // Datos de ejemplo, los de la ficha de Figma: en la app cada uno llega por su prop.
  // La portada es un marcador de posición, no la portada real del disco.
  args: {
    title: 'Dirt',
    artist: 'Alice In Chains',
    year: '2009',
    genre: 'Rock',
    label: 'Columbia, Music On Vinyl',
    coverSrc: coverPlaceholder,
    href: '/album/dirt',
    onCollectionPress: fn(),
    onWishlistPress: fn(),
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

// Contrato · «article con nombre = título; encabezado; portada con alt = título; metadatos en dl»
export const Default = meta.story({
  play: async ({ canvas }) => {
    const article = canvas.getByRole('article', { name: 'Dirt' });
    await expect(article.tagName).toBe('ARTICLE');
    await expect(canvas.getByRole('heading', { level: 3, name: 'Dirt' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Dirt' })).toBeVisible();
    const terms = canvas.getAllByRole('term').map((dt) => dt.textContent);
    await expect(terms).toEqual(['Artista:', 'Año:', 'Género:', 'Discográfica:']);
    await expect(canvas.getByText('Alice In Chains').tagName).toBe('DD');
    // isAdded=false: botón primary «Añadir a mis álbumes», sin aria-pressed (el texto cambia al conmutar).
    const collection = canvas.getByRole('button', { name: 'Añadir a mis álbumes: Dirt' });
    await expect(collection).toHaveAttribute('data-variant', 'primary');
    await expect(collection).not.toHaveAttribute('aria-pressed');
    await expect(canvas.getByRole('button', { name: 'Añadir a mi wishlist: Dirt' })).toBeVisible();
  },
});

// Figma: isAdded=true
export const Added = meta.story({
  args: { isAdded: true },
  play: async ({ canvas }) => {
    const collection = canvas.getByRole('button', { name: 'Eliminar de mis álbumes: Dirt' });
    await expect(collection).toHaveAttribute('data-variant', 'secondary');
    await expect(collection).not.toHaveAttribute('aria-pressed');
  },
});

// Figma · Haz: «Si el álbum ya está en tu colección, oculta el botón de wishlist».
export const WithoutWishlist = meta.story({
  args: { isAdded: true, showWishlist: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /wishlist/ })).toBeNull();
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: (args) => (
    <div className="album-card-stories__row">
      <AlbumCard {...args} isAdded={false} />
      <AlbumCard {...args} isAdded />
      <AlbumCard {...args} isAdded showWishlist={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(3);
  },
});

// Figma: state=hover · la tarjeta se rellena con background/surface.
export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Color esperado: el que resuelve el rol --color-background-surface.
    const probe = document.createElement('div');
    probe.style.background = 'var(--color-background-surface)';
    canvasElement.append(probe);
    const surfaceColor = getComputedStyle(probe).backgroundColor;
    probe.remove();

    const surface = canvasElement.querySelector('.album-card__surface') as HTMLElement;
    await expect(getComputedStyle(surface).backgroundColor).not.toBe(surfaceColor);
    await userEvent.hover(canvas.getByRole('heading'));
    await expect(surface).toHaveAttribute('data-hovered');
    await expect(getComputedStyle(surface).backgroundColor).toBe(surfaceColor);
  },
});

// Contrato · «El título va en una línea con puntos suspensivos, pero el nombre accesible es completo»
export const LongTitle = meta.story({
  args: { title: 'The Rise and Fall of Ziggy Stardust and the Spiders from Mars', artist: 'David Bowie' },
  render: (args) => (
    <div className="album-card-stories__row">
      <AlbumCard {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const heading = canvas.getByRole('heading', { name: args.title });
    await expect(getComputedStyle(heading).textOverflow).toBe('ellipsis');
    await expect(heading.scrollWidth).toBeGreaterThan(heading.clientWidth);
    await expect(canvas.getByRole('article', { name: args.title })).toBeVisible();
  },
});

// Contrato · «headingLevel elige el nivel del encabezado según la página»
export const HeadingLevel = meta.story({
  args: { headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Dirt' })).toBeVisible();
  },
});

// Contrato · «Cada acción lleva el álbum en su nombre y empieza por el texto visible» (2.5.3)
export const AccessibleNames = meta.story({
  play: async ({ canvas }) => {
    const pairs: Array<[HTMLElement, string]> = [
      [canvas.getByRole('link', { name: 'Ver detalles de Dirt' }), 'Ver detalles'],
      [canvas.getByRole('button', { name: 'Añadir a mis álbumes: Dirt' }), 'Añadir a mis álbumes'],
      [canvas.getByRole('button', { name: 'Añadir a mi wishlist: Dirt' }), 'Añadir a mi wishlist'],
    ];
    for (const [element, visible] of pairs) {
      await expect(element).toHaveTextContent(visible);
      await expect(element.getAttribute('aria-label')?.startsWith(visible)).toBe(true);
    }
    // El icono del corazón es decorativo.
    const svg = canvas.getByRole('button', { name: /wishlist/ }).querySelector('svg');
    await expect(svg?.closest('[aria-hidden="true"]')).not.toBeNull();
  },
});

// Contrato · «Tab recorre el enlace, el botón de colección y el de wishlist, en ese orden» (2.4.3, 2.4.7)
export const TabOrder = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole('link', { name: 'Ver detalles de Dirt' });
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute('data-focus-visible');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes: Dirt' })).toHaveFocus();
    await userEvent.tab();
    const wishlist = canvas.getByRole('button', { name: 'Añadir a mi wishlist: Dirt' });
    await expect(wishlist).toHaveFocus();
    await expect(wishlist).toHaveAttribute('data-focus-visible');
    await expect(getComputedStyle(wishlist).outlineStyle).toBe('solid');
  },
});

// Contrato · «Intro en "Ver detalles" lleva al detalle del álbum» (APG Link)
export const KeyboardEnterLink = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledOnce();
    await expect(navigate.mock.calls[0][0]).toBe('/album/dirt');
  },
});

// Contrato · «Intro y Espacio activan el botón de colección» (APG Button)
export const KeyboardCollection = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes: Dirt' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onCollectionPress).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onCollectionPress).toHaveBeenCalledTimes(2);
    await expect(args.onWishlistPress).not.toHaveBeenCalled();
  },
});

// Contrato · «Intro y Espacio activan el botón de wishlist» (APG Button)
export const KeyboardWishlist = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Añadir a mi wishlist: Dirt' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onWishlistPress).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onWishlistPress).toHaveBeenCalledTimes(2);
    await expect(args.onCollectionPress).not.toHaveBeenCalled();
  },
});

function StatefulAlbumCard(args: AlbumCardProps) {
  const [isAdded, setIsAdded] = useState(args.isAdded ?? false);
  return (
    <AlbumCard
      {...args}
      isAdded={isAdded}
      onCollectionPress={() => {
        args.onCollectionPress?.();
        setIsAdded((value) => !value);
      }}
    />
  );
}

// Contrato · «Al añadir o eliminar, el foco se queda en el botón de colección» (APG Button: la acción no cambia de contexto)
export const FocusStaysAfterToggle = meta.story({
  render: (args) => <StatefulAlbumCard {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const removeButton = canvas.getByRole('button', { name: 'Eliminar de mis álbumes: Dirt' });
    await expect(removeButton).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Añadir a mis álbumes: Dirt' })).toHaveFocus();
  },
});

// Contrato · «Tras el último control, Tab sale de la tarjeta» (2.1.2)
export const TabLeaves = meta.story({
  render: (args) => (
    <div className="album-card-stories__row">
      <AlbumCard {...args} />
      <AlbumCard {...args} title="Facelift" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Añadir a mi wishlist: Dirt' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Ver detalles de Facelift' })).toHaveFocus();
  },
});

// Figma: la tarjeta mide size/card. En un contenedor ancho no pasa de ahí y la portada sigue cuadrada.
export const WideContainer = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const probe = document.createElement('div');
    probe.style.width = 'var(--size-card)';
    canvasElement.append(probe);
    const sizeCard = probe.getBoundingClientRect().width;
    probe.remove();

    await expect(canvasElement.getBoundingClientRect().width).toBeGreaterThan(sizeCard);
    await expect(canvas.getByRole('article').getBoundingClientRect().width).toBe(sizeCard);
    const cover = canvas.getByRole('img').getBoundingClientRect();
    await expect(cover.width).toBe(cover.height);
    await expect(cover.width).toBeLessThan(sizeCard);
  },
});

// Contrato · «Sin scroll horizontal a 320 px» (1.4.10)
export const Narrow = meta.story({
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas }) => {
    const article = canvas.getByRole('article');
    await expect(article.scrollWidth).toBeLessThanOrEqual(article.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

// Lector de pantalla · «Cada control nombra el álbum; al añadir, el botón anuncia la acción contraria»
export const ScreenReaderToggle = meta.story({
  render: (args) => <StatefulAlbumCard {...args} />,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('link, Ver detalles de Dirt');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mis álbumes: Dirt');
    await userEvent.keyboard('{Enter}');
    await expect(await screenReader.reportFocus()).toBe('button, Eliminar de mis álbumes: Dirt');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mi wishlist: Dirt');
  },
});
