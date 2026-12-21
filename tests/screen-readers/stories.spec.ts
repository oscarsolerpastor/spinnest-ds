/**
 * Lectores de pantalla reales sobre las stories `ScreenReader…`.
 *
 * VoiceOver (macOS) y NVDA (Windows) recorren cada story en el iframe de
 * Storybook construido (`npm run build-storybook`) y se comprueba lo que dicen
 * con patrones (`cases.ts`), no con el texto exacto. Complementa al simulador
 * de cada PR: aquí se oyen los cambios de estado del elemento enfocado, las
 * regiones vivas y las casillas nativas, que el simulador no detecta.
 *
 * Corre una vez por semana y a demanda en CI. En local, ver
 * `.storybook/screen-reader/README.md`.
 */
import { screenReaderTest as test, type ScreenReaderPlaywright } from '@guidepup/playwright';
import { expect, type APIRequestContext } from '@playwright/test';
import { cases, type Step } from './cases.ts';

interface IndexEntry {
  type: 'story' | 'docs';
  id: string;
  importPath: string;
  exportName?: string;
  tags?: string[];
}

const STORIES_GLOB = /^\.\/src\/components\/(.+)\.stories\.tsx$/;

let index: IndexEntry[] | undefined;
async function storyIndex(request: APIRequestContext): Promise<IndexEntry[]> {
  if (!index) {
    const response = await request.get('/index.json');
    expect(response.ok(), 'No se encuentra index.json: ¿falta `npm run build-storybook`?').toBe(true);
    const { entries } = (await response.json()) as { entries: Record<string, IndexEntry> };
    index = Object.values(entries).filter((entry) => entry.type === 'story');
  }
  return index;
}

/** Ejecuta una orden y devuelve lo que el lector dijo mientras tanto. */
async function listen(sr: ScreenReaderPlaywright, action: () => Promise<void>): Promise<string> {
  const before = (await sr.spokenPhraseLog()).length;
  await action();
  const after = await sr.spokenPhraseLog();
  return after.slice(before).join(' · ');
}

async function runStep(sr: ScreenReaderPlaywright, step: Step, transcript: string[]) {
  if ('press' in step) {
    const heard = await listen(sr, () => sr.press(step.press, { capture: true }));
    transcript.push(`[${step.press}] ${heard}`);
    for (const pattern of step.hear) {
      expect(heard, `Tras pulsar ${step.press} debería oírse ${pattern}`).toMatch(pattern);
    }
    return;
  }
  const max = step.max ?? 10;
  const heard: string[] = [];
  const all = () => heard.join(' · ');
  for (let i = 0; i < max && !step.read.every((pattern) => pattern.test(all())); i++) {
    heard.push(await listen(sr, () => sr.next({ capture: true })));
  }
  transcript.push(`[leer ×${heard.length}] ${all()}`);
  for (const pattern of step.read) {
    expect(all(), `Leyendo (hasta ${max} elementos) debería oírse ${pattern}`).toMatch(pattern);
  }
}

test.describe('Lectores de pantalla reales', () => {
  test('cada story ScreenReader… tiene su caso', async ({ request }) => {
    const covered = new Set(cases.map((c) => `${c.file}/${c.story}`));
    const missing = (await storyIndex(request))
      .filter((entry) => entry.exportName?.startsWith('ScreenReader'))
      .map((entry) => `${entry.importPath.match(STORIES_GLOB)?.[1]}/${entry.exportName}`)
      .filter((key) => !covered.has(key));
    expect(missing, 'Añade estas stories a tests/screen-readers/cases.ts').toEqual([]);
  });

  for (const c of cases) {
    const annotation = [
      { type: 'contrato', description: c.contract },
      ...(c.realOnly ? [{ type: 'solo con lector real', description: c.realOnly }] : []),
    ];

    test(`${c.file.split('/').pop()} › ${c.story}`, { annotation }, async ({ page, request, screenReader }) => {
      const entry = (await storyIndex(request)).find(
        (e) => e.importPath === `./src/components/${c.file}.stories.tsx` && e.exportName === c.story,
      );
      if (!entry) throw new Error(`No existe la story ${c.story} en src/components/${c.file}.stories.tsx`);
      test.skip(
        !entry.tags?.includes('test') && !process.env.SCREEN_READERS_PENDING,
        'La story lleva la etiqueta !test (contrato pendiente de decisión). SCREEN_READERS_PENDING=1 la ejecuta.',
      );

      // embed=true: Storybook pinta la story sin ejecutar su play function, que
      // movería el foco y cambiaría el estado antes de que llegue el lector.
      await page.goto(`/iframe.html?id=${entry.id}&viewMode=story&embed=true`);
      await page.waitForFunction(
        () =>
          (globalThis as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } }).__STORYBOOK_PREVIEW__
            ?.currentRender?.phase === 'finished',
      );

      await screenReader.navigateToWebContent();
      await screenReader.clearSpokenPhraseLog();

      const transcript: string[] = [];
      try {
        for (const step of c.steps) await runStep(screenReader, step, transcript);
      } finally {
        // Lo que dijo el lector, para revisar el informe aunque la prueba pase.
        await test.info().attach('lector.txt', {
          body: transcript.join('\n'),
          contentType: 'text/plain',
        });
      }
    });
  }
});
