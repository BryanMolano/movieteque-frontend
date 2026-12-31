import { useState } from 'react';
import { Wordmark } from './Wordmark';
import { follow } from './follow';
import { useModal } from './useModal';

export interface NavLink { id: string; label: string; href: string }

export interface NavMenuProps {
  links: NavLink[];
  /** `id` de la sección actual. */
  current?: string;
  menuLabel?: string;
  closeLabel?: string;
  logoutLabel?: string;
  onNavigate?: (link: NavLink) => void;
  onLogout?: () => void;
  onClose?: () => void;
}

export interface NavbarProps extends Omit<NavMenuProps, 'onClose'> {
  /** A dónde llevan la M y la palabra. */
  homeHref?: string;
  onHome?: () => void;
  logoSrc?: string;
  /** Deja quieta la palabra. */
  still?: boolean;
}

const text = (link: NavLink, current?: string) => (link.id === current ? `[ ${link.label} ]` : `> ${link.label}`);

/** El menú lateral de móvil: celdas de borde a borde y la salida abajo. */
export function NavMenu({ links, current, menuLabel = 'Menú', closeLabel = 'Cerrar', logoutLabel = 'Salir', onNavigate, onLogout, onClose }: NavMenuProps) {
  return (
    <nav aria-label={menuLabel} className="flex h-full flex-col border-l-2 border-line bg-ground">
      <div className="flex h-16 shrink-0 items-stretch justify-between border-b-2 border-line bg-edge text-on-edge">
        <span className="wide self-center px-6 text-heading uppercase">{menuLabel}</span>
        <button type="button" aria-label={closeLabel} onClick={onClose} className="w-16 border-l-2 border-line text-heading font-black hover:reverse focus-in">×</button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {links.map((link) => (
          <a key={link.id} href={link.href} aria-current={link.id === current ? 'page' : undefined}
            onClick={follow(onNavigate && (() => { onNavigate(link); onClose?.(); }))}
            className="flex min-h-16 items-center border-b-2 border-line px-6 text-name uppercase focus-in hover:reverse aria-[current=page]:reverse">
            {text(link, current)}
          </a>
        ))}
      </div>
      <button type="button" onClick={onLogout} className="min-h-16 shrink-0 border-t-2 border-line bg-edge px-6 text-left text-name uppercase text-on-edge hover:reverse focus-in">
        {logoutLabel}
      </button>
    </nav>
  );
}

/** La barra: celdas a toda altura. Donde estás va en vídeo inverso y entre corchetes. */
export function Navbar({ homeHref = '/dashboard', onHome, logoSrc = '/logo.png', still, ...menu }: NavbarProps) {
  const { links, current, menuLabel = 'Menú', logoutLabel = 'Salir', onNavigate, onLogout } = menu;
  const [open, setOpen] = useState(false);
  const modal = useModal(open, () => setOpen(false));
  const home = follow(onHome);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-ground shadow-[0_6px_0_0_var(--edge)]">
      {/* Los dos lados pesan igual y la palabra queda al centro. Si las secciones necesitan más, la empujan en vez de taparla. */}
      <div className="flex h-16 items-stretch">
        <div className="flex flex-1 basis-0">
          <a href={homeHref} onClick={home} aria-label="Movieteque" className="flex shrink-0 items-center px-4 focus-in md:px-6">
            <img src={logoSrc} alt="" className="h-10 w-auto md:h-[50px]" />
          </a>
        </div>
        <a href={homeHref} onClick={home} aria-hidden="true" tabIndex={-1} draggable={false}
          className="flex shrink-0 items-center max-sm:text-[0.8em] max-[359px]:text-[0.68em] md:px-6">
          <Wordmark live={!still} />
        </a>
        <div className="flex min-w-max flex-1 basis-0 justify-end">
          <nav aria-label={menuLabel} className="hidden divide-x-2 divide-line border-l-2 border-line md:flex">
            {links.map((link) => (
              <a key={link.id} href={link.href} aria-current={link.id === current ? 'page' : undefined}
                onClick={follow(onNavigate && (() => onNavigate(link)))}
                className="flex items-center px-4 text-button uppercase focus-in hover:reverse aria-[current=page]:reverse lg:px-5">
                {text(link, current)}
              </a>
            ))}
            <button type="button" onClick={onLogout} className="bg-edge px-4 text-button uppercase text-on-edge hover:reverse focus-in lg:px-5">{logoutLabel}</button>
          </nav>
          <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
            className="border-l-2 border-line px-4 text-button uppercase hover:reverse focus-in md:hidden">{menuLabel}</button>
        </div>
      </div>
      <dialog {...modal} aria-label={menuLabel} className="mr-0 ml-auto h-dvh max-h-none w-[85vw] max-w-[350px] bg-transparent text-fg backdrop:bg-well/85 md:hidden">
        {open && <NavMenu {...menu} onClose={() => setOpen(false)} />}
      </dialog>
    </header>
  );
}
