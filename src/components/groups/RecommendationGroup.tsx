import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Panel, PosterCard, RecommendationShelf, Segmented, SystemMessage } from '../../design';
import type { Member } from '../../interfaces/Member';
import type { Group } from '../../interfaces/Group';
import type { Recommendation } from '../../interfaces/Recommendation';
import type { User } from '../../interfaces/User';
import { formatTerminalDate } from '../../utils/DateUtils';
import { personInGroup } from '../../utils/MemberUtils';

interface RecommendationGroupProps {
  members: Member[];
  group: Group;
}
interface GroupedUserRecommendations {
  user: User;
  recommendations: Recommendation[];
}
type Sort = 'priority' | 'recent';

/** Las más nuevas primero. Por prioridad, manda la prioridad y la fecha desempata. */
const sortRecommendations = (recommendations: Recommendation[], sort: Sort) =>
  [...recommendations].sort((a, b) => {
    const timeA = new Date(a.createdAt.replace(' ', 'T')).getTime();
    const timeB = new Date(b.createdAt.replace(' ', 'T')).getTime();
    return sort === 'priority' && a.priority !== b.priority ? b.priority - a.priority : timeB - timeA;
  });

export function RecommendationGroup({ members, group }: RecommendationGroupProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [sortPreferences, setSortPreferences] = useState<Record<string, Sort>>({});

  const activeRecommendations = group.recommendations.filter(rec => rec.recommendationState === 'Active');
  const inactiveRecommendations = group.recommendations.filter(rec => rec.recommendationState === 'Inactive');

  const currentRecommendations = viewMode === 'ACTIVE' ? activeRecommendations : inactiveRecommendations;

  const groupedByUser = currentRecommendations.reduce<GroupedUserRecommendations[]>((acc, rec) => {
    const existingUser = acc.find(item => item.user.id === rec.user.id);
    if (existingUser) {
      existingUser.recommendations.push(rec);
    } else {
      acc.push({ user: rec.user, recommendations: [rec] });
    }
    return acc;
  }, []);

  return (
    <Panel
      scroll
      flush
      sunken
      toolbar={
        <Segmented block flush label={t('recommendationGroup.title')} value={viewMode} onChange={setViewMode}
          options={[{ value: 'ACTIVE', label: t('recommendationGroup.activeTab') }, { value: 'INACTIVE', label: t('recommendationGroup.inactiveTab') }]} />
      }
    >
      {groupedByUser.length === 0 && (
        <SystemMessage inline className="px-4">{viewMode === 'ACTIVE' ? t('recommendationGroup.noActiveRecs') : t('recommendationGroup.noInactiveRecs')}</SystemMessage>
      )}
      {groupedByUser.map(({ user, recommendations }) => {
        const { name, hasLeft } = personInGroup(user, members);
        const sort = sortPreferences[user.id] || 'recent';
        return (
          <RecommendationShelf
            key={user.id}
            name={name}
            note={hasLeft ? t('groupMembers.left') : undefined}
            avatarSrc={user.imgUrl}
            sort={sort}
            onSortChange={(value) => setSortPreferences(prev => ({ ...prev, [user.id]: value }))}
            labels={{ sort: t('recommendationGroup.sort'), priority: t('recommendationGroup.priority'), recent: t('recommendationGroup.recent') }}
          >
            {sortRecommendations(recommendations, sort).map((rec) => (
              <PosterCard
                key={rec.id}
                title={rec.movie.name}
                posterSrc={rec.movie.posterUrl && `https://image.tmdb.org/t/p/w200${rec.movie.posterUrl}`}
                muted={viewMode === 'INACTIVE'}
                priority={rec.priority}
                priorityLabel={t('recommendationGroup.priority')}
                date={formatTerminalDate(rec.createdAt)}
                href={`/recommendation/${rec.id}`}
                onSelect={() => navigate(`/recommendation/${rec.id}`)}
              />
            ))}
          </RecommendationShelf>
        );
      })}
    </Panel>
  );
}
