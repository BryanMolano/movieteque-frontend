import { Dialog, PersonRow, RowAction, RowList, SystemMessage } from "../../design";
import type { Group } from "../../interfaces/Group";
import { useTranslation } from "react-i18next";
import type { User } from "../../interfaces/User";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { movietequeApi } from "../../api/MovietequeApi";
import { useToast } from "../../contexts/ToastContext";
import axios from "axios";

// Interfaz para las props del modal
interface InviteUserModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: User | undefined;
  invitedUser: User | undefined;
}

export function InviteUserModal({ open, onClose, currentUser, invitedUser }: InviteUserModalProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const queryClient = useQueryClient()

  const { data: groupsToInvite, isLoading } = useQuery({
    queryKey: ['groups', currentUser?.id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${currentUser?.id}/userGroups`);
      return response.data as Group[];
    }, enabled: open && !!currentUser?.id
  });
  const { data: groupsAlreadyMember } = useQuery({
    queryKey: ['groups', invitedUser?.id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${invitedUser?.id}/userGroups`);
      return response.data as Group[];
    }, enabled: open && !!invitedUser?.id
  });
  const { data: groupsAlreadyInvited } = useQuery({
    queryKey: ['groups-invited', invitedUser?.id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${invitedUser?.id}/userInvitedGroups`);
      return response.data as Group[];
    }, enabled: open && !!invitedUser?.id
  });



  const inviteUser = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await movietequeApi.post(`/group/${groupId}/invite`, { id: invitedUser?.id })
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', invitedUser?.id] });
      queryClient.invalidateQueries({ queryKey: ['groups-invited', invitedUser?.id] });
      queryClient.invalidateQueries({ queryKey: ['groups', currentUser?.id] });
      showToast(t('inviteModal.sent'), 'success')
    },
    onError: (error) => {
      let serverMessage = t('common.systemError');
      if (axios.isAxiosError(error)) {
        serverMessage = error.response?.data?.message || serverMessage;
        if (Array.isArray(serverMessage)) serverMessage = serverMessage[0];
      }
      showToast(serverMessage, 'error');
    }
  })

  return (
    <Dialog open={open} onClose={onClose} title={t('inviteModal.title')} subtitle={invitedUser?.username} flush actions={[{ label: t('common.close'), onSelect: onClose }]}>
      {isLoading && <SystemMessage inline kind="loading" className="px-4 sm:px-6">{t('inviteModal.loading')}</SystemMessage>}
      {groupsToInvite?.length === 0 && <SystemMessage inline className="px-4 sm:px-6">{t('inviteModal.noGroupsMsg')}</SystemMessage>}
      {!!groupsToInvite?.length && (
        <RowList flush>
          {groupsToInvite.map((group) => {
            const isAlreadyMember = groupsAlreadyMember?.some(gm => gm.id === group.id) ?? false;
            const isAlreadyInvited = groupsAlreadyInvited?.some(gm => gm.id === group.id) ?? false;
            const action = isAlreadyMember ? t('inviteModal.alreadyMemberBtn') : isAlreadyInvited ? t('inviteModal.alreadyInvitedBtn') : t('inviteModal.inviteBtn');
            return (
              <PersonRow key={group.id} name={group.name} avatarSrc={group.imgUrl} fallback="/assets/placeholder-group.png">
                <RowAction label={action} disabled={isAlreadyMember || isAlreadyInvited} onSelect={() => inviteUser.mutate(group.id)}>{action}</RowAction>
              </PersonRow>
            );
          })}
        </RowList>
      )}
    </Dialog>
  );
}
