import { useEffect, useRef, type MouseEvent, type PointerEvent, type SyntheticEvent } from 'react';

/**
 * Conecta un `<dialog>` nativo: atrapa el foco y lo devuelve al cerrar, y cierra con Escape o al pulsar fuera.
 * Solo cuenta como «fuera» si la pulsación también empezó fuera: seleccionar texto y soltar el ratón más allá no cierra nada.
 */
export function useModal(open: boolean, onClose?: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const outside = useRef(false);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return {
    ref,
    onCancel: (event: SyntheticEvent) => { event.preventDefault(); onClose?.(); },
    onPointerDown: (event: PointerEvent) => { outside.current = event.target === event.currentTarget; },
    onClick: (event: MouseEvent) => { if (outside.current && event.target === event.currentTarget) onClose?.(); },
  };
}
