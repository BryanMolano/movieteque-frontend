import type { MovieDetails } from '../../interfaces/MovieDetails';
import { useTranslation } from 'react-i18next';
import { SectionHeading, StatGrid } from '../../design';

interface Props {
  movie: MovieDetails;
}

export function MovieStats({ movie }: Props) {
  const { t } = useTranslation();
  const formatCurrency = (amount: number) => {
    if (!amount || amount === 0) return t('movieStats.unknown');
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (!num) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <section className="grid gap-4">
      <SectionHeading>{t('movieStats.title')}</SectionHeading>
      <StatGrid
        stats={[
          { label: t('movieStats.budget'), value: formatCurrency(movie.budget) },
          { label: t('movieStats.revenue'), value: formatCurrency(movie.revenue) },
          { label: t('movieStats.originalLanguage'), value: movie.original_language?.toUpperCase() || 'N/A' },
          { label: t('movieStats.popularity'), value: movie.popularity ? movie.popularity.toFixed(1) : '0.0' },
          { label: t('movieStats.score'), value: movie.vote_average ? `${movie.vote_average.toFixed(1)} / 10` : 'N/A' },
          { label: t('movieStats.totalVotes'), value: formatNumber(movie.vote_count) },
        ]}
      />
    </section>
  );
}
