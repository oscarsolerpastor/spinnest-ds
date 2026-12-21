import path from 'node:path';
import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Addon local: pestaña «Screen reader» con lo que diría un lector de pantalla.
    path.join(import.meta.dirname, "screen-reader/preset.ts")
  ],
  "framework": "@storybook/react-vite"
});