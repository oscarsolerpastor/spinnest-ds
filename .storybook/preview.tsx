import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { themes } from 'storybook/theming';
import '../src/index.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    // El sistema es oscuro: no hay modo claro todavía.
    backgrounds: { options: {}, disable: true },
    docs: { theme: themes.dark },
    layout: 'padded',
    // Cualquier violación de axe hace fallar el test de la story (no solo avisa).
    a11y: { test: 'error' },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
