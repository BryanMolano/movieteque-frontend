import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx';
import { Tooltip } from './Feedback';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'bronze' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentProps<'button'> {
  /** Una sola `primary` por vista. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Ocupa todo el ancho de su contenedor. */
  block?: boolean;
  /** Bloquea el botón y muestra `loadingLabel` con el cursor parpadeando. */
  loading?: boolean;
  loadingLabel?: string;
  children?: ReactNode;
}

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap uppercase select-none cut-tr press off';

const variants: Record<ButtonVariant, string> = {
  primary: 'rim-light bg-light text-on-light raise raise-bronze enabled:hover:rim-light-hover enabled:hover:bg-light-hover',
  secondary: 'rim-line-strong bg-ground text-fg raise enabled:hover:reverse',
  quiet: 'rim-line bg-transparent text-fg-muted enabled:hover:rim-light enabled:hover:reverse',
  bronze: 'rim-bronze bg-edge text-on-edge enabled:hover:rim-light enabled:hover:reverse',
  danger: 'rim-danger bg-ground text-danger raise enabled:hover:bg-danger enabled:hover:text-on-signal',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-label cut-sm pointer-coarse:h-11',
  md: 'h-11 px-5 text-button',
  lg: 'h-14 px-7 text-button',
};

/** Una plancha que se hunde: el canto desaparece y la pieza ocupa el sitio de su sombra. */
export function Button({ variant = 'secondary', size = 'md', block, loading, loadingLabel = 'Procesando', disabled, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cx(base, variants[variant], sizes[size], block && 'w-full', className)}>
      {loading ? <span className="caret">{loadingLabel}</span> : children}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<'a'> { children: ReactNode }

/** Un enlace con el aspecto del botón secundario: lo que se abre en otra página. El texto largo ocupa dos líneas antes que salirse. */
export function ButtonLink({ className, children, ...rest }: ButtonLinkProps) {
  return (
    <a {...rest} className={cx('inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2 text-center text-button uppercase select-none cut-tr press rim-line-strong bg-ground text-fg raise hover:reverse', className)}>
      {children}
    </a>
  );
}

export interface IconButtonProps extends ComponentProps<'button'> {
  /** Obligatorio: el signo solo no se explica. */
  label: string;
  size?: 'sm' | 'md';
  tone?: 'default' | 'danger';
  children: ReactNode;
}

/** Un signo en un cuadro. `label` es obligatorio: se lee en voz alta y sale al pasar el cursor. */
export function IconButton({ label, size = 'md', tone = 'default', className, children, ...rest }: IconButtonProps) {
  return (
    <Tooltip label={label}>
      <button type="button" aria-label={label} {...rest}
        className={cx('inline-flex shrink-0 items-center justify-center bg-ground text-button font-black focus-in off',
          size === 'sm' ? 'size-8 pointer-coarse:size-11' : 'size-11',
          tone === 'danger' ? 'rim-danger text-danger enabled:hover:bg-danger enabled:hover:text-on-signal' : 'rim-line text-fg enabled:hover:rim-light enabled:hover:reverse',
          className)}>
        {children}
      </button>
    </Tooltip>
  );
}
