import type { MovieDetails, MovieCast, CrewMember } from '../../interfaces/MovieDetails';
import { useTranslation } from 'react-i18next';
import { CreditCard, SectionHeading } from '../../design';

interface Props {
  movie: MovieDetails;
}

function CreditRow({ title, items }: { title: string; items: (MovieCast | CrewMember)[] }) {
  if (!items || items.length === 0) return null; // Si no hay nadie en este departamento, no mostramos la fila

  return (
    <section className="grid min-w-0 gap-4">
      <SectionHeading count={items.length}>{title}</SectionHeading>
      <div className="flex gap-4 overflow-x-auto pb-3">
        {items.map((person, index) => (
          <CreditCard
            key={`${person.id}-${index}`}
            name={person.name}
            role={'character' in person ? person.character : person.job}
            photoSrc={person.profile_path && `https://image.tmdb.org/t/p/w185${person.profile_path}`}
          />
        ))}
      </div>
    </section>
  );
}

export function MovieCredits({ movie }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <CreditRow title={t('movieCredits.cast')} items={movie.cast} />
      <CreditRow title={t('movieCredits.directors')} items={movie.directors} />
      <CreditRow title={t('movieCredits.writers')} items={movie.writers} />
      <CreditRow title={t('movieCredits.composers')} items={movie.composers} />
      <CreditRow title={t('movieCredits.crew')} items={movie.crew} />
    </>
  );
}
