import { Box, Typography, TextField, Button, InputAdornment } from '@mui/material';
import { COLORS } from '../theme/AppTheme'; // Ajusta la ruta a tu AppTheme
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchUser } from '../hooks/useSearchUser';
import { useTranslation } from 'react-i18next';
import { useUser } from '../hooks/useUser';
import { SearchHeader } from '../components/ui/SearchHeader';


export function Users() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient()
  const { data: currentUser } = useUser();
  const [searchBar, setSearchBar] = useState('')
  const [textToSearch, setTextToSearch] = useState('')
  const { data: users, isLoading, isError } = useSearchUser(textToSearch)


  useEffect(() => {
    const timer = setTimeout(() => {
      setTextToSearch(searchBar)
    }, 500);

    return () => {
      clearTimeout(timer)
    }
  }, [searchBar])

  return (
    <Box sx={{
      minHeight: '100vh',
      backgroundColor: COLORS.primaryDark,
      p: { xs: 2, md: 4 },
      display: 'flex',
      justifyContent: 'center',
      position: 'relative',
      zIndex: 0
    }}>

      <Box sx={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 1.5 }}>

        <SearchHeader
          title={t('usersSearch.title', '[ BUSCAR_USUARIOS ]')}
          loading={isLoading && t('usersSearch.searching', 'BUSCANDO...')}
          count={`${t('usersSearch.resultsFound', 'RESULTADOS ENCONTRADOS')} [ ${users?.length || 0} ]`}
          action={currentUser && (
            <Button
              disableRipple
              onClick={() => navigate(`/userProfile/${currentUser.id}`)}
              sx={{
                minWidth: 'auto',
                p: '4px 12px',
                borderRadius: 0,
                fontFamily: 'monospace',
                fontWeight: 900,
                fontSize: 'clamp(0.7rem, 3.3vw, 0.8rem)',
                transition: 'all 0.1s linear',
                border: `1px solid ${COLORS.primaryMid}`,
                backgroundColor: 'transparent',
                color: COLORS.primaryMid,
                '&:hover': {
                  borderColor: COLORS.primaryLight,
                  color: COLORS.primaryLight,
                  backgroundColor: 'rgba(203, 211, 214, 0.05)',
                }
              }}
            >
              {t('usersSearch.myProfile', '[ MI_PERFIL ]')}
            </Button>
          )}
        >
          <TextField
            fullWidth
            placeholder={t('usersSearch.placeholder', 'Escribe un nombre de usuario...')}
            value={searchBar} // Lo conectaremos en la lógica
            onChange={(e) => setSearchBar(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography sx={{ color: COLORS.primaryMid, fontFamily: 'monospace', fontWeight: 'bold' }}>{'>'}</Typography>
                </InputAdornment>
              ),
            }}
            sx={inputTerminalSx}
          />
        </SearchHeader>

        {/* CONTENEDOR DE RESULTADOS */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>

          {users?.map((user) => (
            <Box
              key={user.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.5,
                border: `2px solid ${COLORS.primaryMid}`,
                backgroundColor: COLORS.primaryDark,
                transition: 'all 0.1s linear',
                '&:hover': {
                  borderColor: COLORS.primaryLight,
                  backgroundColor: '#15313B'
                }
              }}
            >
              {/* Foto + Username */}
              <Box sx={{ display: 'flex', alignItems: 'center', overflow: 'hidden', flexGrow: 1, mr: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    border: `2px solid ${COLORS.primaryMid}`,
                    backgroundImage: `url(${user.imgUrl || 'https://via.placeholder.com/40/0B2833/CBD3D6?text=?'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    mr: 2
                  }}
                />
                <Typography noWrap sx={{ fontFamily: 'monospace', color: COLORS.primaryLight, fontSize: '1.1rem', fontWeight: 'bold' }}>
                  {user.username}
                </Typography>
              </Box>

              {/* Botón Ver Perfil */}
              <Button
                disableRipple
                onClick={() => navigate(`/userProfile/${user.id}`)}
                sx={mechanicalBtnSx}
              >
                {t('usersSearch.viewProfile', '[ VER_PERFIL ]')}
              </Button>
            </Box>
          ))}

        </Box>
      </Box>
    </Box>
  );
}

const inputTerminalSx = {
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(0,0,0,0.2)',
    fontFamily: 'monospace',
    color: COLORS.primaryLight,
    fontSize: '1.2rem',
    '& fieldset': { border: `2px solid ${COLORS.primaryMid}`, borderRadius: 0 },
    '&:hover fieldset, &.Mui-focused fieldset': { borderColor: COLORS.primaryLight },
  },
};

const mechanicalBtnSx = {
  minWidth: 'auto',
  p: '6px 12px',
  borderRadius: 0,
  fontFamily: 'monospace',
  fontWeight: 900,
  fontSize: '0.85rem',
  transition: 'all 0.05s linear',
  border: `2px solid ${COLORS.primaryLight}`,
  backgroundColor: COLORS.primaryLight,
  color: COLORS.primaryDark,
  boxShadow: `3px 3px 0px ${COLORS.accentDark}`,
  '&:hover': {
    backgroundColor: '#ffffff',
  },
  '&:active': {
    transform: 'translate(3px, 3px)',
    boxShadow: `0px 0px 0px transparent`,
  }
};
