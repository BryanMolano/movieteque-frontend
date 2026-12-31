import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMovieDetails } from '../hooks/useMovieDetails';
import { MovieSidebar } from '../components/movies/MovieSidebar';
import { MovieMainInfo } from '../components/movies/MovieMainInfo';
import { MovieCredits } from '../components/movies/MovieCredits';
import { MovieStats } from '../components/movies/MovieStats';
import { SystemMessage } from '../design';

export function MovieDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data: movie, isLoading } = useMovieDetails(id);

  if (!movie) {
    return (
      <main className="mx-auto max-w-dialog p-4 md:p-8">
        <SystemMessage kind={isLoading ? 'loading' : 'error'}>{isLoading ? t('movieMain.loading') : t('movieMain.error')}</SystemMessage>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-[1300px] grid-cols-[minmax(0,1fr)] gap-8 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 md:p-8">
      <MovieSidebar movie={movie} />
      <article className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-8">
        <MovieMainInfo movie={movie} />
        <MovieCredits movie={movie} />
        <MovieStats movie={movie} />
      </article>
    </main>
  );
}
