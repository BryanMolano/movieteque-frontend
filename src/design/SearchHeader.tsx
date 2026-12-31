import { useId, type ReactNode } from 'react';
import { GradientAscii } from './backgrounds/GradientAscii';
import { useMedia } from './useMedia';

export interface SearchHeaderProps {
  title: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  /** Lo que responde el sistema: buscando, cuántos hay, nada. */
  status?: ReactNode;
  /** El cursor parpadea al final de `status`. */
  loading?: boolean;
  /** Botón junto al título; en móvil baja a la última fila. «Mi perfil» en usuarios. */
  action?: ReactNode;
}

/**
 * Cabecera de los dos buscadores, con el eclipse ASCII detrás. En móvil son tres filas con la línea de comandos en la del
 * medio: así queda en el centro del círculo y todo lo demás cabe dentro.
 */
export function SearchHeader({ title, value, onChange, placeholder, status, loading, action }: SearchHeaderProps) {
  const id = useId();
  const phone = useMedia('(max-width: 599.95px)');
  return (
    <header className="flex min-w-0 flex-col gap-4 max-sm:relative max-sm:mx-8 max-sm:mb-9 max-sm:grid max-sm:grid-cols-[minmax(0,1fr)] max-sm:min-h-[min(100vw-96px,340px)] max-sm:grid-rows-[1fr_auto_1fr] max-sm:gap-[clamp(10px,8vw-16px,16px)] max-sm:px-[max(12px,50%-190px)]">
      <GradientAscii phone={phone} />
      <div className="flex items-end justify-between gap-4 max-sm:justify-center">
        <h1 id={id} className="wide canto min-w-0 text-title uppercase max-sm:max-w-[10ch] max-sm:text-center max-sm:text-[clamp(20px,7.2vw,28px)]">{title}</h1>
        {!phone && action}
      </div>
      <div className="group flex h-14 items-stretch bg-well rim-line-strong has-focus-visible:outline-3 has-focus-visible:outline-focus">
        <span aria-hidden="true" className="grid w-14 shrink-0 place-items-center border-r-2 border-line bg-plate text-heading group-focus-within:reverse max-sm:w-11">&gt;</span>
        <input type="search" aria-labelledby={id} value={value} placeholder={placeholder} onChange={(event) => onChange?.(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-4 text-name font-medium text-ellipsis caret-focus outline-none placeholder:text-fg-muted max-sm:px-3 [&::-webkit-search-cancel-button]:hidden" />
      </div>
      <div className="max-sm:flex max-sm:flex-col max-sm:items-center max-sm:gap-2.5 max-sm:text-center">
        <p aria-live="polite" className="min-h-5 max-w-full text-data text-pretty max-sm:max-w-[24ch]">
          {status && <><span aria-hidden="true" className="text-bronze-text">&gt;&gt;&gt; </span><span className={loading ? 'caret' : undefined}>{status}</span></>}
        </p>
        {phone && action}
      </div>
    </header>
  );
}
