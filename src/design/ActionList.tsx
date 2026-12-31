import type { ReactNode } from 'react';
import { cx } from './cx';

export interface Action {
  id: string;
  label: ReactNode;
  /** `>` abre o lleva, `+` crea, `<` vuelve, `×` destruye o cierra. */
  sign?: '>' | '+' | '×' | '<';
  tone?: 'default' | 'primary' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}

export interface ActionListProps {
  actions: Action[];
  /** Celdas en una fila: dos o tres acciones cortas sobre una imagen o al pie de una pieza. */
  row?: boolean;
  /** Sin borde propio: dentro de un panel `flush`, de su pie o pegada a una imagen. */
  flush?: boolean;
  className?: string;
}

/** El menú de una columna lateral: un solo bloque con juntas, no una pila de cajas. */
export function ActionList({ actions, row, flush, className }: ActionListProps) {
  return (
    <ul className={cx('min-w-0 divide-line', row ? 'flex divide-x-2' : 'divide-y-2', !flush && 'rim-line', className)}>
      {actions.map(({ id, label, sign = '>', tone = 'default', disabled, onSelect }) => (
        <li key={id} className={cx(row && 'min-w-0 flex-1')}>
          <button type="button" disabled={disabled} onClick={onSelect}
            className={cx('flex w-full items-center uppercase focus-in off',
              row ? 'h-full min-h-11 justify-center gap-2 px-2 py-2 text-center text-label' : 'min-h-12 gap-3 px-4 py-2 text-left text-button',
              tone === 'default' && 'bg-plate text-fg enabled:hover:reverse',
              tone === 'primary' && 'bg-light text-on-light enabled:hover:bg-light-hover',
              tone === 'danger' && 'bg-ground text-danger enabled:hover:bg-danger enabled:hover:text-on-signal')}>
            <span aria-hidden="true" className={cx('shrink-0 font-black', !row && 'w-3')}>{sign}</span>
            <span className="min-w-0">{label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
