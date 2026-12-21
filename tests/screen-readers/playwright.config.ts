import { withGuidepup } from '@guidepup/playwright';
import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas con lectores de pantalla reales: VoiceOver en macOS (con WebKit, el
 * motor de Safari) y NVDA en Windows (con Chromium). Cada sistema solo tiene
 * su lector, así que el proyecto se elige por plataforma.
 *
 * Sirve el Storybook construido (`storybook-static/`): hay que ejecutar antes
 * `npm run build-storybook`.
 */
const port = 6007;
const isMac = process.platform === 'darwin';

export default defineConfig(
  withGuidepup({
    testDir: '.',
    outputDir: '../../test-results/screen-readers',
    // Un lector real es lento: cada orden espera a que termine de hablar.
    timeout: 3 * 60_000,
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI
      ? [['list'], ['html', { open: 'never', outputFolder: '../../playwright-report/screen-readers' }]]
      : 'list',
    use: {
      baseURL: `http://localhost:${port}`,
      trace: 'retain-on-failure',
      video: 'retain-on-failure',
    },
    projects: [
      isMac
        ? { name: 'voiceover', use: { ...devices['Desktop Safari'] } }
        : { name: 'nvda', use: { ...devices['Desktop Chrome'] } },
    ],
    webServer: {
      command: `npx vite preview --outDir storybook-static --port ${port} --strictPort`,
      cwd: '../..',
      url: `http://localhost:${port}/index.json`,
      reuseExistingServer: !process.env.CI,
    },
  }),
);
