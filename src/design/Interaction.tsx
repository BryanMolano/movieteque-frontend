import type { ReactNode } from 'react';
import { cx } from './cx';
import { Avatar } from './Avatar';
import { Rating, Star } from './Meter';

export interface InteractionCardProps {
  author: string;
  /** Aclaración bajo el nombre, como que ya no está en el grupo. */
  note?: string;
  avatarSrc?: string | null;
  /** Número correlativo dentro de la recomendación. */
  number?: number | null;
  /** Fecha ya formateada. */
  date: string;
  /** De 1 a 5, o `null`. */
  rating: number | null;
  /** Texto ya traducido: Vista, No vista, Omitida. */
  state: string;
  /** Texto ya traducido: Pública o Privada. */
  visibility: string;
  /** Es de quien está mirando: cabecera en bronce. */
  own?: boolean;
  onView?: () => void;
  /** Solo si es propia y la recomendación sigue activa. */
  onEdit?: () => void;
  onDelete?: () => void;
  labels?: { view: string; edit: string; delete: string };
}

/** Una interacción en la lista: quién, cuánto, cuándo y qué se puede hacer con ella. */
export function InteractionCard({ author, note, avatarSrc, number, date, rating, state, visibility, own, onView, onEdit, onDelete, labels = { view: 'Ver', edit: 'Editar', delete: 'Eliminar' } }: InteractionCardProps) {
  const cell = 'h-11 flex-1 px-2 text-label uppercase focus-in';
  return (
    <article className="@container min-w-0 bg-plate rim-line">
      <header className={cx('flex h-14 items-stretch border-b-2 border-line', own && 'bg-edge text-on-edge')}>
        <span className="shrink-0 border-r-2 border-line"><Avatar flush src={avatarSrc} name="" className="h-full w-11 @min-[300px]:w-14" /></span>
        <h3 className="line-clamp-2 min-w-0 flex-1 self-center px-2.5 text-body leading-tight font-bold @min-[300px]:px-3 @min-[300px]:text-name">{author}</h3>
        {rating !== null && (
          <span className="flex shrink-0 items-center gap-1.5 bg-score px-2 text-body leading-tight font-black text-on-signal @min-[300px]:px-3 @min-[300px]:text-name" aria-label={`${rating}/5`}><Star />{rating}</span>
        )}
      </header>
      <p className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-3 text-data">
        {note && <span className="w-full text-fg-muted">{note}</span>}
        <span className="text-fg-muted">#{number ?? '?'}</span><span>{date}</span><span>[ {state} ]</span><span>[ {visibility} ]</span>
      </p>
      <footer className="flex divide-x-2 divide-line border-t-2 border-line">
        <button type="button" onClick={onView} className={cx(cell, 'hover:reverse')}>{labels.view}</button>
        {onEdit && <button type="button" onClick={onEdit} className={cx(cell, 'hover:reverse')}>{labels.edit}</button>}
        {onDelete && <button type="button" onClick={onDelete} className={cx(cell, 'text-danger hover:bg-danger hover:text-on-signal')}>{labels.delete}</button>}
      </footer>
    </article>
  );
}

export interface ReviewTicketProps {
  /** Título de la película. */
  title: string;
  author: string;
  rating: number | null;
  /** Texto de la reseña. Si falta, se dice. */
  children?: ReactNode;
  /** Talón: estado, visibilidad y fechas. */
  data: { label: string; value: ReactNode }[];
  labels?: { by: string; noRating: string; noText: string };
}

/** La reseña impresa: un boleto de arena con su talón. Es lo único claro y cálido de la interfaz. */
export function ReviewTicket({ title, author, rating, children, data, labels = { by: 'Reseña de', noRating: 'Sin calificar', noText: 'No dejó ningún comentario' } }: ReviewTicketProps) {
  return (
    <div className="@container"><article className="ticket paper flex flex-col">
      <div className="flex flex-1 flex-col gap-4 px-6 pt-6 pb-7">
        <header className="pr-4">
          <p className="text-label uppercase text-fg-muted">{labels.by} {author}</p>
          <h3 className="wide mt-1 text-heading text-balance">{title}</h3>
        </header>
        {children ? <div className="max-w-[68ch] text-body whitespace-pre-wrap">{children}</div> : <p className="text-body text-fg-muted">{labels.noText}_</p>}
      </div>
      <footer className="ticket-stub flex flex-col justify-center gap-4 px-6 @form:flex-row @form:items-center @form:justify-between @form:gap-8">
        <div className="shrink-0">
          {rating === null ? <span className="text-label uppercase text-fg-muted">{labels.noRating}</span> : <Rating value={rating} size="lg" labels={{ rating: '', empty: labels.noRating }} />}
        </div>
        <dl className="grid min-w-0 gap-x-6 gap-y-1 @form:flex-1 @dialog:grid-cols-2">
          {data.map((d) => (
            <div key={d.label} className="flex min-w-0 items-baseline gap-2"><dt className="shrink-0 text-label uppercase text-fg-muted">{d.label}</dt><span aria-hidden="true" className="leader" /><dd className="min-w-0 truncate text-data">{d.value}</dd></div>
          ))}
        </dl>
      </footer>
    </article></div>
  );
}
