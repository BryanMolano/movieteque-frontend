import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { movietequeApi } from "../api/MovietequeApi";
import type { User } from "../interfaces/User";
import type { Group } from "../interfaces/Group";
import { useToast } from "../contexts/ToastContext";
import axios from "axios";
import { useState } from "react";
import { EditUserProfile } from '../components/users/EditUserProfile';
import { useTranslation } from "react-i18next";
import { InviteUserModal } from "../components/users/InviteUserToGroupModal";
import { formatTerminalDate } from "../utils/DateUtils";
import { VerifyEmailModal } from "../components/users/VerifyEmailModal";
import { Avatar, Button, DataList, Panel, PersonRow, RowAction, RowList, SectionHeading, SystemMessage, Toggle } from "../design";

export function UserProfile() {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isInviteUserModalOpen, setIsInviteUserModalOpen] = useState<boolean>(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState<boolean>(false); // Nuevo estado

  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: currentUser } = useUser();
  const isCurrentUserProfile = id === currentUser?.id;

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      return await movietequeApi.post(`/group/${groupId}/joinPublicGroup`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-groups-user', id] });
      showToast(t('userProfile.joinSuccess'), 'success');
    },
    onError: (error) => {
      let serverMessage = t('common.systemError');
      if (axios.isAxiosError(error)) {
        serverMessage = error.response?.data?.message || serverMessage;
        if (Array.isArray(serverMessage)) serverMessage = serverMessage[0];
      }
      showToast(serverMessage, 'error');
    }
  });

  const toggleNotificationsMutation = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/user/activate-desactivate-notifications`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      showToast(t('userProfile.notifSuccess'), 'success');
    },
    onError: () => {
      showToast(t('common.systemError'), 'error');
    }
  });

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/user/${id}`);
      return response.data as User;
    }
  });

  const { data: groups } = useQuery({
    queryKey: ['public-groups-user', id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${id}/get-public-groups`);
      return response.data as Group[];
    }
  });

  if (isLoading || isError) {
    return (
      <main className="mx-auto max-w-dialog p-4 md:p-8">
        <SystemMessage kind={isError ? 'error' : 'loading'}>{isError ? t('userProfile.errorNotFound') : t('userProfile.loadingUser')}</SystemMessage>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-profile grid-cols-[minmax(0,1fr)] gap-10 px-4 pt-12 pb-12 md:pt-14">
      <header className="grid gap-6 sm:grid-cols-[150px_minmax(0,1fr)]">
        <Avatar name={user?.username ?? ''} src={user?.imgUrl} size="xl" />
        <div className="flex min-w-0 flex-col justify-between gap-5">
          <h1 className="wide canto text-title uppercase">{user?.username}</h1>
          <DataList items={[{ label: t('userProfile.memberSince'), value: formatTerminalDate(user?.createdAt) }]} />
          {isCurrentUserProfile && (
            <div><Button variant="bronze" onClick={() => setIsModalOpen(true)}>{`> ${t('userProfile.editProfileBtn')}`}</Button></div>
          )}
          {!isCurrentUserProfile && currentUser && (
            <div><Button variant="primary" onClick={() => setIsInviteUserModalOpen(true)}>{`+ ${t('userProfile.inviteToGroupBtn')}`}</Button></div>
          )}
        </div>
      </header>

      <section className="grid gap-4">
        <SectionHeading>{t('userProfile.bioTitle')}</SectionHeading>
        {user?.description
          ? <p className="max-w-[68ch] text-body whitespace-pre-line wrap-anywhere">{user.description}</p>
          : <SystemMessage inline className="py-0">{t('userProfile.noBioError')}</SystemMessage>}
      </section>

      {isCurrentUserProfile && currentUser && (
        <Panel title={t('userProfile.settingsTitle')}>
          {currentUser.isEmailVerified ? (
            <Toggle
              label={t('userProfile.notificationsLabel')}
              checked={!!currentUser.isNotificationEnable}
              onChange={() => toggleNotificationsMutation.mutate()}
              disabled={toggleNotificationsMutation.isPending}
            />
          ) : (
            <div className="grid justify-items-start gap-4">
              <p className="text-body">{t('userProfile.emailNotVerifiedWarn')}</p>
              <Button onClick={() => setIsVerificationModalOpen(true)}>{`> ${t('userProfile.verifyEmailBtn')}`}</Button>
            </div>
          )}
        </Panel>
      )}

      <section className="grid gap-4">
        <SectionHeading count={groups?.length || 0}>{t('userProfile.publicGroupsTitle')}</SectionHeading>
        {groups?.length === 0 && <SystemMessage inline className="py-0">{t('userProfile.noGroupsMsg')}</SystemMessage>}
        {!!groups?.length && (
          <RowList>
            {groups.map((group) => {
              const isMember = group.members?.some(m => m.user.id === currentUser?.id);
              const isJoining = joinGroupMutation.isPending && joinGroupMutation.variables === group.id;
              const action = isMember ? t('userProfile.goToGroupBtn') : isJoining ? t('userProfile.joiningBtn') : t('userProfile.joinBtn');
              return (
                <PersonRow key={group.id} name={group.name} avatarSrc={group.imgUrl} fallback="/assets/placeholder-group.png">
                  {currentUser && (
                    <RowAction
                      label={action}
                      disabled={!isMember && joinGroupMutation.isPending}
                      onSelect={() => isMember ? navigate(`/groups/${group.id}`) : joinGroupMutation.mutate(group.id)}
                    >
                      {action}
                    </RowAction>
                  )}
                </PersonRow>
              );
            })}
          </RowList>
        )}
      </section>

      <EditUserProfile
        key={`${currentUser?.id}-${isModalOpen}`}
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={currentUser}
      />
      <VerifyEmailModal
        open={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        user={currentUser}
      />
      <InviteUserModal
        open={isInviteUserModalOpen}
        onClose={() => setIsInviteUserModalOpen(false)}
        currentUser={currentUser}
        invitedUser={user}
      />
    </main>
  );
}
