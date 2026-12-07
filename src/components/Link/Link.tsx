import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import './Link.css';

export interface LinkProps
  extends Omit<AriaLinkProps, 'children' | 'className' | 'style' | 'render' | 'isDisabled' | 'href'> {
  /** Texto visible: describe el destino («Ver detalles», «Ver colección»). Figma: label */
  label: string;
  /** Dirección de la página de destino. Siempre hay una: si el control lanza una acción, usa Button. */
  href: string;
}

/** Lleva a otra página: «Ver detalles», «Regístrate aquí». Si lanza una acción, usa Button. */
export function Link({ label, ...props }: LinkProps) {
  return (
    <AriaLink {...props} className="link">
      {label}
    </AriaLink>
  );
}
