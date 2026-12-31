import type { ReactNode } from 'react';
import { cx } from './cx';

export interface ArtFrameProps {
  src?: string | null;
  alt: string;
  /** `square` para grupos, `poster` 2:3 para películas. */
  shape?: 'square' | 'poster';
  /** Imagen local cuando no hay otra. */
  fallback?: string;
  /** Franja pegada bajo la imagen: el medidor de prioridad. */
  children?: ReactNode;
  className?: string;
}

/**
 * La imagen que abre una columna lateral. Dentro de `ArtColumn` cede altura en pantallas bajas para que el nombre y los datos queden
 * a la vista. El póster nunca se recorta: encoge y el tramado llena los lados.
 */
export function ArtFrame({ src, alt, shape = 'square', fallback, children, className }: ArtFrameProps) {
  const poster = shape === 'poster';
  return (
    <figure className={cx('flex min-h-40 flex-col bg-well dither-25 [--dither:var(--petrol-600)]', className)}>
      <img src={src || fallback || (poster ? '/assets/placeholder-movie.png' : '/assets/placeholder-group.png')} alt={alt}
        className={cx('mx-auto block min-h-0 bg-ground object-cover', poster ? 'aspect-2/3 w-full md:h-[min(46dvh,444px)] md:w-auto md:shadow-[-2px_0_0_0_var(--line),2px_0_0_0_var(--line)] lg:h-[min(46dvh,519px)]' : 'aspect-square w-full')} />
      {children && <div className="shrink-0 border-t-2 border-line bg-well px-4 py-2.5">{children}</div>}
    </figure>
  );
}

/** El cuerpo de una columna lateral: la imagen y debajo los datos, que nunca se encogen. */
export function ArtColumn({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col divide-y-2 divide-line md:h-full">
      {art}
      <div className="grid shrink-0 gap-5 p-4">{children}</div>
    </div>
  );
}
