import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Icon, type IconName } from './Icon';
import './Icon.stories.css';

const names = Object.keys(Icon) as IconName[];

const meta = preview.meta({
  render: () => (
    <ul className="icon-stories__grid">
      {names.map((name) => {
        const Glyph = Icon[name];
        return (
          <li key={name} className="icon-stories__item">
            <Glyph />
            <code>Icon/{name}</code>
          </li>
        );
      })}
    </ul>
  ),
});

export const Gallery = meta.story({
  name: 'Galería',
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(6);
    await expect(canvas.getByText('Icon/Heart')).toBeVisible();
    // Todos son decorativos: ninguno llega al árbol de accesibilidad.
    const svgs = canvasElement.querySelectorAll('svg');
    await expect(svgs).toHaveLength(6);
    svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  },
});
