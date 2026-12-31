import { cx } from './cx';

export interface AvatarProps {
  src?: string | null;
  /** Nombre de la persona o del grupo. */
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Imagen local cuando no hay foto. */
  fallback?: string;
  /** Sin borde: pegado al canto de una fila o cabecera. */
  flush?: boolean;
  className?: string;
}

const sizes = { xs: 'size-6', sm: 'size-9', md: 'size-11', lg: 'size-[70px]', xl: 'size-[150px]' };

/** Retrato cuadrado de una persona o un grupo. */
export function Avatar({ src, name, size = 'md', fallback = '/assets/placeholder-avatar.png', flush, className }: AvatarProps) {
  return <img src={src || fallback} alt={name} className={cx('shrink-0 bg-well object-cover', !flush && 'rim-line', sizes[size], className)} />;
}
