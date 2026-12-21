import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { I18nProvider } from 'react-aria-components';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button';
import { RangeSlider } from './RangeSlider';
import './RangeSlider.stories.css';

// Textos de ejemplo de la ficha de Figma (↳ RangeSlider).
const meta = preview.meta({
  component: RangeSlider,
  args: {
    label: 'Año de lanzamiento',
    startValue: 1970,
    endValue: 2024,
    minValue: 1950,
    maxValue: 2024,
    showMarks: true,
    onChange: fn(),
    onChangeEnd: fn(),
  },
});

const autoplay = { docs: { story: { autoplay: true } } };

/*
 * state=disabled: como en Figma, todo el componente baja a --opacity-disabled y las marcas quedan
 * en 2,72:1. WCAG 1.4.3 exime del contraste al texto de un componente inactivo, pero axe no lo
 * detecta. Solo se apaga la regla color-contrast, y solo en las stories que muestran disabled
 * (decisión del 2026-12-08). El resto de reglas de axe siguen activas.
 */
const disabledContrastException = {
  a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
};

const thumbs = (canvas: { getAllByRole: (role: 'slider') => HTMLElement[] }) => {
  const [min, max] = canvas.getAllByRole('slider') as HTMLInputElement[];
  return { min, max };
};

/** El círculo visible que envuelve el input de rango. */
const thumbOf = (input: HTMLElement) => input.closest('.range-slider__thumb') as HTMLElement;

// ─── state=default ────────────────────────────────────────────────────────

// Contrato · «role="group" nombrado por la etiqueta; cada tirador es un slider con su nombre y sus límites»
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Año de lanzamiento' })).toBeVisible();
    const { min, max } = thumbs(canvas);
    await expect(min).toHaveAccessibleName('Año de lanzamiento mínimo');
    await expect(max).toHaveAccessibleName('Año de lanzamiento máximo');
    await expect(min).toHaveAttribute('type', 'range');
    await expect(min.value).toBe('1970');
    await expect(max.value).toBe('2024');
    await expect(min).toHaveAttribute('aria-valuetext', '1970');
    // Contrato · «El máximo de un tirador depende del otro» (APG: aria-valuemin / aria-valuemax)
    await expect(min).toHaveAttribute('min', '1950');
    await expect(min).toHaveAttribute('max', '2024');
    await expect(max).toHaveAttribute('min', '1970');
    // 2 · Valores y 7 · Marcas
    await expect(canvas.getByText('1970')).toBeVisible();
    await expect(canvas.getByText('1950')).toBeVisible();
  },
});

// ─── state=hover ──────────────────────────────────────────────────────────

export const Hover = meta.story({
  parameters: autoplay,
  play: async ({ canvas, userEvent }) => {
    const { min } = thumbs(canvas);
    await userEvent.hover(thumbOf(min));
    await expect(thumbOf(min)).toHaveAttribute('data-hovered');
  },
});

// ─── state=focus ──────────────────────────────────────────────────────────

// Contrato · «Foco visible: anillo de focus/width separado focus/offset» (2.4.7)
export const Focus = meta.story({
  parameters: autoplay,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const { min } = thumbs(canvas);
    await expect(min).toHaveFocus();
    await expect(thumbOf(min)).toHaveAttribute('data-focus-visible');
  },
});

// ─── state=disabled ───────────────────────────────────────────────────────

export const Disabled = meta.story({
  args: { isDisabled: true },
  parameters: disabledContrastException,
  play: async ({ canvas }) => {
    const { min, max } = thumbs(canvas);
    await expect(min).toBeDisabled();
    await expect(max).toBeDisabled();
    await expect(canvas.getByRole('group')).toHaveAttribute('data-disabled');
  },
});

// ─── showMarks ────────────────────────────────────────────────────────────

export const WithoutMarks = meta.story({
  args: { showMarks: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('1950')).toBeNull();
  },
});

// Haz · «pon la unidad en los valores: 5 € – 80 €». La unidad también se anuncia (aria-valuetext).
export const WithUnit = meta.story({
  args: {
    label: 'Precio',
    startValue: 5,
    endValue: 80,
    minValue: 0,
    maxValue: 100,
    formatOptions: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="es-ES">
        <Story />
      </I18nProvider>
    ),
  ],
  play: async ({ canvas }) => {
    const { min, max } = thumbs(canvas);
    await expect(min).toHaveAccessibleName('Precio mínimo');
    await expect(min.getAttribute('aria-valuetext')).toMatch(/^5\s€$/);
    await expect(max.getAttribute('aria-valuetext')).toMatch(/^80\s€$/);
    // Las marcas usan el mismo formato que los valores.
    await expect(canvas.getByText(/^100\s€$/)).toBeVisible();
  },
});

