import type { ReactNode } from 'react';
import { cx } from './cx';

export interface PanelProps {
  title?: ReactNode;
  /** Contador o dato corto a la derecha del título. */
  meta?: ReactNode;
  /** Mandos bajo la cabecera, pegados a ella. */
  toolbar?: ReactNode;
  footer?: ReactNode;
  /** El cuerpo hace scroll y la cabecera se queda. */
  scroll?: boolean;
  /** Fondo hundido: chat y listas largas. */
  sunken?: boolean;
  /** Quita el relleno del cuerpo y separa a sus hijos con juntas de 2px. */
  flush?: boolean;
  /** Chaflán en las esquinas de afuera del conjunto: `left` en la primera columna, `right` en la última, `both` si está solo. */
  cut?: 'left' | 'right' | 'both';
  as?: 'section' | 'aside' | 'div';
  className?: string;
  children?: ReactNode;
}

const cuts = { left: 'cut-tl', right: 'cut-tr', both: 'cut-t' };

/** Una plancha grande con cabecera. No lleva sombra: informa, no se pulsa. */
export function Panel({ title, meta, toolbar, footer, scroll, sunken, flush, cut, as: Tag = 'section', className, children }: PanelProps) {
  return (
    <Tag className={cx('flex min-h-0 min-w-0 flex-col bg-ground rim-line', cut && 'cut-lg', cut && cuts[cut], className)}>
      {title && (
        <header className="flex min-h-14 shrink-0 items-center justify-between gap-4 border-b-2 border-line bg-edge px-4 py-2 text-on-edge">
          <h2 className="wide min-w-0 text-heading text-balance uppercase">{title}</h2>
          {meta && <span className="shrink-0 text-data">{meta}</span>}
        </header>
      )}
      {toolbar && <div className="shrink-0 border-b-2 border-line">{toolbar}</div>}
      <div className={cx('min-h-0 min-w-0 flex-1', scroll && 'overflow-y-auto', sunken && 'bg-well', flush ? 'divide-y-2 divide-line' : 'p-4')}>{children}</div>
      {footer && <footer className="shrink-0 border-t-2 border-line">{footer}</footer>}
    </Tag>
  );
}
