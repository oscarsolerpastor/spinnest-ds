import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Footer } from './Footer';

const meta = preview.meta({
  component: Footer,
  args: { year: 2026 },
  parameters: { layout: 'fullscreen' },
});

// Figma: Footer
export const Default = meta.story({
  play: async ({ canvas }) => {
    // Contrato · «<footer> (contentinfo)»
    const footer = canvas.getByRole('contentinfo');
    await expect(footer).toHaveTextContent('© 2026 Spinnest App');
  },
});
