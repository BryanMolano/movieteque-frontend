import { useNavigate, useParams } from 'react-router-dom';
import { Columns } from '../components/layout/Columns';
import { SystemMessage } from '../design';
import { isForbidden } from '../api/MovietequeApi';
import { useUser } from '../hooks/useUser';
import { useGroup } from '../hooks/useGroup';
import { GroupInfoSidebar } from '../components/groups/GroupInfoSidebar';
import { GroupMembersList } from '../components/groups/GroupMembersList';
import { useEffect } from 'react';
import { RecommendationGroup } from '../components/groups/RecommendationGroup';
import { useTranslation } from 'react-i18next';

export function Group() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data: currentUser } = useUser();
  const { data: group, isLoading, error } = useGroup(id);
  const isAdmin = (group?.members.some(member => member.role === 'Admin' && member.user.id === currentUser?.id));
  const currentMember = (group?.members.find(member => member.user.id === currentUser?.id));
  const navigate = useNavigate();

  const isValidMember = currentMember?.role === 'Admin' || currentMember?.role === 'User'

  useEffect(() => {
    // Desde fuera del grupo el servidor no entrega nada
    if (isForbidden(error)) navigate('/dashboard', { replace: true })
    if (!isLoading && group && currentUser) {
      if (!isValidMember) {
        navigate('/dashboard', { replace: true })
      }
    }
  }, [error, isLoading, group, currentUser, isValidMember, navigate])

  if (isLoading) return <main className="mx-auto max-w-dialog p-4 md:p-8"><SystemMessage kind="loading">{t('groupSidebar.loading')}</SystemMessage></main>;
  if (!group) return null;
  if (!isValidMember) return null;

  return (
    <Columns
      side={<GroupInfoSidebar group={group} isAdmin={isAdmin} currentMember={currentMember} />}
      main={{ id: 'recommendations', label: t('recommendationGroup.title'), content: <RecommendationGroup group={group} members={group.members} /> }}
      list={{ id: 'members', label: t('groupMembers.title'), content: <GroupMembersList group={group} members={group.members} isAdmin={Boolean(isAdmin)} /> }}
    />
  );
}
