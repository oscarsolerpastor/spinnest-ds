import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { expect, fn } from 'storybook/test';
import { UserCard, type UserCardProps } from './UserCard';
import avatarPlaceholder from './avatar-placeholder.svg';
import './UserCard.stories.css';

// Datos de ejemplo, los de la ficha de Figma. Son marcadores de posición: el avatar es el degradado de Figma,
// no una foto real, y el nombre y el recuento llegan en la app por props.
const meta = preview.meta({
  component: UserCard,
  args: {
    username: 'turntablehero',
    summary: '3 álbumes y 2 colecciones',
    avatarSrc: avatarPlaceholder,
    onFollowPress: fn(),
    onMessagePress: fn(),
  },
});

// La tarjeta es controlada: quien la usa cambia `isFollowing`. Este envoltorio hace de app.
function FollowableUserCard(props: UserCardProps) {
  const [isFollowing, setIsFollowing] = useState(props.isFollowing ?? false);
  return (
    <UserCard
      {...props}
      isFollowing={isFollowing}
      onFollowPress={() => {
        props.onFollowPress?.();
        setIsFollowing((value) => !value);
      }}
    />
  );
}

// Contrato · «article con nombre = nombre de usuario; encabezado; avatar decorativo»
// Figma: isFollowing=false · botón primary «Seguir»
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const article = canvas.getByRole('article', { name: 'turntablehero' });
    await expect(article.tagName).toBe('ARTICLE');
    await expect(canvas.getByRole('heading', { level: 3, name: 'turntablehero' })).toBeVisible();
    await expect(canvas.getByText('3 álbumes y 2 colecciones')).toBeVisible();
    // Avatar decorativo: alt vacío, no aparece como imagen en el árbol de accesibilidad.
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvasElement.querySelector('.user-card__avatar')).toHaveAttribute('alt', '');
    const follow = canvas.getByRole('button', { name: 'Seguir a turntablehero' });
    await expect(follow).toHaveAttribute('data-variant', 'primary');
    await expect(follow).not.toHaveAttribute('aria-pressed');
    await expect(canvas.getByRole('button', { name: 'Enviar mensaje a turntablehero' })).toHaveAttribute(
      'data-variant',
      'ghost',
    );
  },
});

// Figma: isFollowing=true · botón secondary «Dejar de seguir»
export const Following = meta.story({
  args: { isFollowing: true },
  play: async ({ canvas }) => {
    const follow = canvas.getByRole('button', { name: 'Dejar de seguir a turntablehero' });
    await expect(follow).toHaveTextContent('Dejar de seguir');
    await expect(follow).toHaveAttribute('data-variant', 'secondary');
    await expect(follow).not.toHaveAttribute('aria-pressed');
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: (args) => (
    <div className="user-card-stories__row">
      <UserCard {...args} isFollowing={false} />
      <UserCard {...args} isFollowing />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(2);
  },
});

// Figma: state=hover · la tarjeta se rellena con background/surface.
export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const probe = document.createElement('div');
    probe.style.background = 'var(--color-background-surface)';
    canvasElement.append(probe);
    const surfaceColor = getComputedStyle(probe).backgroundColor;
    probe.remove();

    const surface = canvasElement.querySelector('.user-card__surface') as HTMLElement;
    await expect(getComputedStyle(surface).backgroundColor).not.toBe(surfaceColor);
    await userEvent.hover(canvas.getByRole('heading'));
    await expect(surface).toHaveAttribute('data-hovered');
    await expect(getComputedStyle(surface).backgroundColor).toBe(surfaceColor);
  },
});

// Sin foto de perfil: círculo vacío, oculto al lector de pantalla.
export const WithoutAvatar = meta.story({
  args: { avatarSrc: undefined },
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector('.user-card__avatar--empty');
    await expect(empty).toHaveAttribute('aria-hidden', 'true');
    await expect(canvasElement.querySelector('img')).toBeNull();
  },
});

