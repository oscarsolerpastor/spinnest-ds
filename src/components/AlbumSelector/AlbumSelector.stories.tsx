import { CheckboxGroup, Label } from 'react-aria-components';
import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button';
import { AlbumSelector } from './AlbumSelector';
import coverPlaceholder from './cover-placeholder.svg';
import './AlbumSelector.stories.css';

// Datos de ejemplo, los de la ficha de Figma. La portada es el degradado de Figma, no una portada real.
const meta = preview.meta({
  component: AlbumSelector,
  args: {
    name: 'Dirt',
    artist: 'Alice In Chains',
    coverSrc: coverPlaceholder,
    onChange: fn(),
  },
});

const albums = [
  { id: 'dirt', name: 'Dirt', artist: 'Alice In Chains' },
  { id: 'superunknown', name: 'Superunknown', artist: 'Soundgarden' },
  { id: 'ten', name: 'Ten', artist: 'Pearl Jam' },
];

// Contrato · «role checkbox, nombre «Dirt, Alice In Chains», portada decorativa»
// Figma: state=default
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Dirt, Alice In Chains' });
    await expect(checkbox).not.toBeChecked();
    await expect(canvas.getByText('Dirt')).toBeVisible();
    await expect(canvas.getByText('Alice In Chains')).toBeVisible();
    // Portada decorativa: alt vacío, fuera del árbol de accesibilidad.
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvasElement.querySelector('.album-selector__cover')).toHaveAttribute('alt', '');
  },
});

// Figma: state=hover · fondo background/page
export const Hover = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvasElement, userEvent }) => {
    const selector = canvasElement.querySelector('.album-selector') as HTMLElement;
    await userEvent.hover(selector);
    await expect(selector).toHaveAttribute('data-hovered');
  },
});

// Contrato · «checked cuando está marcado»
// Figma: state=selected · borde color/border/selected
export const Selected = meta.story({
  args: { defaultSelected: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Dirt, Alice In Chains' })).toBeChecked();
    await expect(canvasElement.querySelector('.album-selector')).toHaveAttribute('data-selected');
  },
});

// Contrato · «foco visible en el contenedor»
export const Focus = meta.story({
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox')).toHaveFocus();
    await expect(canvasElement.querySelector('.album-selector')).toHaveAttribute('data-focus-visible');
  },
});

// Pulsar con el ratón marca el álbum (toda la tarjeta es la etiqueta).
export const Click = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvasElement.querySelector('.album-selector__cover') as HTMLElement);
    await expect(canvas.getByRole('checkbox')).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
});

// Contrato · «Espacio marca o desmarca el álbum» (APG Checkbox, Keyboard Interaction)
export const KeyboardSpace = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    await expect(checkbox).not.toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
  },
});

// Un nombre largo se corta con puntos suspensivos sin ensanchar la tarjeta.
export const LongName = meta.story({
  args: { name: 'Mellon Collie and the Infinite Sadness', artist: 'The Smashing Pumpkins' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: 'Mellon Collie and the Infinite Sadness, The Smashing Pumpkins' }),
    ).toBeInTheDocument();
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: (args) => (
    <div className="album-selector-stories__row">
      <AlbumSelector {...args} />
      <AlbumSelector {...args} defaultSelected />
    </div>
  ),
  play: async ({ canvas }) => {
    const checkboxes = canvas.getAllByRole('checkbox');
    await expect(checkboxes).toHaveLength(2);
    await expect(checkboxes[1]).toBeChecked();
  },
});

// Contrato · «grupo con role=group y nombre «Álbumes»» (APG Checkbox, Roles, States, and Properties)
export const Group = meta.story({
  render: (args) => (
    <CheckboxGroup className="album-selector-stories__group" defaultValue={['dirt']}>
      <Label className="album-selector-stories__label">Álbumes</Label>
      <div className="album-selector-stories__row">
        {albums.map((album) => (
          <AlbumSelector key={album.id} {...args} value={album.id} name={album.name} artist={album.artist} />
        ))}
      </div>
    </CheckboxGroup>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Álbumes' });
    await expect(group).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: 'Dirt, Alice In Chains' })).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Ten, Pearl Jam' })).not.toBeChecked();
  },
});

// Contrato · «Tab lleva a cada álbum y sale del grupo» (APG Checkbox; WCAG 2.1.2 y 2.4.3)
export const KeyboardTab = meta.story({
  render: (args) => (
    <div className="album-selector-stories__form">
      <CheckboxGroup className="album-selector-stories__group">
        <Label className="album-selector-stories__label">Álbumes</Label>
        <div className="album-selector-stories__row">
          {albums.map((album) => (
            <AlbumSelector key={album.id} {...args} value={album.id} name={album.name} artist={album.artist} />
          ))}
        </div>
      </CheckboxGroup>
      <Button label="Guardar colección" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const album of albums) {
      await userEvent.tab();
      await expect(canvas.getByRole('checkbox', { name: `${album.name}, ${album.artist}` })).toHaveFocus();
    }
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Guardar colección' })).toHaveFocus();
  },
});

// Lector de pantalla · «Se anuncia como checkbox con álbum y artista, y su estado»
// Límite del simulador: lee `checked` como atributo, así que no ve el cambio al marcar con Espacio.
// Que VoiceOver y NVDA anuncien "checked" al marcar se comprueba a mano (ver Accesibilidad en la documentación).
export const ScreenReaderStates = meta.story({
  render: AllVariants.input.render,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('checkbox, Dirt, Alice In Chains, not checked');
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('checkbox, Dirt, Alice In Chains, checked');
  },
});

// Lector de pantalla · «En grupo, se anuncia el nombre del grupo al entrar»
export const ScreenReaderGroup = meta.story({
  render: KeyboardTab.input.render,
  play: async ({ canvasElement }) => {
    const reading = await screenReader.readAll(canvasElement);
    await expect(reading.slice(0, 3)).toEqual([
      'group, Álbumes',
      'Álbumes',
      'checkbox, Dirt, Alice In Chains, not checked',
    ]);
  },
});
