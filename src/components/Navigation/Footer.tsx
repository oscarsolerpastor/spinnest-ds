import './Footer.css';

export interface FooterProps {
  /** Año que se muestra. Por defecto, el actual. */
  year?: number;
}

const currentYear = new Date().getFullYear();

/** Pie de página con el año y el nombre de la app. */
export function Footer({ year = currentYear }: FooterProps) {
  return (
    <footer className="footer">
      <p className="footer__text">© {year} Spinnest App</p>
    </footer>
  );
}
