import { Checkbox, type CheckboxProps } from 'react-aria-components';
import './AlbumSelector.css';

export interface AlbumSelectorProps
  extends Omit<
    CheckboxProps,
    | 'children'
    | 'className'
    | 'style'
    | 'name'
    | 'aria-label'
    | 'isDisabled'
    | 'isIndeterminate'
    | 'isInvalid'
    | 'isReadOnly'
    | 'isRequired'
    | 'validate'
    | 'validationBehavior'
  > {
  /** Nombre del álbum («Dirt»): primera línea y comienzo del nombre accesible. Figma: name */
  name: string;
  /** Artista del álbum («Alice In Chains»): segunda línea y final del nombre accesible. Figma: artist */
  artist: string;
  /** Dirección de la portada. Es decorativa (`alt=""`): el álbum ya se nombra con texto. En Figma es un marcador de posición (un degradado), sin propiedad. */
  coverSrc: string;
  /** Valor del álbum dentro de un `CheckboxGroup` (su id). Figma: sin propiedad. */
  value?: string;
  /** Marcado (controlado). Figma: state=selected */
  isSelected?: boolean;
  /** Marcado al empezar (no controlado). Figma: state=selected */
  defaultSelected?: boolean;
}

/**
 * Elige álbumes al crear o editar una colección. Se comporta como una casilla de verificación
 * con la portada como contenido. Agrupa varios en un `CheckboxGroup` con la etiqueta «Álbumes».
 */
export function AlbumSelector({ name, artist, coverSrc, ...props }: AlbumSelectorProps) {
  return (
    <Checkbox {...props} aria-label={`${name}, ${artist}`} className="album-selector">
      <img className="album-selector__cover" src={coverSrc} alt="" />
      <span className="album-selector__name">{name}</span>
      <span className="album-selector__artist">{artist}</span>
    </Checkbox>
  );
}
