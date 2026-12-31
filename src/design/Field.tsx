import type { ComponentProps, ReactNode } from 'react';
import { useCallback, useId } from 'react';
import { cx } from './cx';
import { Meter } from './Meter';
import { Segmented, type SegmentedOption } from './Segmented';

interface FieldFrame {
  label: string;
  /** Ayuda corta bajo el campo. */
  hint?: ReactNode;
  /** Reemplaza a la ayuda y pinta el borde de coral. */
  error?: string;
  /** Dato a la derecha de la etiqueta: contador, «opcional». */
  meta?: ReactNode;
}

/** Etiqueta, control y ayuda. Sin `id` el control se nombra solo: grupos de opciones y archivos. */
function Frame({ id, label, hint, error, meta, children }: FieldFrame & { id?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        {id ? <label htmlFor={id} className="text-label leading-5 uppercase">{label}</label> : <span aria-hidden="true" className="text-label leading-5 uppercase">{label}</span>}
        {meta && <span className="text-data leading-5 text-fg-muted">{meta}</span>}
      </div>
      {children}
      {(error || hint) && (
        <p id={id && `${id}-msg`} role={error ? 'alert' : undefined} className={cx('text-data', error ? 'font-bold text-danger' : 'text-fg-muted')}>
          {error ? `! ${error}` : hint}
        </p>
      )}
    </div>
  );
}

const box = (error?: string) =>
  cx('group flex min-w-0 bg-well has-focus-visible:outline-3 has-focus-visible:outline-focus has-disabled:bg-ground has-disabled:dither-25 has-disabled:[--dither:var(--petrol-600)]',
    error ? 'rim-danger' : 'rim-line hover:rim-line-strong has-focus-visible:rim-line-strong');
const control = 'min-w-0 flex-1 bg-transparent px-3 text-body text-fg caret-focus outline-none placeholder:text-fg-muted disabled:text-fg-muted';

export interface TextInputProps extends Omit<ComponentProps<'input'>, 'size' | 'prefix'>, FieldFrame {
  /** Signo en su propia celda. `>` en buscadores y chat. */
  prefix?: string;
  size?: 'md' | 'lg';
}

/** Una línea de texto. El cursor ámbar es de quien escribe. */
export function TextInput({ label, hint, error, meta, prefix, size = 'md', id, className, ...rest }: TextInputProps) {
  const auto = useId();
  const key = id ?? auto;
  return (
    <Frame {...{ id: key, label, hint, error, meta }}>
      <span className={cx(box(error), size === 'lg' ? 'h-14' : 'h-11', className)}>
        {prefix && <span aria-hidden="true" className={cx('grid shrink-0 place-items-center border-r-2 border-line bg-plate font-black group-focus-within:reverse', size === 'lg' ? 'w-14 text-heading' : 'w-11')}>{prefix}</span>}
        <input id={key} {...rest} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${key}-msg` : undefined} className={cx(control, size === 'lg' && 'px-4 text-name font-medium')} />
      </span>
    </Frame>
  );
}

export interface TextAreaProps extends ComponentProps<'textarea'>, FieldFrame {}

/** Texto largo. Con `maxLength` y `value` muestra cuánto queda. */
export function TextArea({ label, hint, error, meta, id, className, rows = 4, ...rest }: TextAreaProps) {
  const auto = useId();
  const key = id ?? auto;
  const count = rest.maxLength && typeof rest.value === 'string' ? `${rest.value.length}/${rest.maxLength}` : undefined;
  return (
    <Frame {...{ id: key, label, hint, error, meta: meta ?? count }}>
      <span className={cx(box(error), className)}>
        <textarea id={key} rows={rows} {...rest} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${key}-msg` : undefined} className={cx(control, 'resize-y py-3')} />
      </span>
    </Frame>
  );
}

export interface SelectInputProps extends ComponentProps<'select'>, FieldFrame {
  options: { value: string; label: string }[];
}

/** Lista desplegable nativa: el teclado y el móvil la abren como saben. */
export function SelectInput({ label, hint, error, meta, options, id, className, ...rest }: SelectInputProps) {
  const auto = useId();
  const key = id ?? auto;
  return (
    <Frame {...{ id: key, label, hint, error, meta }}>
      <span className={cx(box(error), 'relative h-11', className)}>
        <select id={key} {...rest} aria-invalid={error ? true : undefined} className={cx(control, 'appearance-none pr-12 [&>option]:bg-ground [&>option]:text-fg')}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 grid w-11 place-items-center border-l-2 border-line bg-plate font-black group-focus-within:reverse">
          <span className="rotate-90">&gt;</span>
        </span>
      </span>
    </Frame>
  );
}

export interface MeterInputProps extends FieldFrame {
  /** De 1 a `max`. */
  value: number;
  max?: number;
  onChange?: (value: number) => void;
}

