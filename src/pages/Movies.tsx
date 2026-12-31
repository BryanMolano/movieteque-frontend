import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSearchMovie } from '../hooks/useSearchMovie';
import { useTranslation } from 'react-i18next';
import { MovieRow, SearchHeader } from '../design';

export function Movies() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchBar, setSearchBar] = useState('');
  const [textToSearch, setTextToSearch] = useState('');
  const { data: movies, isLoading } = useSearchMovie(textToSearch);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTextToSearch(searchBar);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchBar]);

  return (
    <div className="relative isolate min-h-(--below-bar)">
      <main className="mx-auto grid max-w-search grid-cols-[minmax(0,1fr)] content-start gap-6 px-4 pt-12 pb-12 md:pt-14">
        <SearchHeader
          title={t('movies.title')}
          value={searchBar}
          onChange={setSearchBar}
          placeholder={t('movies.placeholder')}
          status={isLoading ? t('movies.scanning') : `${movies?.length ?? 0} ${t('movies.matches')}`}
          loading={isLoading}
        />
        {movies?.map((movie) => (
          <MovieRow
            key={movie.id}
            title={movie.title}
            originalTitle={movie.original_title}
            year={movie.release_date ? movie.release_date.substring(0, 4) : '????'}
            posterSrc={movie.poster_path && `https://image.tmdb.org/t/p/w342${movie.poster_path}`}
            labels={{ aka: 'AKA', year: t('movies.year') }}
            href={`/movie/${movie.id}`}
            onSelect={() => navigate(`/movie/${movie.id}`)}
          />
        ))}
      </main>
    </div>
  );
}
