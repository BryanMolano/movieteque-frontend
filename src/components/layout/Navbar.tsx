import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Navbar as Bar } from '../../design';

export function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const links = [
    { id: '/dashboard', href: '/dashboard', label: t('navbar.groups') },
    { id: '/movies', href: '/movies', label: t('navbar.movies') },
    { id: '/users', href: '/users', label: t('navbar.users') },
  ];

  const handleLogout = () => {
    localStorage.removeItem('movieteque-token');
    localStorage.removeItem('movieteque-user');
    navigate('/login', { replace: true });
  };

  return (
    <Bar
      links={links}
      current={pathname}
      menuLabel={t('navbar.menu')}
      closeLabel={t('common.close')}
      logoutLabel={t('navbar.logoutDesktop')}
      onHome={() => navigate('/dashboard')}
      onNavigate={(link) => navigate(link.href)}
      onLogout={handleLogout}
    />
  );
}
