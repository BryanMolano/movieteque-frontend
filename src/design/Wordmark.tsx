import { cx } from './cx';
import { TechText } from './TechText';
import { useMedia } from './useMedia';

export interface WordmarkProps {
  /** Muestra la M a la izquierda de la palabra. */
  withMark?: boolean;
  /** `bar` para la navegación, `hero` para portadas. */
  size?: 'bar' | 'hero';
  /** Las letras se mueven solas, reaccionan al cursor y se pueden arrastrar. Se queda quieta si la persona pidió menos movimiento. */
  live?: boolean;
  /** Ruta de la M. El archivo no se modifica. */
  logoSrc?: string;
  className?: string;
}

/**
 * La palabra MOVIETEQUE: Krypton 800 a ancho 125, con el mismo canto de bronce que las planchas de la M.
 * Con `live`, la palabra escrita sigue ahí sin verse y le da al lienzo su sitio y su tamaño: moverse o no, no cambia nada alrededor.
 */
export function Wordmark({ withMark = false, size = 'bar', live = false, logoSrc = '/logo.png', className }: WordmarkProps) {
  const hero = size === 'hero';
  const calm = useMedia('(prefers-reduced-motion: reduce)');
  const moving = live && !calm;
  return (
    <span className={cx('inline-flex items-center text-fg', hero ? 'flex-wrap gap-x-6 gap-y-4' : 'gap-3', className)}>
      {withMark && <img src={logoSrc} alt="" className={hero ? 'h-24 w-auto' : 'h-[46px] w-auto'} />}
      <span className={cx('relative block font-black leading-none', hero ? 'text-[clamp(2.25rem,9vw,4rem)]' : 'text-[1.625em]')}>
        <span className={cx('wide canto tracking-[-0.06em]', moving && 'invisible')}>MOVIETEQUE</span>
        {moving && (
          <span className="absolute -inset-x-5 -inset-y-[calc(var(--bar)/2-0.5em)]">
            <TechText text="MOVIETEQUE" fontFamily='"Krypton Wide", monospace' fontWeight={800} fontSize={0} letterSpacing={-0.06}
              color="#CBD3D6" accentColor="#9BAFB7" edgeColor="#988775" labelFont='500 10px "Monaspace Krypton Variable", monospace'
              dashLength={7} dashGap={2} specks={25} speed={0.5} />
          </span>
        )}
      </span>
    </span>
  );
}
