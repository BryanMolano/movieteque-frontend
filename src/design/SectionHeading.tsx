import type { ReactNode } from 'react';
import { cx } from './cx';

export interface PageTitleProps {
  children: ReactNode;
  /** Mandos a la derecha: un botón secundario como mucho. */
  actions?: ReactNode;
  className?: string;
}

/** El título de la página, con el canto de bronce de la M. Uno por pantalla. */
export function PageTitle({ children, actions, className }: PageTitleProps) {
  return (
    <header className={cx('flex flex-wrap items-end justify-between gap-4 border-b-2 border-line pb-4', className)}>
      <h1 className="wide canto min-w-0 text-title uppercase">{children}</h1>
      {actions && <div className="flex gap-3">{actions}</div>}
    </header>
  );
}

export interface SectionHeadingProps {
  children: ReactNode;
  /** Cuántos elementos hay en la sección. */
  count?: number;
  className?: string;
}

/** Título de sección: la pestaña de un archivador, apoyada en su línea. */
export function SectionHeading({ children, count, className }: SectionHeadingProps) {
  return (
    <header className={cx('flex items-end justify-between gap-4 border-b-2 border-line', className)}>
      <h2 className="min-w-0 bg-edge py-2 pr-7 pl-4 text-heading text-balance uppercase text-on-edge cut-tr">{children}</h2>
      {count !== undefined && <span className="pb-2 text-data text-fg-muted">{String(count).padStart(2, '0')}</span>}
    </header>
  );
}
