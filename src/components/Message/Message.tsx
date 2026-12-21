import type { HTMLAttributes } from 'react';
import './Message.css';

export interface MessageProps
  extends Omit<HTMLAttributes<HTMLParagraphElement>, 'children' | 'className' | 'style' | 'role'> {
  /**
   * Qué pasó y, si es un error, cómo arreglarlo, en una frase y en castellano. Figma: message
   *
   * Vacío (`''`) hasta que llega el resultado: la región viva ya está en la página, sin ocupar espacio,
   * y el lector de pantalla anuncia el texto cuando aparece dentro.
   */
  message: string;
  /** `error` impide continuar y se anuncia en el acto; `success` confirma y se anuncia en la siguiente pausa. Figma: variant */
  variant?: 'error' | 'success';
}

/**
 * Informa del resultado de enviar un formulario: un error que impide continuar o una confirmación.
 * Se anuncia sin mover el foco: `role="alert"` para errores y `role="status"` para confirmaciones.
 *
 * Móntalo desde el principio con `message=""` y cambia el texto al enviar. Una región viva solo
 * anuncia lo que cambia dentro de ella: si se monta ya con el texto, puede no oírse.
 */
export function Message({ message, variant = 'error', ...props }: MessageProps) {
  return (
    <p {...props} className="message" data-variant={variant} role={variant === 'error' ? 'alert' : 'status'}>
      {message}
    </p>
  );
}
