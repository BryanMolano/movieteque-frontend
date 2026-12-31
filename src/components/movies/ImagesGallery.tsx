import type { MovieImages } from '../../interfaces/MovieDetails';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, Gallery } from '../../design';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  shape: 'poster' | 'still';
  images: MovieImages[];
}

/** La galería de pósters y la de fotogramas. */
export function ImagesGallery({ open, onClose, title, shape, images }: Props) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  return (
    <Dialog open={open} onClose={onClose} title={title} subtitle={`${images.length && currentIndex + 1} / ${images.length}`} size="gallery" flush>
      <Gallery
        images={images.length
          ? images.map((image) => `https://image.tmdb.org/t/p/original${image.file_path}`)
          : [shape === 'poster' ? '/assets/placeholder-movie.png' : '/assets/placeholder-backdrop.png']}
        index={currentIndex}
        onIndexChange={setCurrentIndex}
        shape={shape}
        labels={{ previous: t('galleryModals.previous'), next: t('galleryModals.next') }}
      />
    </Dialog>
  );
}