// Contrato · «El nombre va en una línea con puntos suspensivos, pero el nombre accesible es completo»
export const LongUsername = meta.story({
  args: { username: 'coleccionista_de_vinilos_de_segunda_mano' },
  render: (args) => (
    <div className="user-card-stories__narrow">
      <UserCard {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const heading = canvas.getByRole('heading', { name: args.username });
    await expect(getComputedStyle(heading).textOverflow).toBe('ellipsis');
    await expect(heading.scrollWidth).toBeGreaterThan(heading.clientWidth);
    await expect(canvas.getByRole('button', { name: `Seguir a ${args.username}` })).toBeVisible();
  },
});

// Contrato · «headingLevel elige el nivel del encabezado según la página»
export const HeadingLevel = meta.story({
  args: { headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'turntablehero' })).toBeVisible();
  },
});

// Contrato · «Cada acción lleva el usuario en su nombre y empieza por el texto visible» (2.5.3)
export const AccessibleNames = meta.story({
  play: async ({ canvas }) => {
    const pairs: Array<[HTMLElement, string]> = [
      [canvas.getByRole('button', { name: 'Seguir a turntablehero' }), 'Seguir'],
      [canvas.getByRole('button', { name: 'Enviar mensaje a turntablehero' }), 'Enviar mensaje'],
    ];
    for (const [element, visible] of pairs) {
      await expect(element).toHaveTextContent(visible);
      await expect(element.getAttribute('aria-label')?.startsWith(visible)).toBe(true);
    }
  },
});

// Contrato · «Tab recorre "Seguir" y "Enviar mensaje", en ese orden, con anillo visible» (2.4.3, 2.4.7)
export const TabOrder = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const follow = canvas.getByRole('button', { name: 'Seguir a turntablehero' });
    await expect(follow).toHaveFocus();
    await expect(follow).toHaveAttribute('data-focus-visible');
    await userEvent.tab();
    const message = canvas.getByRole('button', { name: 'Enviar mensaje a turntablehero' });
    await expect(message).toHaveFocus();
    await expect(message).toHaveAttribute('data-focus-visible');
    await expect(getComputedStyle(message).outlineStyle).toBe('solid');
  },
});

// Contrato · «Intro en "Seguir" sigue al usuario; el texto pasa a "Dejar de seguir" y el foco se queda» (APG Button)
export const KeyboardEnterFollow = meta.story({
  render: (args) => <FollowableUserCard {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const follow = canvas.getByRole('button', { name: 'Seguir a turntablehero' });
    await expect(follow).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onFollowPress).toHaveBeenCalledOnce();
    const unfollow = canvas.getByRole('button', { name: 'Dejar de seguir a turntablehero' });
    await expect(unfollow).toHaveFocus();
    await expect(unfollow).toHaveAttribute('data-variant', 'secondary');
  },
});

// Contrato · «Espacio en "Dejar de seguir" deja de seguir; vuelve a "Seguir" y el foco se queda» (APG Button)
export const KeyboardSpaceUnfollow = meta.story({
  args: { isFollowing: true },
  render: (args) => <FollowableUserCard {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Dejar de seguir a turntablehero' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onFollowPress).toHaveBeenCalledOnce();
    const follow = canvas.getByRole('button', { name: 'Seguir a turntablehero' });
    await expect(follow).toHaveFocus();
    await expect(follow).toHaveAttribute('data-variant', 'primary');
  },
});

// Contrato · «Intro o Espacio en "Enviar mensaje" lo activa» (APG Button)
export const KeyboardMessage = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Enviar mensaje a turntablehero' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onMessagePress).toHaveBeenCalledTimes(2);
    await expect(args.onFollowPress).not.toHaveBeenCalled();
  },
});

// Contrato · «Tras el último control, Tab sale de la tarjeta» (2.1.2)
export const TabLeaves = meta.story({
  render: (args) => (
    <div className="user-card-stories__row">
      <UserCard {...args} />
      <UserCard {...args} username="vinylqueen" summary="12 álbumes y 4 colecciones" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Enviar mensaje a turntablehero' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Seguir a vinylqueen' })).toHaveFocus();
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

// Lector de pantalla · «El botón Seguir dice a quién sigue; al pulsar, se anuncia el nombre nuevo»
export const ScreenReaderFollow = meta.story({
  render: (args) => <FollowableUserCard {...args} />,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Seguir a turntablehero');
    await userEvent.keyboard('{Enter}');
    await expect(await screenReader.reportFocus()).toBe('button, Dejar de seguir a turntablehero');
  },
});
