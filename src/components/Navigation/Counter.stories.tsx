import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Counter } from './Counter';

const meta = preview.meta({
  component: Counter,
  args: { value: 12 },
});

// Figma: state=inactive
export const Inactive = meta.story({
  args: { state: 'inactive' },
  play: async ({ canvas }) => {
    const counter = canvas.getByText('12');
    await expect(counter).toHaveAttribute('data-state', 'inactive');
    // Contrato · «El contador no tiene rol propio: forma parte del nombre del enlace»
    await expect(counter).not.toHaveAttribute('role');
  },
});

// Figma: state=active
export const Active = meta.story({
  args: { state: 'active' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('12')).toHaveAttribute('data-state', 'active');
  },
});

// Figma · Anatomía: «Solo aparece si el valor es mayor que cero»
export const Zero = meta.story({
  args: { value: 0 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.counter')).toBeNull();
  },
});
