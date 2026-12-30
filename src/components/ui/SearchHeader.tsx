// Encabezado de los buscadores de películas y usuarios: título, barra y contador, con el fondo Gradient ASCII detrás.
// En computador y tablet el fondo ocupa toda la ventana. En celular es un círculo pequeño que rodea la barra, y el resto
// del encabezado se acomoda centrado dentro de él.
import type { ReactNode } from 'react';
import { Box, Typography, useMediaQuery, type Theme } from '@mui/material';
import { COLORS } from '../../theme/AppTheme';
import { GradientAscii } from '../backgrounds/GradientAscii';

interface SearchHeaderProps {
  title: string;
  count: string;
  /** Mensaje mientras se busca. En celular ocupa el lugar del contador. */
  loading?: string | false;
  /** Botón junto al título. En celular va debajo del contador. */
  action?: ReactNode;
  /** La barra de búsqueda. */
  children: ReactNode;
}

export function SearchHeader({ title, count, loading, action, children }: SearchHeaderProps) {
  const phone = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
  const statusFont = phone ? 'clamp(11px, 4.5vw - 3.5px, 1rem)' : '1rem';

  return (
    <Box
      sx={phone
        // Tres filas con la barra en la del medio: así queda justo en el centro del círculo.
        ? {
          position: 'relative', minHeight: 'min(100vw - 96px, 340px)', px: 'max(12px, 50% - 158px)', mb: 4.5,
          display: 'grid', gridTemplateRows: '1fr auto 1fr', rowGap: 'clamp(10px, 8vw - 16px, 16px)', '& input': { textOverflow: 'ellipsis' }
        }
        : { display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <GradientAscii phone={phone} />

      <Box sx={{ display: 'flex', justifyContent: phone ? 'center' : 'space-between', alignItems: phone ? 'end' : 'center' }}>
        <Typography sx={{ fontWeight: 900, letterSpacing: '-1.5px', fontSize: phone ? 'clamp(17px, 5.6vw, 24px)' : '2rem', fontFamily: 'sans-serif', color: COLORS.primaryLight, textTransform: 'uppercase' }}>
          {title}
        </Typography>
        {!phone && action}
      </Box>

      {children}

      <Box sx={phone
        ? { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'min(10px, 2vw)', textAlign: 'center' }
        : { display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}
      >
        {loading && (
          <Typography color={COLORS.primaryLight} sx={{ fontFamily: 'monospace', fontSize: statusFont, py: phone ? 0 : 2 }}>
            {loading}
          </Typography>
        )}
        {!(phone && loading) && (
          <Typography sx={{ fontFamily: 'monospace', fontSize: statusFont, color: COLORS.primaryMid, mb: phone ? 0 : 1, maxWidth: phone ? '30ch' : undefined, textWrap: 'balance' }}>
            {count}
          </Typography>
        )}
        {phone && action}
      </Box>
    </Box>
  );
}
