import type { ReactNode } from 'react';
import { follow } from './follow';

export interface FooterLink { label: string; href: string; onSelect?: () => void }

export interface FooterProps {
  /** Aviso obligatorio de TMDB. */
  notice: ReactNode;
  /** Logo de TMDB, sin modificar. Lo exigen sus condiciones de uso. */
  logo?: ReactNode;
  links: FooterLink[];
  /** Enlace destacado: el proyecto. */
  highlight?: FooterLink;
  copyright?: ReactNode;
}

const cell = 'flex min-h-11 items-center gap-2 px-4 py-2 text-label uppercase focus-in hover:reverse md:max-lg:flex-1 lg:max-w-[190px]';

/**
 * El pie: aviso de TMDB, enlaces legales, el proyecto y los derechos. Fondo sólido para leerse sobre el tramado.
 * Es una fila desde 1200 px; entre 900 y 1200 son dos, porque el aviso no cabe al lado de los enlaces.
 */
export function Footer({ notice, logo, links, highlight, copyright }: FooterProps) {
  return (
    <footer className="mt-auto flex flex-col divide-y-2 divide-line border-t-2 border-line bg-ground lg:flex-row lg:divide-x-2 lg:divide-y-0">
      <div className="flex min-w-0 flex-1 items-center gap-4 p-4 md:pl-8">
        {logo}
        <p className="max-w-[44ch] text-data text-fg-muted md:max-lg:max-w-none">{notice}</p>
      </div>
      <div className="flex divide-line max-md:flex-col max-md:divide-y-2 md:divide-x-2">
        <nav className="flex divide-line max-md:flex-col max-md:divide-y-2 md:flex-1 md:divide-x-2">
          {links.map((link) => <a key={link.label} href={link.href} onClick={follow(link.onSelect)} className={cell}><span aria-hidden="true">&gt;</span>{link.label}</a>)}
          {highlight && <a href={highlight.href} onClick={follow(highlight.onSelect)} className={`${cell} bg-edge text-on-edge`}><span aria-hidden="true">&gt;</span>{highlight.label}</a>}
        </nav>
        {copyright && <p className="flex items-center p-4 text-data text-fg-muted md:pr-8">{copyright}</p>}
      </div>
    </footer>
  );
}
