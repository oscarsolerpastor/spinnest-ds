import { virtual } from '@guidepup/virtual-screen-reader';
import { addons } from 'storybook/preview-api';
import {
  EVENTS,
  PARAM_KEY,
  type ScreenReaderParameters,
  type ScreenReaderResult,
} from './constants';

/**
 * Pruebas con lector de pantalla.
 *
 * Usa el Virtual Screen Reader de Guidepup: un simulador que recorre el árbol
 * de accesibilidad como un lector de pantalla (ARIA 1.2, accname 1.2, HTML-AAM)
 * y registra lo que diría, en inglés. No sustituye a VoiceOver ni a NVDA, pero
 * corre en cada story, en local y en CI, con las demás pruebas.
 *
 * En una `play` function:
 *
 *   const sr = await screenReader.start(canvasElement);
 *   await userEvent.tab();
 *   await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mis álbumes');
 *
 * Lo que dice aparece en la pestaña «Screen reader» del panel de addons. Las
 * stories que no usan el lector se leen solas al terminar (orden de lectura).
 */

export type ScreenReader = typeof virtual;
export type { ScreenReaderParameters };

/** Vitest (modo navegador) corre las stories como tests: allí no hay panel. */
const isVitest = '__vitest_browser__' in globalThis;

let currentStoryId: string | null = null;
let started = false;
/** Frases ya leídas que se retiraron del registro del lector (ver `readAll`). */
let readBefore: string[] = [];
let currentContainer: Element | null = null;
/** Último elemento cuyo `focusin` llegó al lector. */
let lastFocused: Element | null = null;
const onFocusIn = (event: Event) => {
  lastFocused = event.target as Element;
};

function emit(event: string, payload: unknown) {
  try {
    addons.getChannel().emit(event, payload);
  } catch {
    // Sin canal (fuera de Storybook): no hay panel al que avisar.
  }
}

async function publish(kind: ScreenReaderResult['kind'], status: ScreenReaderResult['status']) {
  if (!currentStoryId) return;
  let phrases: string[] = [];
  try {
    if (started) phrases = [...readBefore, ...(await virtual.spokenPhraseLog())];
  } catch {
    // El lector ya se apagó (la story se volvió a renderizar): no hay registro.
    return;
  }
  const result: ScreenReaderResult = { storyId: currentStoryId, kind, status, phrases };
  emit(EVENTS.RESULT, result);
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Si el documento de la story no tiene el foco del navegador (en la interfaz de
 * Storybook el foco suele estar en el manager), mover el foco no emite
 * `focusin` y el lector no se entera. Antes de leer, se le reenvía el
 * `focusin` del elemento enfocado si no lo oyó. En Vitest no hace falta.
 */
async function syncFocus() {
  await settle();
  const active = currentContainer?.ownerDocument.activeElement;
  if (!active || active === lastFocused || !currentContainer?.contains(active)) return;
  active.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await settle();
}

// Cada orden al lector publica el registro: el panel muestra lo dicho hasta el
// último paso aunque una aserción posterior falle.
const tracked: ScreenReader = new Proxy(virtual, {
  get(target, key, receiver) {
    const value = Reflect.get(target, key, receiver);
    if (typeof value !== 'function') return value;
    return async (...args: unknown[]) => {
      // El simulador atiende el foco y los cambios del DOM en una tarea aparte:
      // se espera a que termine para no leer el registro a medias.
      await syncFocus();
      const out = await value.apply(target, args);
      if (started && key !== 'stop') await publish('interaction', 'running');
      return out;
    };
  },
});

/**
 * Lee de principio a fin, como «leer todo» (VO+A, NVDA+↓). Dentro del lienzo
 * no hay «end of document»: el cursor vuelve al principio. La vuelta se detecta
 * cuando la secuencia leída se repite entera dos veces seguidas.
 */
async function readToEnd(max = 400): Promise<string[]> {
  const seen = [await virtual.lastSpokenPhrase()];
  while (seen.length < max * 2) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === 'end of document') return seen;
    seen.push(phrase);
    const half = seen.length / 2;
    if (Number.isInteger(half) && seen.slice(0, half).every((p, i) => p === seen[half + i])) {
      return seen.slice(0, half);
    }
  }
  return seen;
}

async function startOn(container: Element) {
  if (started) await virtual.stop();
  await virtual.start({ container });
  currentContainer?.removeEventListener('focusin', onFocusIn, true);
  currentContainer = container;
  lastFocused = container.ownerDocument.activeElement;
  container.addEventListener('focusin', onFocusIn, true);
  started = true;
  readBefore = [];
}

export const screenReader = {
  /** Enciende el lector sobre `container` (normalmente `canvasElement`). */
  async start(container: Element): Promise<ScreenReader> {
    await startOn(container);
    await publish('interaction', 'running');
    return tracked;
  },

  /**
   * Vuelve a leer el elemento con el foco, como «anunciar el foco» (NVDA+Tab,
   * VO+F3) y devuelve la frase. Sirve para comprobar un cambio de estado del
   * elemento enfocado (marcado, expandido, valor): el simulador solo habla al
   * cambiar el foco, mientras que VoiceOver y NVDA anuncian también el cambio.
   */
  async reportFocus(): Promise<string> {
    if (!started) throw new Error('screenReader.reportFocus(): enciende antes el lector con screenReader.start().');
    // El simulador habla cuando llega un `focusin`: se lo reenvía el elemento
    // que ya tiene el foco, sin mover el foco real ni disparar sus manejadores.
    const active = currentContainer?.ownerDocument.activeElement;
    if (!active || !currentContainer?.contains(active)) {
      throw new Error('screenReader.reportFocus(): no hay ningún elemento con el foco dentro de la story.');
    }
    await settle();
    active.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await settle();
    await publish('interaction', 'running');
    return virtual.lastSpokenPhrase();
  },

  /**
   * Enciende el lector y lee todo `container`; devuelve el orden de lectura.
   * El lector queda encendido para seguir con la interacción.
   */
  async readAll(container: Element): Promise<string[]> {
    await startOn(container);
    const phrases = await readToEnd();
    await virtual.clearSpokenPhraseLog();
    readBefore = phrases;
    await publish('interaction', 'running');
    return phrases;
  },
};

interface Context {
  id: string;
  canvasElement: Element;
  viewMode: string;
  parameters: { [PARAM_KEY]?: ScreenReaderParameters };
}

/** Anotaciones de preview: reinician el lector y el panel en cada story. */
export const screenReaderAnnotations = {
  beforeEach: ({ id }: Context) => {
    currentStoryId = id;
    started = false;
    readBefore = [];
    emit(EVENTS.RESET, { storyId: id });
    return async () => {
      if (started) await virtual.stop();
      started = false;
      currentContainer?.removeEventListener('focusin', onFocusIn, true);
      currentContainer = null;
    };
  },
  afterEach: async ({ id, canvasElement, viewMode, parameters }: Context) => {
    if (parameters[PARAM_KEY]?.disable) {
      emit(EVENTS.RESULT, { storyId: id, kind: 'disabled', status: 'done', phrases: [] });
      return;
    }
    if (started) {
      await publish('interaction', 'done');
      return;
    }
    // La lectura automática es solo para el panel: no corre en la documentación
    // (muchas stories a la vez) ni en Vitest, donde no hay panel y el lector
    // encendido tras la play function interfiere con la story siguiente.
    if (viewMode !== 'story' || isVitest) return;
    await startOn(canvasElement);
    const phrases = await readToEnd();
    await virtual.stop();
    started = false;
    emit(EVENTS.RESULT, { storyId: id, kind: 'reading', status: 'done', phrases });
  },
};
