import { Link as AriaLink, VisuallyHidden, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Counter } from './Counter';
import './NavItem.css';

export interface NavItemProps
  extends Omit<AriaLinkProps, 'children' | 'className' | 'style' | 'render' | 'isDisabled' | 'href'> {
  /** Texto visible y comienzo del nombre accesible. Figma: label */
  label: string;
  /** Dirección de la página. */
  href: string;
  /** Es la página actual: `aria-current="page"`, texto en `color/brand` y contador activo. Solo uno a la vez. Figma: state=active */
  isCurrent?: boolean;
  /** Muestra el contador junto al texto (si `value` es mayor que 0). Figma: showCounter */
  showCounter?: boolean;
  /** Cifra del contador. Figma: value (de Counter) */
  value?: number;
  /**
   * Qué cuenta el contador, si la cifra sola no se entiende: «sin leer» se lee «Mensajes 2 sin leer».
   * Es texto oculto a la vista (no `aria-label`), para que el nombre siga conteniendo el texto visible (2.5.3).
   */
  counterDescription?: string;
}

/** Enlace de la barra de navegación. El activo usa `color/brand`; el resto, `color/text/primary`. */
export function NavItem({
  label,
  isCurrent = false,
  showCounter = true,
  value,
  counterDescription,
  ...props
}: NavItemProps) {
  const hasCounter = showCounter && value !== undefined && value > 0;
  return (
    <AriaLink {...props} className="nav-item" aria-current={isCurrent ? 'page' : undefined}>
      <span className="nav-item__label">{label}</span>
      {hasCounter ? <Counter value={value} state={isCurrent ? 'active' : 'inactive'} /> : null}
      {hasCounter && counterDescription ? <VisuallyHidden elementType="span"> {counterDescription}</VisuallyHidden> : null}
    </AriaLink>
  );
}
