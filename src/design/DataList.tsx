import type { ReactNode } from 'react';
import { cx } from './cx';

export interface DataListProps {
  items: { label: string; value: ReactNode }[];
  className?: string;
}

/** Claves y valores unidos por puntos, como un índice impreso en terminal. */
export function DataList({ items, className }: DataListProps) {
  return (
    <dl className={cx('grid grid-cols-[minmax(0,1fr)] gap-1.5', className)}>
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-baseline gap-2">
          <dt className="shrink-0 text-label uppercase text-fg-muted">{label}</dt>
          <span aria-hidden="true" className="leader" />
          <dd className="min-w-0 text-right text-data text-fg wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface StatGridProps {
  stats: { label: string; value: ReactNode }[];
  className?: string;
}

// La última plancha se estira hasta el final de su fila: no quedan huecos.
const fill = 'max-md:last:odd:col-span-2 md:[&:last-child:nth-child(3n+1)]:col-span-3 md:[&:last-child:nth-child(3n+2)]:col-span-2';

/** Las métricas de una película: planchas con juntas, dos columnas en móvil y tres desde 900px. */
export function StatGrid({ stats, className }: StatGridProps) {
  return (
    <dl className={cx('grid grid-cols-2 gap-0.5 bg-line rim-line md:grid-cols-3', className)}>
      {stats.map(({ label, value }) => (
        <div key={label} className={cx('flex min-w-0 flex-col justify-between gap-3 bg-plate p-3 sm:p-4', fill)}>
          <dt className="text-label uppercase text-fg-muted">{label}</dt>
          <dd className="text-name wrap-anywhere lg:text-heading">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
