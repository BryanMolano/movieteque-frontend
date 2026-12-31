import type { MovieDetails } from '../../interfaces/MovieDetails';
import { useTranslation } from 'react-i18next';
import { formatTerminalDate } from '../../utils/DateUtils';
import { ButtonLink, Chip, SectionHeading, type ChipProps } from '../../design';

interface Props {
  movie: MovieDetails;
}

const statusTones: Record<string, ChipProps['tone']> = { Released: 'ok', Canceled: 'danger' };

const formatRuntime = (minutes: number) => {
  const pad = (value: number) => value.toString().padStart(2, '0');
  return `${pad(Math.floor((minutes || 0) / 60))}h ${pad((minutes || 0) % 60)}m`;
};

export function MovieMainInfo({ movie }: Props) {

  const { t } = useTranslation();
  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : '/assets/placeholder-backdrop.png';

  const country = Array.isArray(movie.origin_country)
    ? movie.origin_country[0]
    : movie.origin_country || 'N/A';

  return (
    <>
      <img src={backdropUrl} alt="" className="h-[200px] w-full object-cover rim-line cut-tr cut-lg md:h-[500px]" />

      <header className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h1 className="wide canto min-w-0 flex-1 basis-80 text-title uppercase md:text-display">{movie.title}</h1>
          <p className="grid text-name max-md:flex max-md:items-baseline max-md:gap-4 md:justify-items-end">
            <span className="text-bronze-text">{formatRuntime(movie.runtime)}</span>
            <span className="text-data">{`[ ${country} ]`}</span>
          </p>
        </div>
        {movie.title !== movie.original_title && <p className="text-name font-medium text-fg-muted">{`AKA ${movie.original_title}`}</p>}
        <div className="flex flex-wrap gap-2">
          {movie.status && <Chip tone={statusTones[movie.status]}>{t(`movieMain.status.${movie.status}`, movie.status)}</Chip>}
          {movie.release_date && <Chip>{`${t('movieMain.releaseDate')} ${formatTerminalDate(movie.release_date)}`}</Chip>}
        </div>
      </header>

      <p className="line-clamp-4 max-w-[68ch] text-body">{movie.overview || t('movieMain.noSynopsis')}</p>

      {movie.genres?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((genre) => <Chip key={genre.id}>{genre.name}</Chip>)}
        </div>
      )}

      {!!movie.watch_providers?.flatrate?.length && (
        <section className="grid content-start gap-4">
          <SectionHeading>{t('movieMain.streaming')}</SectionHeading>
          <div className="flex flex-wrap gap-2">
            {movie.watch_providers.flatrate.map((provider) => (
              <Chip key={provider.provider_id} logoSrc={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}>{provider.provider_name}</Chip>
            ))}
          </div>
        </section>
      )}

      {movie.videos?.length > 0 && (
        <section className="grid content-start gap-4">
          <SectionHeading>{t('movieMain.trailer')}</SectionHeading>
          <div className="flex flex-wrap gap-4">
            {movie.videos.map((video) => (
              <ButtonLink key={video.id} href={`https://www.youtube.com/watch?v=${video.key}`} title={video.name} target="_blank" rel="noopener noreferrer">{`> ${video.type}`}</ButtonLink>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
