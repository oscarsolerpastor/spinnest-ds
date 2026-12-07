import { useId } from 'react';
import { Group } from 'react-aria-components';
import { Button } from '../Button';
import { Icon } from '../Icon';
import './UserCard.css';

export interface UserCardProps {
  /** Nombre de usuario: encabezado de la tarjeta y parte del nombre de cada acción. Figma: username */
  username: string;
  /** Recuento de álbumes y colecciones, ya redactado («3 álbumes y 2 colecciones»). Figma: summary */
  summary: string;
  /** Ya sigues a esta persona: el botón pasa a `secondary` y dice «Dejar de seguir». Figma: isFollowing */
  isFollowing?: boolean;
  /**
   * Dirección de la foto de perfil. Es decorativa (el nombre está al lado), así que no lleva texto alternativo.
   * Sin valor, se muestra un círculo vacío. En Figma es un marcador de posición (un degradado), sin propiedad.
   */
  avatarSrc?: string;
  /** Se llama al pulsar «Seguir» o «Dejar de seguir». Quien usa la tarjeta cambia `isFollowing`. */
  onFollowPress?: () => void;
  /** Se llama al pulsar «Enviar mensaje». */
  onMessagePress?: () => void;
  /** Nivel del encabezado del nombre, según la página donde va la tarjeta. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** Presenta a una persona de la comunidad: avatar, nombre, recuento de álbumes y colecciones, y las acciones de seguir y enviar mensaje. */
export function UserCard({
  username,
  summary,
  isFollowing = false,
  avatarSrc,
  onFollowPress,
  onMessagePress,
  headingLevel = 3,
}: UserCardProps) {
  const nameId = useId();
  const Heading = `h${headingLevel}` as const;
  const followLabel = isFollowing ? 'Dejar de seguir' : 'Seguir';

  return (
    <article className="user-card" aria-labelledby={nameId}>
      <Group role="presentation" className="user-card__surface">
        {avatarSrc ? (
          <img className="user-card__avatar" src={avatarSrc} alt="" />
        ) : (
          <div className="user-card__avatar user-card__avatar--empty" aria-hidden="true" />
        )}
        <Heading id={nameId} className="user-card__username">
          {username}
        </Heading>
        <p className="user-card__summary">{summary}</p>
        {/* El texto cambia al seguir, así que no lleva aria-pressed (APG Button: un conmutador no cambia de texto). */}
        <Button
          label={followLabel}
          variant={isFollowing ? 'secondary' : 'primary'}
          aria-label={`${followLabel} a ${username}`}
          onPress={onFollowPress}
        />
        <Button
          label="Enviar mensaje"
          variant="ghost"
          showIcon
          icon={<Icon.Mail />}
          aria-label={`Enviar mensaje a ${username}`}
          onPress={onMessagePress}
        />
      </Group>
    </article>
  );
}
