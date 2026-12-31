import type { ReactNode } from 'react';
import { cx } from './cx';

export interface ChipProps {
  /** `neutral` clasifica, `ok` y `danger` informan de un estado, `solid` marca lo propio. */
  tone?: 'neutral' | 'solid' | 'ok' | 'danger' | 'score';
  /** Logo cuadrado a la izquierda: proveedores de streaming. La ficha crece a 44px. */
  logoSrc?: string;
  children: ReactNode;
  className?: string;
}

const tones = {
  neutral: 'rim-line text-fg-muted',
  solid: 'rim-edge bg-edge text-on-edge',
  ok: 'rim-ok text-ok',
  danger: 'rim-danger text-danger',
  score: 'rim-score text-score',
};

/** Un valor corto que clasifica: género, estado, rol, proveedor. No se pulsa. */
export function Chip({ tone = 'neutral', logoSrc, children, className }: ChipProps) {
  if (logoSrc)
    return (
      <span className={cx('inline-flex h-11 max-w-full items-stretch bg-plate text-label uppercase rim-line', className)}>
        <img src={logoSrc} alt="" className="aspect-square h-full shrink-0 border-r-2 border-line object-cover" />
        <span className="min-w-0 self-center truncate px-3">{children}</span>
      </span>
    );
  return <span className={cx('inline-flex min-h-7 max-w-full items-center px-2 text-label uppercase', tones[tone], className)}><span className="min-w-0">{children}</span></span>;
}
