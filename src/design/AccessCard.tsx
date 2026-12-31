import type { ReactNode } from 'react';
import { SystemMessage } from './SystemMessage';
import { Wordmark } from './Wordmark';

export interface AccessCardProps {
  /** Lo que el sistema pide ahora: «Iniciar sesión», «Recuperar acceso». */
  status: ReactNode;
  /** Una línea que explica el paso. */
  description?: ReactNode;
  logoSrc?: string;
  /** El formulario. */
  children: ReactNode;
  /** Celda del pie: cambia de vista o vuelve. */
  footer?: ReactNode;
  onFooter?: () => void;
  footerDisabled?: boolean;
}

/** La entrada: la M sobre fondo hundido, el formulario y una celda para cambiar de vista. Cortada como la M. */
export function AccessCard({ status, description, logoSrc = '/logo.png', children, footer, onFooter, footerDisabled }: AccessCardProps) {
  return (
    <section className="w-full max-w-form bg-ground rim-line cut-t cut-lg raise-float">
      <header className="grid justify-items-center gap-5 border-b-2 border-line bg-well px-6 pt-9 pb-7">
        <img src={logoSrc} alt="" className="h-auto w-[180px]" />
        <Wordmark className="text-[1.25em]" />
      </header>
      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid gap-2">
          <SystemMessage inline>{status}</SystemMessage>
          {description && <p className="text-data text-fg-muted">{description}</p>}
        </div>
        {children}
      </div>
      {footer && (
        <button type="button" onClick={onFooter} disabled={footerDisabled}
          className="min-h-14 w-full border-t-2 border-line bg-plate px-6 py-2 text-left text-data focus-in off enabled:hover:reverse">{footer}</button>
      )}
    </section>
  );
}
