import { useSyncExternalStore } from 'react';

/** Verdadero mientras la pantalla cumpla la consulta. Reemplaza al `useMediaQuery` de Material UI. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches
  );
}
