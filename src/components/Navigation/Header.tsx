import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Icon } from '../Icon';
import { NavItem, type NavItemProps } from './NavItem';
import { useDevice } from './useDevice';
import './Header.css';

export interface HeaderProps {
  /** Elementos de la navegación principal, en orden. Solo uno con `isCurrent`. */
  items: NavItemProps[];
  /** En móvil, empieza con el menú abierto. Figma: device=mobile-open */
  defaultMenuOpen?: boolean;
}

/**
 * Cabecera de la app: logotipo y navegación principal. En móvil la navegación
 * se abre con el botón de menú. La vista (device) la decide el ancho de la ventana.
 */
export function Header({ items, defaultMenuOpen = false }: HeaderProps) {
  const device = useDevice();
  const [isMenuOpen, setMenuOpen] = useState(defaultMenuOpen);
  const navId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);
  const isMobile = device === 'mobile';
  const isNavHidden = isMobile && !isMenuOpen;

  // Escape cierra el menú y devuelve el foco al botón (APG Disclosure Navigation).
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isMobile && isMenuOpen) {
      setMenuOpen(false);
      menuButton.current?.focus();
    }
  }

  return (
    <header className="header" data-device={device} onKeyDown={handleKeyDown}>
      <div className="header__brand-row">
        {isMobile ? (
          <AriaButton
            ref={menuButton}
            className="header__menu-button"
            aria-label="Menú"
            aria-expanded={isMenuOpen}
            aria-controls={navId}
            onPress={() => setMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <Icon.Close /> : <Icon.Menu />}
          </AriaButton>
        ) : null}
        <p className="header__brand">Spinnest App</p>
      </div>
      <nav id={navId} className="header__nav" aria-label="Principal" hidden={isNavHidden}>
        <ul className="header__list">
          {items.map(({ onPress, ...item }) => (
            <li key={item.href}>
              <NavItem
                {...item}
                onPress={(event) => {
                  onPress?.(event);
                  // En móvil, al elegir una página el menú se cierra.
                  if (isMobile) setMenuOpen(false);
                }}
              />
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
