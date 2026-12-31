import type { ReactNode } from 'react';
import { cx } from './cx';
import { follow } from './follow';
import { Avatar } from './Avatar';
import { Tooltip } from './Feedback';

export interface MovieRowProps {
  title: string;
  originalTitle?: string;
  year?: string;
  posterSrc?: string | null;
  labels?: { aka: string; year: string };
  href?: string;
  onSelect?: () => void;
}

/** Un resultado del buscador de películas. La fila entera es el enlace y se invierte bajo el cursor. */
export function MovieRow({ title, originalTitle, year, posterSrc, labels = { aka: 'AKA', year: 'Año' }, href = '#', onSelect }: MovieRowProps) {
  return (
    <a href={href} onClick={follow(onSelect)}
      className="flex min-h-[135px] items-stretch bg-plate rim-line hover:rim-light hover:reverse focus-in">
      <img src={posterSrc || '/assets/placeholder-movie.png'} alt="" className="h-[135px] w-[90px] shrink-0 object-cover" />
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 border-l-2 border-line px-4 py-3 max-sm:px-2.5">
        <span className="line-clamp-2 text-name">{title}</span>
        {originalTitle && originalTitle !== title && (
          <span className="line-clamp-2 text-data text-fg-muted">{labels.aka} {originalTitle}</span>
        )}
        {year && <span className="text-data"><span className="text-fg-muted">{labels.year} </span>{year}</span>}
      </span>
      <span aria-hidden="true" className="grid w-11 shrink-0 place-items-center border-l-2 border-line text-heading md:w-14">&gt;</span>
    </a>
  );
}

export interface PersonRowProps {
  name: string;
  /** Usuario entre corchetes, si el nombre es un apodo. */
  handle?: string;
  avatarSrc?: string | null;
  /** Imagen de respaldo: persona o grupo. */
  fallback?: string;
  /** Resalta al administrador. */
  strong?: boolean;
  /** Celdas de acción a la derecha. */
  children?: ReactNode;
}

/** Una persona o un grupo en una lista: retrato, nombre y sus mandos pegados a la derecha. */
export function PersonRow({ name, handle, avatarSrc, fallback, strong, children }: PersonRowProps) {
  return (
    <li className="flex min-h-14 items-stretch bg-plate">
      <span className="relative w-14 shrink-0 border-r-2 border-line"><Avatar flush src={avatarSrc} name="" fallback={fallback} className="absolute inset-0 size-full" /></span>
      <span className="flex min-w-0 flex-1 flex-col justify-center py-1.5 pr-1.5 pl-3">
        <span className={cx('line-clamp-2 text-body leading-tight', strong && 'font-bold')}>{name}</span>
        {handle && <span className="truncate text-data leading-tight text-fg-muted">{handle}</span>}
      </span>
      {children && <span className="flex shrink-0 items-stretch divide-x-2 divide-line border-l-2 border-line">{children}</span>}
    </li>
  );
}

export interface RowActionProps {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  tone?: 'default' | 'danger';
  onSelect?: () => void;
  children: ReactNode;
}

/** Celda de acción de una fila. Si `label` dice más que lo escrito, sale como explicación al pasar el cursor. */
export function RowAction({ label, pressed, disabled, tone = 'default', onSelect, children }: RowActionProps) {
  const button = (
    <button type="button" aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onSelect}
      className={cx('min-w-9 px-2 text-label uppercase focus-in pointer-coarse:min-w-11',
        pressed ? 'reverse' : tone === 'danger' ? 'text-danger enabled:hover:bg-danger enabled:hover:text-on-signal' : 'text-fg enabled:hover:reverse',
        !pressed && 'off')}>
      {children}
    </button>
  );
  return children === label ? button : <Tooltip label={label} className="items-stretch">{button}</Tooltip>;
}

export interface RowListProps {
  /** Dentro de un panel `flush`: solo lleva la junta que cierra la lista. */
  flush?: boolean;
  children: ReactNode;
  className?: string;
}

/** Lista de filas con juntas de 2px: un bloque, no una pila de cajas sueltas. */
export function RowList({ flush, children, className }: RowListProps) {
  return <ul className={cx('min-w-0 divide-y-2 divide-line', flush ? 'border-b-2 border-line' : 'rim-line', className)}>{children}</ul>;
}
