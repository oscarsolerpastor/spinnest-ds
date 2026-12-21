export const ADDON_ID = 'spinnest/screen-reader';
export const PANEL_ID = `${ADDON_ID}/panel`;
/** `parameters.screenReader` de una story. */
export const PARAM_KEY = 'screenReader';

export const EVENTS = {
  /** La story empieza a renderizarse: el panel vacía su registro. */
  RESET: `${ADDON_ID}/reset`,
  /** Registro actualizado de lo que ha dicho el lector de pantalla. */
  RESULT: `${ADDON_ID}/result`,
} as const;

export interface ScreenReaderParameters {
  /** No leer la story ni mostrar nada en el panel. */
  disable?: boolean;
}

export interface ScreenReaderResult {
  storyId: string;
  /**
   * - `interaction`: la `play` function usa el lector y comprueba lo que dice.
   * - `reading`: lectura automática de la story, de principio a fin, sin aserciones.
   * - `disabled`: la story desactiva el lector con `parameters.screenReader.disable`.
   */
  kind: 'interaction' | 'reading' | 'disabled';
  status: 'running' | 'done';
  /** Frases dichas, en orden. */
  phrases: string[];
}
