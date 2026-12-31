import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { movietequeApi } from '../api/MovietequeApi';
import { useEffect, useState } from 'react';
import { CreateGroupModal } from '../components/groups/CreateGroupModal';
import axios from 'axios';
import { useToast } from '../contexts/ToastContext';
import { useUser } from '../hooks/useUser';
import { InvitationsModal } from '../components/groups/InvitationsModal';
import { Footer } from '../utils/Footer';
import { Avatar, Button, Dialog, Dither, GroupCard, PageTitle, SystemMessage } from '../design';

interface Group {
  id: string;
  name: string;
  type: 'PRIVATE' | 'PUBLIC';
  created_at: string;
  membersCount: number;
  imgUrl: string;
}

export function Dashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [isInvitationsModalOpen, setIsInvitationsModalOpen] = useState<boolean>(false)
  const queryClient = useQueryClient()
  const { showToast } = useToast();
  const { data: currentUser } = useUser();

  const [pendingToken, setPendingToken] = useState<string | null>(
    localStorage.getItem('pending-invite')
  )

  const { data: inviteData, isError: isInviteError } = useQuery({
    queryKey: ['verify-invite', pendingToken],
    queryFn: async () => {
      try {
        const response = await movietequeApi.get(`/group/verify-invitation/${pendingToken}`)
        return response.data;
      }
      catch (error) {
        localStorage.removeItem('pending-invite');
        setPendingToken(null);
      }
    },
    enabled: !!pendingToken,
    retry: false
  })

  const joinGroupMutation = useMutation({
    mutationFn: async () => {
      return await movietequeApi.post('/group/joinbylink', { jwt: pendingToken });
    },
    onSuccess: () => {
      localStorage.removeItem('pending-invite');
      setPendingToken(null);
      queryClient.invalidateQueries({ queryKey: ['user-groups'] })
      showToast(t('dashboard.inviteModal.successJoin'), 'success');
    },
    onError: (error) => {
      localStorage.removeItem('pending-invite');
      setPendingToken(null);
      let serverMessage = t('dashboard.inviteModal.systemError');
      if (axios.isAxiosError(error)) {
        serverMessage = error.response?.data?.message || serverMessage;
        if (Array.isArray(serverMessage)) serverMessage = serverMessage[0];
      }
      showToast(serverMessage, 'error');
    }
  });

  const handleRejectInvite = () => {
    localStorage.removeItem('pending-invite');
    setPendingToken(null);
  };

  const { data: groups, isLoading, isError } = useQuery({
    queryKey: ['user-groups'],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${currentUser?.id}/userGroups`);
      return response.data as Group[];
    }, enabled: !!currentUser
  });

  return (
    <div className="relative isolate flex min-h-(--below-bar) flex-col">
      <Dither />

      <main className="mx-auto grid w-full max-w-main grid-cols-[minmax(0,1fr)] content-start gap-8 px-4 pt-12 pb-16 md:pt-14">
        <PageTitle actions={<Button onClick={() => setIsInvitationsModalOpen(true)}>{`> ${t('dashboard.invitations')}`}</Button>}>
          {t('dashboard.title')}
        </PageTitle>

        {isLoading && <SystemMessage kind="loading">{t('dashboard.loading')}</SystemMessage>}
        {isError && <SystemMessage kind="error">{t('dashboard.error')}</SystemMessage>}
        {groups?.length === 0 && <SystemMessage>{t('dashboard.empty')}</SystemMessage>}

        {!!groups?.length && (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                name={group.name}
                imageSrc={group.imgUrl}
                type={t(group.type === 'PUBLIC' ? 'createGroup.typePublic' : 'createGroup.typePrivate')}
                members={group.membersCount}
                created={group.created_at}
                labels={{ type: t('dashboard.type'), members: t('dashboard.users'), created: t('dashboard.created') }}
                href={`/groups/${group.id}`}
                onSelect={() => navigate(`/groups/${group.id}`)}
              />
            ))}
          </div>
        )}

        {!isLoading && !isError && groups && (
          <div>
            <Button variant="primary" size="lg" className="max-sm:w-full" onClick={() => setIsModalOpen(true)}>{`+ ${t('dashboard.createGroupBtn')}`}</Button>
          </div>
        )}
      </main>

      <InvitationsModal open={isInvitationsModalOpen} onClose={() => setIsInvitationsModalOpen(false)} user={currentUser} />
      <CreateGroupModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <Dialog
        open={!!inviteData}
        onClose={handleRejectInvite}
        title={t('dashboard.inviteModal.title')}
        actions={[
          { label: t('dashboard.inviteModal.rejectBtn'), onSelect: handleRejectInvite },
          { label: t('dashboard.inviteModal.acceptBtn'), tone: 'primary', loading: joinGroupMutation.isPending, onSelect: () => joinGroupMutation.mutate() },
        ]}
      >
        <div className="flex items-center gap-4">
          <Avatar name="" size="lg" src={inviteData?.groupImgUrl} fallback="/assets/placeholder-group.png" />
          <p>{t('dashboard.inviteModal.body1')}<strong>{inviteData?.inviterNickname}</strong>{t('dashboard.inviteModal.body2')} <strong>{inviteData?.groupName}</strong>.</p>
        </div>
      </Dialog>

      <Footer />
    </div>
  );
}
