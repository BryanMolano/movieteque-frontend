import type { ReactNode } from 'react';
import { Avatar } from './Avatar';
import { Segmented } from './Segmented';

export interface RecommendationShelfProps {
  /** Quién recomendó. */
  name: string;
  /** Aclaración bajo el nombre, como que ya no está en el grupo. */
  note?: string;
  avatarSrc?: string | null;
  sort: 'priority' | 'recent';
  onSortChange?: (sort: 'priority' | 'recent') => void;
  labels?: { sort: string; priority: string; recent: string };
  /** Tarjetas `PosterCard`. */
  children: ReactNode;
}

/** El estante de una persona: su franja con el orden y una fila hundida de pósters que se desliza. */
export function RecommendationShelf({ name, note, avatarSrc, sort, onSortChange, labels = { sort: 'Orden', priority: 'Prioridad', recent: 'Recientes' }, children }: RecommendationShelfProps) {
  return (
    <section className="@container min-w-0 bg-well">
      <header className="flex min-h-14 flex-wrap items-stretch border-b-2 border-line bg-plate @form:flex-nowrap">
        <span className="relative min-h-14 w-14 shrink-0 border-r-2 border-line"><Avatar flush src={avatarSrc} name="" className="absolute inset-0 size-full" /></span>
        <div className="min-w-0 flex-1 self-center px-2.5 py-1 @min-[260px]:px-4">
          <h3 className="line-clamp-2 text-name uppercase @min-[260px]:text-heading">{name}</h3>
          {note && <p className="text-data text-fg-muted">{note}</p>}
        </div>
        <Segmented label={labels.sort} size="sm" flush value={sort} onChange={onSortChange}
          options={[{ value: 'priority', label: labels.priority }, { value: 'recent', label: labels.recent }]}
          className="w-full border-t-2 border-line [&>button]:flex-1 [&>button]:px-0.5 @form:w-auto @form:border-t-0 @form:border-l-2 @form:[&>button]:h-full @form:[&>button]:flex-none @form:[&>button]:px-3" />
      </header>
      <div className="flex snap-x scroll-px-4 gap-4 overflow-x-auto p-4 pb-5">{children}</div>
    </section>
  );
}
