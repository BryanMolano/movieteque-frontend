import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';

export interface ToastProps {
  kind?: 'ok' | 'error' | 'info';
  children: ReactNode;
  onClose?: () => void;
  /** Palabra del estado. Nunca solo color. */
  labels?: { ok: string; error: string; info: string; close: string };
}

/** Un aviso. El estado se lee en su primera celda. */
export function Toast({ kind = 'ok', children, onClose, labels = { ok: 'Ok', error: 'Error', info: 'Info', close: 'Cerrar' } }: ToastProps) {
  const tone = { ok: ['rim-ok', 'bg-ok'], error: ['rim-danger', 'bg-danger'], info: ['rim-light', 'bg-light'] }[kind];
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={cx('flex min-h-14 w-full max-w-[440px] items-stretch bg-well cut-tr raise-float', tone[0])}>
      <strong className={cx('grid shrink-0 place-items-center px-4 text-button font-black uppercase text-on-signal', tone[1])}>{labels[kind]}</strong>
      <p className="min-w-0 flex-1 self-center px-4 py-3 text-data text-fg wrap-anywhere">{children}</p>
      {onClose && <button type="button" aria-label={labels.close} onClick={onClose} className="w-11 shrink-0 pt-1 text-name font-black text-fg-muted hover:text-fg focus-in">×</button>}
    </div>
  );
}

export interface ToastRegionProps {
  /** El `Toast` visible, o nada. */
  children?: ReactNode;
}

/** Safari 16 y otros navegadores viejos no lo tienen: ahí el aviso queda fijo en la esquina y la explicación no sale. */
const HAS_POPOVER = 'popover' in HTMLElement.prototype;

/** El `<dialog>` modal que está encima de todo, si hay alguno. */
function useTopDialog() {
  const [dialog, setDialog] = useState<Element | null>(null);
  useEffect(() => {
    const find = () => setDialog([...document.querySelectorAll('dialog:modal')].at(-1) ?? null);
    const watch = new MutationObserver(find);
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    find();
    return () => watch.disconnect();
  }, []);
  return dialog;
}

/**
 * Dónde aparecen los avisos: abajo a la derecha, por encima de los diálogos. Es un `popover` para llegar a la capa superior, y
 * con un diálogo abierto se monta dentro de él: todo lo que queda fuera de un `<dialog>` modal no se puede pulsar ni se lee en voz alta.
 */
export function ToastRegion({ children }: ToastRegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dialog = useTopDialog();
  useEffect(() => {
    const region = ref.current;
    // El diálogo donde vivía pudo salir de la página en este mismo cambio: el observador lo muda enseguida.
    if (!HAS_POPOVER || !region?.isConnected) return;
    if (region.matches(':popover-open')) region.hidePopover();
    if (children) region.showPopover();
  }, [children, dialog]);
  const region = (
    <div ref={ref} popover="manual" className="fixed inset-auto right-4 bottom-4 z-50 m-0 w-[calc(100vw-32px)] max-w-[440px] overflow-visible border-0 bg-transparent p-0 text-fg md:right-6 md:bottom-6">
      {children}
    </div>
  );
  return dialog ? createPortal(region, dialog) : region;
}

export interface TooltipProps {
  /** Texto corto: dice qué hace el mando. */
  label: string;
  children: ReactNode;
  className?: string;
}

/** Explica una sigla o un signo al pasar el cursor o recibir el foco. Sale en la capa superior, así ningún panel lo recorta. */
export function Tooltip({ label, children, className }: TooltipProps) {
  const host = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const show = () => {
    if (!HAS_POPOVER || !host.current || !tip.current || tip.current.matches(':popover-open')) return;
    tip.current.showPopover();
    const box = host.current.getBoundingClientRect();
    const { width, height } = tip.current.getBoundingClientRect();
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, box.left + box.width / 2 - width / 2));
    const above = box.top - height - 8;
    tip.current.style.left = `${left}px`;
    tip.current.style.top = `${above > 8 ? above : box.bottom + 8}px`;
  };
  const hide = () => { if (HAS_POPOVER && tip.current?.matches(':popover-open')) tip.current.hidePopover(); };
  return (
    <span ref={host} className={cx('inline-flex', className)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') show(); }} onPointerLeave={hide}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) show(); }} onBlur={hide} onKeyDown={(event) => { if (event.key === 'Escape') hide(); }}>
      {children}
      <span ref={tip} role="tooltip" hidden={!HAS_POPOVER} popover="manual" className="pointer-events-none inset-auto m-0 max-w-56 overflow-visible border-0 bg-light px-2 py-1 text-data font-bold text-on-light shadow-[3px_3px_0_0_var(--shade)]">{label}</span>
    </span>
  );
}
