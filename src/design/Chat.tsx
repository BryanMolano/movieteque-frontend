import { useRef, type FormEvent, type ReactNode } from 'react';
import { cx } from './cx';
import { Avatar } from './Avatar';

export interface ChatMessageProps {
  author: string;
  /** Aclaración junto al nombre, como que ya no está en el grupo. */
  note?: string;
  /** Hora ya formateada. */
  time: string;
  avatarSrc?: string | null;
  /** Lo escribió quien está mirando: a la derecha y en bronce. */
  own?: boolean;
  children: ReactNode;
}

/** Un mensaje. Los demás a la izquierda en petróleo; los propios a la derecha en bronce. */
export function ChatMessage({ author, note, time, avatarSrc, own, children }: ChatMessageProps) {
  return (
    <article className={cx('flex min-w-0 gap-3', own && 'flex-row-reverse')}>
      <Avatar src={avatarSrc} name="" size="sm" className={cx('mt-6', own && 'rim-bronze')} />
      <div className={cx('flex min-w-0 flex-1 flex-col gap-1', own ? 'items-end' : 'items-start')}>
        <p className={cx('flex max-w-full flex-wrap items-baseline gap-x-2 text-data', own && 'justify-end')}>
          <span className="max-w-full truncate font-bold">{author}</span>
          {note && <span className="text-fg-muted">({note})</span>}
          <time className="shrink-0 text-fg-muted">{time}</time>
        </p>
        <div className={cx('max-w-full px-3 py-2 text-body whitespace-pre-wrap md:max-w-[88%]', own ? 'rim-bronze bg-edge text-on-edge' : 'rim-line bg-plate')}>{children}</div>
      </div>
    </article>
  );
}

export interface ChatDividerProps { children: ReactNode }

/** Corte de día en el chat. */
export function ChatDivider({ children }: ChatDividerProps) {
  return (
    <p className="flex items-center gap-3 text-label uppercase text-fg-muted before:h-0.5 before:flex-1 before:bg-petrol-500 after:h-0.5 after:flex-1 after:bg-petrol-500">{children}</p>
  );
}

export interface ChatComposerProps {
  value: string;
  onChange?: (value: string) => void;
  onSend?: () => void;
  placeholder?: string;
  sendLabel?: string;
  disabled?: boolean;
}

/** La línea de comandos del chat, pegada al pie del panel. */
export function ChatComposer({ value, onChange, onSend, placeholder = 'Escribe un mensaje', sendLabel = 'Enviar', disabled }: ChatComposerProps) {
  const field = useRef<HTMLInputElement>(null);
  const submit = (e: FormEvent) => { e.preventDefault(); if (value.trim()) onSend?.(); field.current?.focus(); };
  return (
    <form onSubmit={submit} className="group flex h-14 items-stretch bg-well has-[input:focus-visible]:outline-3 has-[input:focus-visible]:-outline-offset-3 has-[input:focus-visible]:outline-focus">
      <span aria-hidden="true" className="grid w-11 shrink-0 place-items-center border-r-2 border-line bg-plate font-black group-has-[input:focus]:reverse">&gt;</span>
      <input ref={field} aria-label={placeholder} placeholder={`${placeholder}_`} value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.value)}
        className="min-w-0 flex-1 bg-transparent px-3 text-body caret-focus outline-none placeholder:text-fg-muted" />
      <button type="submit" disabled={disabled || !value.trim()} className="shrink-0 border-l-2 border-line bg-light px-5 text-button uppercase text-on-light focus-in off enabled:hover:bg-light-hover">{sendLabel}</button>
    </form>
  );
}