export const AllVariants = meta.story({
  parameters: disabledContrastException,
  render: (args) => (
    <div className="range-slider-stories__stack">
      <RangeSlider {...args} />
      <RangeSlider {...args} isDisabled />
      <RangeSlider {...args} showMarks={false} />
    </div>
  ),
});

// ─── Teclado (APG Slider Multi-Thumb) ─────────────────────────────────────

// Contrato · «Tab lleva al tirador mínimo y después al máximo; el orden no cambia» y «Tab sale del componente» (2.1.2)
export const KeyboardTab = meta.story({
  render: (args) => (
    <div className="range-slider-stories__stack">
      <RangeSlider {...args} />
      <Button label="Aplicar filtros" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const { min, max } = thumbs(canvas);
    await userEvent.tab();
    await expect(min).toHaveFocus();
    await userEvent.tab();
    await expect(max).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Aplicar filtros' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(max).toHaveFocus();
  },
});

// Contrato · «← ↓ bajan un paso; → ↑ suben un paso»
export const KeyboardArrows = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const { min } = thumbs(canvas);
    await userEvent.tab();
    await expect(min).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(min.value).toBe('1971');
    await userEvent.keyboard('{ArrowUp}');
    await expect(min.value).toBe('1972');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(min.value).toBe('1971');
    await userEvent.keyboard('{ArrowDown}');
    await expect(min.value).toBe('1970');
    await expect(args.onChange).toHaveBeenLastCalledWith([1970, 2024]);
    await expect(canvas.getByRole('group')).toHaveTextContent('1970–2024');
  },
});

// Contrato · «Re Pág / Av Pág mueven un 10 % del rango» (APG: opcional, se implementa). 1950–2024 → 7 años.
export const KeyboardPage = meta.story({
  play: async ({ canvas, userEvent }) => {
    const { min } = thumbs(canvas);
    await userEvent.tab();
    await expect(min).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    await expect(min.value).toBe('1977');
    await userEvent.keyboard('{PageDown}');
    await expect(min.value).toBe('1970');
  },
});

// Contrato · «Inicio / Fin llevan el tirador a su extremo permitido»
export const KeyboardHomeEnd = meta.story({
  play: async ({ canvas, userEvent }) => {
    const { min, max } = thumbs(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    await expect(min.value).toBe('1950');
    await userEvent.tab();
    await expect(max).toHaveFocus();
    await userEvent.keyboard('{Home}');
    // El máximo nunca baja del mínimo.
    await expect(max.value).toBe('1950');
    await userEvent.keyboard('{End}');
    await expect(max.value).toBe('2024');
  },
});

// Contrato · «Un tirador no pasa al otro; el límite del otro se actualiza» (APG Multi-Thumb)
export const ThumbsDoNotCross = meta.story({
  play: async ({ canvas, userEvent }) => {
    const { min, max } = thumbs(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    await expect(min.value).toBe('2024');
    await expect(max.value).toBe('2024');
    await expect(max).toHaveAttribute('min', '2024');
    await userEvent.keyboard('{ArrowRight}');
    await expect(min.value).toBe('2024');
  },
});

// Contrato · «Alternativa al arrastre: pulsar en la pista mueve el tirador más cercano» (2.5.7)
export const TrackPress = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const { min } = thumbs(canvas);
    const track = min.closest('.range-slider__track') as HTMLElement;
    const box = track.getBoundingClientRect();
    await userEvent.pointer({ keys: '[MouseLeft]', target: track, coords: { clientX: box.left + 1, clientY: box.top + box.height / 2 } });
    await expect(Number(min.value)).toBeLessThan(1970);
    await expect(args.onChange).toHaveBeenCalled();
  },
});

// Lector de pantalla · «Cada tirador se anuncia con su nombre, límites y valor; el valor nuevo se lee al moverlo»
export const ScreenReaderArrows = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe(
      'slider, Año de lanzamiento mínimo, orientated horizontally, max value 2024, min value 1950, current value 1970',
    );
    await userEvent.keyboard('{ArrowRight}');
    await expect(await screenReader.reportFocus()).toBe(
      'slider, Año de lanzamiento mínimo, orientated horizontally, max value 2024, min value 1950, current value 1971',
    );
  },
});

// Lector de pantalla · «Con unidad, el valor se anuncia con la unidad (aria-valuetext)»
export const ScreenReaderUnit = meta.story({
  args: WithUnit.input.args,
  decorators: WithUnit.input.decorators,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    // Intl separa número y € con un espacio de no separación.
    await expect(await sr.lastSpokenPhrase()).toMatch(
      /^slider, Precio mínimo, orientated horizontally, max value 80, min value 0, current value 5\s€$/,
    );
  },
});
