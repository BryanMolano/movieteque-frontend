import type { MovieDetails } from '../../interfaces/MovieDetails';
import { useState } from 'react';
import { ImagesGallery } from './ImagesGallery';
import { RecommendationMovieModal } from './RecommendationMovieModal';
import { useTranslation } from 'react-i18next';
import { ActionList, Button } from '../../design';

interface Props {
  movie: MovieDetails;
}

export function MovieSidebar({ movie }: Props) {
  const { t } = useTranslation();
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '/assets/placeholder-movie.png';

  const logoUrl = movie.logos?.[0]?.file_path
    ? `https://image.tmdb.org/t/p/w300${movie.logos[0].file_path}`
    : null;
  const [isPostersModalOpen, setIsPostersModalOpen] = useState<boolean>(false)

  const [isBackdropsModalOpen, setIsBackdropsModalOpen] = useState<boolean>(false)

  const [isRecommendationModalOpen, setIsRecommendationModalOpen] = useState<boolean>(false)
  return (
    // En pantallas bajas la columna se estrecha: el póster y el botón siempre caben a la vista.
    <aside className="mx-auto grid w-full max-w-[400px] content-start gap-5 self-start md:sticky md:top-24 md:max-w-[clamp(200px,(100dvh-240px)/1.5,350px)]">
      <div className="divide-y-2 divide-line rim-line">
        <ActionList
          row
          flush
          actions={[
            { id: 'posters', label: t('movieSidebar.viewPosters'), onSelect: () => setIsPostersModalOpen(true) },
            { id: 'stills', label: t('movieSidebar.viewStills'), onSelect: () => setIsBackdropsModalOpen(true) },
          ]}
        />
        <img src={posterUrl} alt={t('movieSidebar.posterAlt', { title: movie.title })} className="block aspect-2/3 w-full object-cover" />
      </div>

      <Button variant="primary" size="lg" block onClick={() => setIsRecommendationModalOpen(true)}>{`> ${t('movieSidebar.recommendBtn')}`}</Button>

      {logoUrl && <img src={logoUrl} alt={t('movieSidebar.logoAlt', { title: movie.title })} className="mx-auto max-h-22 max-w-4/5 object-contain" />}

      <ImagesGallery
        open={isPostersModalOpen}
        onClose={() => setIsPostersModalOpen(false)}
        title={t('galleryModals.postersTitle')}
        shape="poster"
        images={movie.posters}
      />
      <ImagesGallery
        open={isBackdropsModalOpen}
        onClose={() => setIsBackdropsModalOpen(false)}
        title={t('galleryModals.backdropsTitle')}
        shape="still"
        images={movie.backdrops}
      />
      <RecommendationMovieModal
        open={isRecommendationModalOpen}
        onClose={() => setIsRecommendationModalOpen(false)}
        movie={movie}
      />
    </aside>
  );
}
