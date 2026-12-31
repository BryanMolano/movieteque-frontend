import { cx } from './cx';
import { follow } from './follow';
import { Meter } from './Meter';

export interface GroupCardProps {
  name: string;
  imageSrc?: string | null;
  /** Texto ya traducido: Privado o Público. */
  type: string;
  members: number;
  /** Fecha ya formateada. */
  created: string;
  labels?: { type: string; members: string; created: string };
  href?: string;
  onSelect?: () => void;
}

/** Un grupo en el dashboard. Toda la tarjeta es un enlace y se hunde al pulsarla. */
export function GroupCard({ name, imageSrc, type, members, created, labels = { type: 'Tipo', members: 'Usr', created: 'Cre' }, href = '#', onSelect }: GroupCardProps) {
  const data = [[labels.type, type], [labels.members, members], [labels.created, created]] as const;
  return (
    <a href={href} onClick={follow(onSelect)}
      className="group flex min-h-32 bg-plate cut-tr rim-line raise press hover:rim-light hover:bg-plate-hover">
      <span className="relative w-24 shrink-0 border-r-2 border-line bg-ground group-hover:border-light sm:w-28">
        <img src={imageSrc || '/assets/placeholder-group.png'} alt="" className="absolute inset-0 size-full object-cover" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
        <span className="line-clamp-2 pr-2 text-name uppercase sm:pr-4">{name}</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-data">
          {data.map(([k, v]) => (
            <span key={k} className="whitespace-nowrap"><span className="text-fg-muted">{k} </span>{v}</span>
          ))}
        </span>
      </span>
    </a>
  );
}

export interface PosterCardProps {
  title: string;
  posterSrc?: string | null;
  /** De 1 a 10. */
  priority?: number;
  /** Fecha ya formateada. */
  date?: string;
  /** Se lee en voz alta con el medidor. */
  priorityLabel?: string;
  /** En gris hasta pasar el cursor: una recomendación inactiva. */
  muted?: boolean;
  href?: string;
  onSelect?: () => void;
}

/** Una recomendación en la fila de una persona: póster, medidor de prioridad, título y fecha. */
export function PosterCard({ title, posterSrc, priority, date, priorityLabel = 'Prioridad', muted, href = '#', onSelect }: PosterCardProps) {
  return (
    <a href={href} onClick={follow(onSelect)} className="group block w-[140px] shrink-0 snap-start focus-in">
      <span className="block bg-plate rim-line raise press group-hover:rim-light">
        <img src={posterSrc || '/assets/placeholder-movie.png'} alt="" className={cx('block aspect-2/3 w-full object-cover', muted && 'opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0')} />
        {priority !== undefined && (
          <span className="block border-t-2 border-line bg-well p-1.5 group-hover:border-light">
            <Meter value={priority} max={10} label={`${priorityLabel} ${priority}/10`} size="sm" />
          </span>
        )}
      </span>
      <span className="mt-3 line-clamp-2 min-h-[2.7em] text-data font-bold leading-[1.35] group-hover:underline">{title}</span>
      <span className="mt-1 flex items-baseline justify-between gap-2 text-label">
        {priority !== undefined && <span className="text-score">P{priority}</span>}
        <span className="font-medium text-fg-muted">{date}</span>
      </span>
    </a>
  );
}

export interface CreditCardProps {
  name: string;
  /** Personaje o cargo. */
  role: string;
  photoSrc?: string | null;
}

/** Una persona del elenco o del equipo. No es un enlace: no lleva sombra. */
export function CreditCard({ name, role, photoSrc }: CreditCardProps) {
  return (
    <figure className="w-[140px] shrink-0 snap-start bg-plate rim-line">
      <img src={photoSrc || '/assets/placeholder-avatar.png'} alt="" loading="lazy" className="block aspect-2/3 w-full object-cover" />
      <figcaption className="border-t-2 border-line p-2">
        <span className="line-clamp-2 text-data font-bold leading-[1.35]">{name}</span>
        <span className="mt-0.5 line-clamp-2 text-data leading-[1.35] text-fg-muted">{role}</span>
      </figcaption>
    </figure>
  );
}
