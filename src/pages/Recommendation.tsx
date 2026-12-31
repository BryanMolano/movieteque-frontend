import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RecommendationChat } from '../components/recommendations/RecommendationChat';
import { RecommendationInteractions } from '../components/recommendations/RecommendationInteractions';
import { RecommendationSidebar } from '../components/recommendations/RecommendationSidebar';
import { Columns } from '../components/layout/Columns';
import { SystemMessage } from '../design';
import { useRecommendation } from '../hooks/useRecommendation';
import { useUser } from '../hooks/useUser';

export function Recommendation() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { data: currentUser } = useUser();
  const { data: recommendation, isLoading, isError } = useRecommendation(id);
  const isAdminOrOwner = (recommendation?.group?.members?.some(member =>
    (member.role === 'Admin' && member.user.id === currentUser?.id) ||
    (member.user.id === currentUser?.id && recommendation.user.id === member.user.id)));
  const isOwner = (recommendation?.group?.members?.some(member =>
    (member.user.id === currentUser?.id && recommendation.user.id === member.user.id)));
  const currentMember = (recommendation?.group?.members?.find(member => member.user.id === currentUser?.id));
  const navigate = useNavigate();
  const isValidMember = currentMember?.role === 'Admin' || currentMember?.role === 'User'

  if (isError) {
    navigate('/dashboard', { replace: true });
  }
  useEffect(() => {
    if (!isLoading && recommendation && currentUser) {
      if (!isValidMember) {
        navigate('/dashboard', { replace: true })
      }
    }
  }, [isLoading, recommendation, currentUser, isValidMember, navigate])

  if (isLoading) return <main className="mx-auto max-w-dialog p-4 md:p-8"><SystemMessage kind="loading">{t('recSidebar.loading')}</SystemMessage></main>;
  if (!recommendation || !isValidMember) return null;

  return (
    <Columns
      side={<RecommendationSidebar recommendation={recommendation} isAdminOrOwner={isAdminOrOwner} currentMember={currentMember} />}
      main={{ id: 'chat', label: t('chat.title'), className: 'max-md:h-[78dvh]', content: <RecommendationChat currentMember={currentMember} recommendation={recommendation} /> }}
      list={{ id: 'interactions', label: t('interactions.title'), content: <RecommendationInteractions recommendation={recommendation} isOwner={isOwner} currentMember={currentMember} /> }}
    />
  );
}
