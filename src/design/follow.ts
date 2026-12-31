import type { MouseEvent } from 'react';

/** Para un `<a>` que navega sin recargar la página. Con Ctrl, Cmd, Mayús o Alt manda el navegador: abre otra pestaña o ventana. */
export const follow = (go?: () => void) =>
  go && ((event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go();
  });
