import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { Icon } from '../Icon';
import './Button.css';

export interface ButtonProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style'> {
  /** Texto visible y nombre accesible: un verbo que dice qué pasa al pulsar. Figma: label */
  label: string;
  /** Estilo según la importancia de la acción. Una sola `primary` por formulario. Figma: variant */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** Muestra el icono a la izquierda del texto. Figma: showIcon */
  showIcon?: boolean;
  /** Icono decorativo (`Icon.*`); el nombre accesible lo da `label`. Figma: icon */
  icon?: ReactNode;
}

/** Lanza una acción en la página: añadir un álbum, seguir a un usuario, eliminar. Si lleva a otra página, usa Link. */
export function Button({
  label,
  variant = 'primary',
  showIcon = false,
  icon = <Icon.Heart />,
  ...props
}: ButtonProps) {
  return (
    <AriaButton {...props} className="button" data-variant={variant}>
      {showIcon ? (
        <span className="button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="button__label">{label}</span>
    </AriaButton>
  );
}
