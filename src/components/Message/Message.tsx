import type { HTMLAttributes } from 'react';
import './Message.css';

export interface MessageProps
  extends Omit<HTMLAttributes<HTMLParagraphElement>, 'children' | 'className' | 'style' | 'role'> {
  /** Qué pasó y, si es un error, cómo arreglarlo, en una frase y en castellano. Figma: message */
  message: string;
  /** `error` impide continuar y se anuncia en el acto; `success` confirma y se anuncia en la siguiente pausa. Figma: variant */
  variant?: 'error' | 'success';
}

/**
 * Informa del resultado de enviar un formulario: un error que impide continuar o una confirmación.
 * Se anuncia sin mover el foco: `role="alert"` para errores y `role="status"` para confirmaciones.
 */
export function Message({ message, variant = 'error', ...props }: MessageProps) {
  return (
    <p {...props} className="message" data-variant={variant} role={variant === 'error' ? 'alert' : 'status'}>
      {message}
    </p>
  );
}
