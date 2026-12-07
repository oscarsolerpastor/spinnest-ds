import { useId } from 'react';
import { Group } from 'react-aria-components';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Link } from '../Link';
import './AlbumCard.css';

export interface AlbumCardProps {
  /** Nombre del álbum: encabezado de la tarjeta, `alt` de la portada y parte del nombre de cada acción. Figma: title */
  title: string;
  /** Artista del álbum, sin la etiqueta («Alice In Chains»): la tarjeta escribe «Artista:». Figma: artist */
  artist: string;
  /** El álbum está en tu colección: el botón pasa a «Eliminar de mis álbumes» (`secondary`). Figma: isAdded */
  isAdded?: boolean;
  /** Muestra el botón de wishlist. Ocúltalo si el álbum ya está en tu colección. Figma: showWishlist */
  showWishlist?: boolean;
  /** Dirección de la portada del álbum. En Figma es un marcador de posición (un degradado), sin propiedad. */
  coverSrc: string;
  /** Página de detalle del álbum, destino de «Ver detalles». Sustituye al enlace de ejemplo de Figma. */
  href: string;
  /** Año de publicación. Sustituye al texto fijo «Año» de Figma; sin valor, la fila no se muestra. */
  year?: string;
  /** Género. Sustituye al texto fijo «Género» de Figma; sin valor, la fila no se muestra. */
  genre?: string;
  /** Discográfica. Sustituye al texto fijo «Discográfica» de Figma; sin valor, la fila no se muestra. */
  label?: string;
  /** Nivel del encabezado del título, según la página donde va la tarjeta. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Se llama al pulsar el botón de colección (añadir o eliminar, según `isAdded`). */
  onCollectionPress?: () => void;
  /** Se llama al pulsar «Añadir a mi wishlist». */
  onWishlistPress?: () => void;
}

/** Muestra un álbum en una lista: portada, metadatos, enlace al detalle y las acciones de colección y wishlist. */
export function AlbumCard({
  title,
  artist,
  isAdded = false,
  showWishlist = true,
  coverSrc,
  href,
  year,
  genre,
  label,
  headingLevel = 3,
  onCollectionPress,
  onWishlistPress,
}: AlbumCardProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const collectionLabel = isAdded ? 'Eliminar de mis álbumes' : 'Añadir a mis álbumes';
  const metadata = [
    ['Artista', artist],
    ['Año', year],
    ['Género', genre],
    ['Discográfica', label],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <article className="album-card" aria-labelledby={titleId}>
      <Group role="presentation" className="album-card__surface">
        <img className="album-card__cover" src={coverSrc} alt={title} />
        <Heading id={titleId} className="album-card__title">
          {title}
        </Heading>
        <dl className="album-card__metadata">
          {metadata.map(([term, value]) => (
            <div key={term} className="album-card__metadata-row">
              <dt>{term}:</dt> <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="album-card__actions">
          <Link label="Ver detalles" href={href} aria-label={`Ver detalles de ${title}`} />
          <Button
            label={collectionLabel}
            variant={isAdded ? 'secondary' : 'primary'}
            aria-label={`${collectionLabel}: ${title}`}
            onPress={onCollectionPress}
          />
          {showWishlist ? (
            <Button
              label="Añadir a mi wishlist"
              variant="ghost"
              showIcon
              icon={<Icon.Heart />}
              aria-label={`Añadir a mi wishlist: ${title}`}
              onPress={onWishlistPress}
            />
          ) : null}
        </div>
      </Group>
    </article>
  );
}
