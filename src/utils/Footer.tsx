import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Footer as Bar } from '../design';

export function Footer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const link = (label: string, href: string) => ({ label, href, onSelect: () => navigate(href) });

  return (
    <Bar
      notice="This product uses the TMDB API but is not endorsed or certified by TMDB."
      logo={<img src="/assets/tmdb.svg" alt="TMDB" className="h-3 w-auto shrink-0" />}
      links={[link(t('footer.privacy'), '/about?tab=privacy'), link(t('footer.terms'), '/about?tab=terms')]}
      highlight={link(t('footer.about'), '/about?tab=project')}
      copyright={`© ${new Date().getFullYear()} Movieteque`}
    />
  );
}
