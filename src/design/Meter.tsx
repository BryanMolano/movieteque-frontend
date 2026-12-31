import { cx } from './cx';

export interface MeterProps {
  value: number;
  max: number;
  /** Qué mide. Se lee en voz alta. */
  label: string;
  tone?: 'score' | 'fg' | 'ok';
  size?: 'sm' | 'md';
  className?: string;
}

/** Una fila de planchas con juntas. Admite decimales: la última plancha se llena en parte. */
export function Meter({ value, max, label, tone = 'score', size = 'md', className }: MeterProps) {
  const fill = { score: 'bg-score', fg: 'bg-fg', ok: 'bg-ok' }[tone];
  return (
    <span role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
      className={cx('flex w-full gap-0.5', size === 'sm' ? 'h-1.5' : 'h-3', className)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className="flex-1 bg-line/40">
          <span className={cx('block h-full', fill)} style={{ width: `${Math.min(1, Math.max(0, value - i)) * 100}%` }} />
        </span>
      ))}
    </span>
  );
}

/** Estrella tallada: el único dibujo del sistema que no sale de la tipografía. */
export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cx('inline-block size-[0.9em] shrink-0 fill-current', className)}>
      <path d="M8 0 10 5.5 16 6 11.5 9.8 13 16 8 12.6 3 16 4.5 9.8 0 6 6 5.5Z" />
    </svg>
  );
}

export interface RatingProps {
  /** De 1 a 5, con hasta dos decimales. `null` si la persona no calificó. */
  value: number | null;
  size?: 'sm' | 'lg';
  labels?: { rating: string; empty: string };
}

/** La calificación de una persona. En `lg` la cifra manda y el medidor la dibuja. */
export function Rating({ value, size = 'sm', labels = { rating: 'Calificación', empty: 'Sin calificar' } }: RatingProps) {
  if (value === null) return <span className="text-label uppercase text-fg-muted">{labels.empty}</span>;
  if (size === 'sm')
    return (
      <span className="inline-flex h-7 items-center gap-1.5 bg-score px-2 text-button font-black text-on-signal">
        <Star /> {value}
      </span>
    );
  return (
    <span className="inline-grid w-40 gap-2">
      <span className="flex items-baseline gap-2">
        <span className="wide text-figure text-score">{value}</span>
        <span className="text-data text-fg-muted">/ 5</span>
      </span>
      <Meter value={value} max={5} label={`${labels.rating} ${value}/5`} />
    </span>
  );
}

export interface PriorityProps {
  /** De 1 a 10. */
  value: number;
  /** Añade el medidor de diez planchas. */
  withMeter?: boolean;
  /** Se lee en voz alta. */
  label?: string;
  className?: string;
}

/** La prioridad con la que alguien recomendó. Se lee como nivel, no como nota. */
export function Priority({ value, withMeter, label = 'Prioridad', className }: PriorityProps) {
  return (
    <span className={cx('inline-flex items-center gap-3 text-score', withMeter && 'flex w-full', className)}>
      <span className="text-button font-black">P{value}</span>
      {withMeter && <Meter value={value} max={10} label={`${label} ${value}/10`} size="sm" />}
    </span>
  );
}
