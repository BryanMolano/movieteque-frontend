import { cx } from './cx';

export interface SegmentedOption<T extends string = string> { value: T; label: string; disabled?: boolean }

export interface SegmentedProps<T extends string = string> {
  /** Qué se está eligiendo. Se lee en voz alta, no se ve. */
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  size?: 'sm' | 'md';
  /** Reparte el ancho entre las opciones. */
  block?: boolean;
  /** Sin borde propio: ya vive dentro de una barra o cabecera. */
  flush?: boolean;
  className?: string;
}

/** Dos a cuatro opciones excluyentes. La elegida va en vídeo inverso. */
export function Segmented<T extends string>({ label, options, value, onChange, size = 'md', block, flush, className }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx('divide-x-2 divide-line', !flush && 'rim-line', block ? 'flex w-full' : 'inline-flex', className)}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} disabled={o.disabled} onClick={() => onChange?.(o.value)}
          className={cx('min-w-0 truncate bg-ground uppercase text-fg-muted hover:bg-plate-hover hover:text-fg aria-pressed:reverse focus-in off disabled:pointer-events-none',
            size === 'sm' ? 'h-8 text-label pointer-coarse:h-11' : 'h-11 text-button', block ? 'flex-1 basis-0 px-0.5' : size === 'sm' ? 'px-3' : 'px-5')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface ToggleProps {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  onLabel?: string;
  offLabel?: string;
}

/** Interruptor ON/OFF. Dice su estado con palabra, posición y color. */
export function Toggle({ label, checked, onChange, disabled, onLabel = 'ON', offLabel = 'OFF' }: ToggleProps) {
  const cell = 'grid w-12 place-items-center text-label';
  const off = 'bg-ground dither-25 [--dither:var(--petrol-600)]';
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange?.(!checked)}
      className="group flex min-h-11 w-full items-center justify-between gap-4 text-left disabled:text-fg-muted">
      <span className="text-label uppercase">{label}</span>
      <span aria-hidden="true" className="flex h-8 divide-x-2 divide-line rim-line">
        <span className={cx(cell, disabled ? off : checked ? 'bg-ground text-fg-muted' : 'bg-light text-on-light')}>{offLabel}</span>
        <span className={cx(cell, disabled ? off : checked ? 'bg-ok text-on-signal' : 'bg-ground text-fg-muted')}>{onLabel}</span>
      </span>
    </button>
  );
}
