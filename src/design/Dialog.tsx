import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from './cx';
import { useModal } from './useModal';

export interface DialogAction {
  label: string;
  onSelect?: () => void;
  /** `primary` confirma, `danger` destruye, `default` cancela o vuelve. */
  tone?: 'default' | 'primary' | 'danger';
  disabled?: boolean;
  /** Muestra el cursor parpadeando y bloquea la celda. */
  loading?: boolean;
  /** `id` del `<form>` que envía. La celda pasa a ser su botón de envío y Enter también lo manda. */
  form?: string;
}

export interface DialogFrameProps {
  title: ReactNode;
  /** Línea bajo el título: la película, el paso. */
  subtitle?: ReactNode;
  /** Celdas del pie, de izquierda a derecha. La que confirma va al final. */
  actions?: DialogAction[];
  onClose?: () => void;
  /** Si falta, `Dialog` pone «Cerrar» en el idioma de la persona. */
  closeLabel?: string;
  /** Título en coral: la acción no se puede deshacer. */
  tone?: 'default' | 'danger';
  /** Ancho máximo: 600px, o 1100px para galerías. */
  size?: 'dialog' | 'gallery';
  /** Sin relleno en el cuerpo. */
  flush?: boolean;
  /** `id` del título, para nombrar el diálogo. `Dialog` lo pone solo. */
  titleId?: string;
  children?: ReactNode;
}

/** La plancha del diálogo: las dos esquinas de arriba cortadas, como la M. Úsala sola únicamente en documentación. */
export function DialogFrame({ title, subtitle, actions, onClose, closeLabel = 'Cerrar', tone = 'default', size = 'dialog', flush, titleId, children }: DialogFrameProps) {
  const danger = tone === 'danger';
  return (
    <section className={cx('flex max-h-[inherit] w-full flex-col bg-ground cut-t cut-lg raise-float', danger ? 'rim-danger' : 'rim-line', size === 'dialog' ? 'max-w-dialog' : 'max-w-[1100px]')}>
      <header className={cx('flex min-h-16 shrink-0 items-stretch border-b-2', danger ? 'border-danger bg-danger text-on-signal' : 'border-line bg-edge text-on-edge')}>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-2 sm:px-6">
          <h2 id={titleId} className="text-heading text-balance uppercase sm:wide">{title}</h2>
          {subtitle && <p className="line-clamp-2 text-data">{subtitle}</p>}
        </div>
        {onClose && (
          <button type="button" aria-label={closeLabel} onClick={onClose}
            className={cx('w-16 shrink-0 border-l-2 text-heading font-black hover:reverse focus-in', danger ? 'border-on-signal' : 'border-line')}>×</button>
        )}
      </header>
      <div className={cx('min-h-0 flex-1 overflow-y-auto', !flush && 'p-4 sm:p-6')}>{children}</div>
      {actions && actions.length > 0 && (
        <footer className={cx('relative flex shrink-0 divide-x-2 border-t-2', flush && '-mt-0.5', danger ? 'divide-danger border-danger' : 'divide-line border-line')}>
          {actions.map(({ label, onSelect, tone: t = 'default', disabled, loading, form }, index) => (
            <button key={index} type={form ? 'submit' : 'button'} form={form} disabled={disabled || loading} onClick={onSelect} aria-busy={loading || undefined}
              className={cx('min-h-14 min-w-0 flex-1 px-3 py-2 text-button uppercase focus-in off',
                t === 'default' && 'bg-ground text-fg enabled:hover:bg-plate-hover',
                t === 'primary' && 'bg-light text-on-light enabled:hover:bg-light-hover',
                t === 'danger' && 'bg-danger text-on-signal enabled:hover:bg-light')}>
              <span className={loading ? 'caret' : undefined}>{label}</span>
            </button>
          ))}
        </footer>
      )}
    </section>
  );
}

export interface DialogProps extends Omit<DialogFrameProps, 'titleId'> { open: boolean }

/** Diálogo modal sobre `<dialog>`: atrapa el foco, cierra con Escape y al pulsar fuera. */
export function Dialog({ open, onClose, size = 'dialog', ...frame }: DialogProps) {
  const { t } = useTranslation();
  const modal = useModal(open, onClose);
  const titleId = useId();
  return (
    <dialog {...modal} aria-labelledby={titleId} className={cx('m-auto max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] overflow-visible bg-transparent text-fg backdrop:bg-well/85', size === 'dialog' ? 'max-w-dialog' : 'max-w-[1100px]')}>
      {open && <DialogFrame closeLabel={t('common.close')} {...frame} size={size} titleId={titleId} onClose={onClose} />}
    </dialog>
  );
}

export interface GalleryProps {
  /** Imágenes ya resueltas. */
  images: string[];
  index: number;
  onIndexChange?: (index: number) => void;
  /** `poster` 2:3, `still` 16:9. */
  shape?: 'poster' | 'still';
  labels?: { previous: string; next: string };
}

/** Cuerpo de las galerías de pósters y fotogramas: imagen al centro y dos celdas para avanzar. */
export function Gallery({ images, index, onIndexChange, shape = 'still', labels = { previous: 'Anterior', next: 'Siguiente' } }: GalleryProps) {
  const cell = 'w-12 shrink-0 bg-plate text-heading font-black focus-in off enabled:hover:reverse sm:w-16';
  return (
    <div className="flex items-stretch divide-x-2 divide-line bg-well">
      <button type="button" aria-label={labels.previous} disabled={index === 0} onClick={() => onIndexChange?.(index - 1)} className={cell}>&lt;</button>
      <div className="grid min-w-0 flex-1 place-items-center p-3">
        <img src={images[index]} alt="" className={cx('max-h-[70vh] max-w-full object-contain', shape === 'poster' ? 'aspect-2/3' : 'aspect-video w-full')} />
      </div>
      <button type="button" aria-label={labels.next} disabled={index === images.length - 1} onClick={() => onIndexChange?.(index + 1)} className={cell}>&gt;</button>
    </div>
  );
}
