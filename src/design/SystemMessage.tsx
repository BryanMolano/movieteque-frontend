import type { ReactNode } from 'react';
import { cx } from './cx';

export interface SystemMessageProps {
  /** `loading` parpadea, `empty` invita a actuar, `error` avisa con palabra y color. */
  kind?: 'loading' | 'empty' | 'error';
  children: ReactNode;
  /** Qué puede hacer la persona ahora. */
  action?: ReactNode;
  /** Una sola línea, sin caja ni trama: dentro de listas y paneles. */
  inline?: boolean;
  className?: string;
}

/** El sistema habla: siempre empieza por `>>>`. Carga, vacío y error comparten sitio y forma. */
export function SystemMessage({ kind = 'empty', children, action, inline, className }: SystemMessageProps) {
  const line = (
    <p role={kind === 'error' ? 'alert' : 'status'} className={cx('max-w-full text-button uppercase', kind === 'error' ? 'text-danger' : 'text-fg')}>
      <span aria-hidden="true" className={kind === 'error' ? undefined : 'text-bronze-text'}>&gt;&gt;&gt; </span>
      <span className={kind === 'loading' ? 'caret' : undefined}>{children}</span>
    </p>
  );
  if (inline) return <div className={cx('py-3', className)}>{line}{action && <div className="mt-3">{action}</div>}</div>;
  return (
    <div className={cx('bg-well rim-line', className)}>
      <div aria-hidden="true" className="[--dither:var(--petrol-600)]">
        <div className="h-4 dither-75" /><div className="h-4 dither-50" /><div className="h-4 dither-25" />
      </div>
      <div className="flex flex-col items-start gap-5 px-5 pt-5 pb-7">{line}{action}</div>
    </div>
  );
}
