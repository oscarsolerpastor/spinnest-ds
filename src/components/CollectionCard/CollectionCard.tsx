import { useId } from 'react';
import { Link as AriaLink, Group } from 'react-aria-components';
import { Link } from '../Link';
// «Editar Colección» es un enlace con el aspecto de Button secondary: reutiliza sus estilos.
import '../Button/Button.css';
import './CollectionCard.css';

/** Portada de un álbum de la colección. */
export interface CollectionCardCover {
  /** Dirección de la portada. */
  src: string;
  /** Nombre del álbum: es lo que anuncia el lector de pantalla. */
  alt: string;
}

/** Huecos del mosaico (rejilla de 2 × 2). */
const MOSAIC_SLOTS = 4;

export interface CollectionCardProps {
  /** Nombre de la colección: encabezado de la tarjeta y parte del nombre de cada acción. Figma: name */
  name: string;
  /** Descripción breve, en una línea. Sin valor, no se muestra. Figma: description */
  description?: string;
  /** Muestra «Editar Colección». Solo para el autor de la colección. Figma: showEdit */
  showEdit?: boolean;
  /**
   * Portadas de los álbumes, de la más reciente a la más antigua: el mosaico muestra las cuatro primeras
   * y rellena los huecos que falten. En Figma son marcadores de posición (degradados), sin propiedad.
   */
  covers?: CollectionCardCover[];
  /** Página de la colección, destino de «Ver colección». Sustituye al enlace de ejemplo de Figma. */
  href: string;
  /** Página de edición de la colección, destino de «Editar Colección». Obligatoria si `showEdit`. */
  editHref?: string;
  /** Nivel del encabezado del nombre, según la página donde va la tarjeta. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** Resume una colección: mosaico de hasta cuatro portadas, nombre, descripción y enlace. «Editar» solo lo ve su autor. */
export function CollectionCard({
  name,
  description,
  showEdit = false,
  covers = [],
  href,
  editHref,
  headingLevel = 3,
}: CollectionCardProps) {
  const nameId = useId();
  const Heading = `h${headingLevel}` as const;
  const shown = covers.slice(0, MOSAIC_SLOTS);
  const emptySlots = MOSAIC_SLOTS - shown.length;

  return (
    <article className="collection-card" aria-labelledby={nameId}>
      <Group role="presentation" className="collection-card__surface">
        <div className="collection-card__mosaic">
          {shown.map((cover, index) => (
            <img key={`${cover.src}-${index}`} className="collection-card__cover" src={cover.src} alt={cover.alt} />
          ))}
          {Array.from({ length: emptySlots }, (_, index) => (
            <div key={`empty-${index}`} className="collection-card__empty" aria-hidden="true" />
          ))}
        </div>
        <Heading id={nameId} className="collection-card__name">
          {name}
        </Heading>
        {description ? <p className="collection-card__description">{description}</p> : null}
        <Link label="Ver colección" href={href} aria-label={`Ver colección ${name}`} />
        {showEdit && editHref ? (
          <AriaLink
            href={editHref}
            className="button collection-card__edit"
            data-variant="secondary"
            aria-label={`Editar Colección: ${name}`}
          >
            Editar Colección
          </AriaLink>
        ) : null}
      </Group>
    </article>
  );
}
