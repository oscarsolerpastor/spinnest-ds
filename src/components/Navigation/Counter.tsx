import './Counter.css';

export interface CounterProps {
  /** Cifra que se muestra. Si es 0 o menos, el contador no se pinta. Figma: value */
  value: number;
  /** `active` cuando acompaña al elemento de la página actual. Figma: state */
  state?: 'inactive' | 'active';
}

/**
 * Cifra junto a un elemento de navegación: álbumes, colecciones, mensajes sin leer.
 * Forma parte del nombre del enlace que lo contiene («Albums 12»): no lleva rol propio.
 */
export function Counter({ value, state = 'inactive' }: CounterProps) {
  if (value <= 0) return null;
  return (
    <span className="counter" data-state={state}>
      {value}
    </span>
  );
}