/** Elegir un nivel pulsando su plancha. Un solo gesto, sin abrir una lista. */
export function MeterInput({ label, hint, error, meta, value, max = 10, onChange }: MeterInputProps) {
  const id = useId();
  return (
    <Frame {...{ label, hint, error, meta: meta ?? `${value}/${max}` }}>
      <div role="radiogroup" aria-label={label} className="flex gap-0.5 bg-line rim-line">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <label key={n} className={cx('relative grid h-11 min-w-0 flex-1 cursor-pointer place-items-center text-label has-focus-visible:z-1 has-focus-visible:outline-3 has-focus-visible:outline-focus',
            n > value ? 'bg-well text-fg-muted hover:bg-plate-hover hover:text-fg' : 'bg-score text-on-signal hover:bg-light', n === value && 'text-name font-black')}>
            <input type="radio" name={id} value={n} checked={n === value} onChange={() => onChange?.(n)} className="sr-only" />
            {n}
          </label>
        ))}
      </div>
    </Frame>
  );
}

export interface ChoiceInputProps<T extends string = string> extends FieldFrame {
  /** De dos a cuatro. Con más, usa `SelectInput`. */
  options: SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
}

/** Elegir una opción con todas a la vista. `hint` puede explicar la que está elegida. */
export function ChoiceInput<T extends string>({ label, hint, error, meta, options, value, onChange }: ChoiceInputProps<T>) {
  return <Frame {...{ label, hint, error, meta }}><Segmented label={label} options={options} value={value} onChange={onChange} block /></Frame>;
}

export interface RatingInputProps extends FieldFrame {
  /** El texto tal como se escribe: admite dos decimales. */
  value: string;
  onChange?: (value: string) => void;
}

/** Calificar de 1 a 5 con decimales: se escribe el número y el medidor lo dibuja al lado. */
export function RatingInput({ label, hint, error, meta, value, onChange }: RatingInputProps) {
  const id = useId();
  const n = Number(value) || 0;
  return (
    <Frame {...{ id, label, hint, error, meta }}>
      <span className={cx(box(error), 'h-14 items-stretch')}>
        <input id={id} type="number" inputMode="decimal" min={1} max={5} step={0.01} value={value} onChange={(e) => onChange?.(e.target.value)} placeholder="—"
          className="wide w-32 shrink-0 bg-transparent px-3 text-title text-score caret-focus outline-none [appearance:textfield] placeholder:text-fg-muted [&::-webkit-inner-spin-button]:appearance-none" />
        <span className="flex flex-1 items-center border-l-2 border-line px-4"><Meter value={Math.min(5, n)} max={5} label={`${label} ${n}/5`} /></span>
      </span>
    </Frame>
  );
}

export interface FileInputProps extends Omit<ComponentProps<'input'>, 'type' | 'size'>, FieldFrame {
  buttonLabel?: string;
  /** La imagen elegida: se ven su nombre y su vista previa antes de subirla. */
  file?: File | null;
  /** La imagen que ya estaba puesta. */
  previewSrc?: string | null;
  emptyLabel?: string;
}

/** Elegir una imagen: vista previa, botón y nombre del archivo en un solo bloque. */
export function FileInput({ label, hint, error, meta, buttonLabel = 'Seleccionar imagen', file, previewSrc, emptyLabel = 'Ningún archivo', id, ...rest }: FileInputProps) {
  const auto = useId();
  const key = id ?? auto;
  const showFile = useCallback((image: HTMLImageElement | null) => {
    if (!image || !file) return;
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <Frame {...{ label, hint, error, meta }}>
      <span className={cx(box(error), 'min-h-14 items-stretch')}>
        {file || previewSrc ? <img key={file ? 'new' : 'current'} ref={showFile} src={file ? undefined : previewSrc ?? undefined} alt="" className="size-14 shrink-0 border-r-2 border-line object-cover" /> : <span aria-hidden="true" className="size-14 shrink-0 border-r-2 border-line dither-25 [--dither:var(--petrol-500)]" />}
        <label htmlFor={key} className="flex min-w-0 flex-1 flex-col justify-center bg-plate px-3 py-1.5 hover:reverse">
          <span className="text-button uppercase">{buttonLabel}</span>
          <span className="truncate text-data text-fg-muted">{file?.name || emptyLabel}</span>
        </label>
        <input id={key} type="file" accept="image/*" {...rest} aria-label={`${label}: ${buttonLabel}`} className="sr-only" />
      </span>
    </Frame>
  );
}

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> { children: ReactNode }

/** Casilla escrita: `[ ]` o `[x]`. El texto entero es pulsable y puede llevar enlaces. */
export function Checkbox({ children, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx('group -mx-2 flex min-h-11 cursor-pointer items-start gap-3 px-2 py-2 text-data has-focus-visible:outline-3 has-focus-visible:outline-focus', className)}>
      <input type="checkbox" {...rest} className="peer sr-only" />
      <span aria-hidden="true" className="shrink-0 text-name leading-[1.25] font-black whitespace-pre before:content-['[_]'] before:text-fg-muted group-has-checked:before:content-['[x]'] group-has-checked:before:text-fg" />
      <span className="pt-0.5">{children}</span>
    </label>
  );
}
