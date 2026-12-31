import { Dialog, PersonRow, RowAction, RowList, SystemMessage } from "../../design";
import type { Group } from "../../interfaces/Group";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { movietequeApi } from "../../api/MovietequeApi";
import type { User } from "../../interfaces/User";
import axios from "axios";
import { useToast } from "../../contexts/ToastContext";

interface InvitationsModalProps {
  open: boolean;
  onClose: () => void;
  user: User | undefined;
}

export function InvitationsModal({ open, onClose, user }: InvitationsModalProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const queryClient = useQueryClient()

  const { data: invitations, isLoading } = useQuery({
    queryKey: ['groups-invited', user?.id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${user?.id}/userInvitedGroups`);
      return response.data as Group[];
    }, enabled: open && !!user?.id
  });

  const acceptInvitation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await movietequeApi.post(`/group/${groupId}/acceptInvitation`, { id: user?.id })
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      queryClient.invalidateQueries({ queryKey: ['groups-invited', user?.id] });
      showToast(t('invitationsModal.accepted'), 'success')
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

  const rejectInvitation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await movietequeApi.post(`/group/${groupId}/deleteMember`, { id: user?.id })
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      queryClient.invalidateQueries({ queryKey: ['groups-invited', user?.id] });
      showToast(t('invitationsModal.rejected'), 'success')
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
    <Dialog open={open} onClose={onClose} title={t('invitationsModal.title')} flush actions={[{ label: t('common.close'), onSelect: onClose }]}>
      {isLoading && <SystemMessage inline kind="loading" className="px-4 sm:px-6">{t('invitationsModal.loading')}</SystemMessage>}
      {invitations?.length === 0 && <SystemMessage inline className="px-4 sm:px-6">{t('invitationsModal.noInvitationsMsg')}</SystemMessage>}
      {!!invitations?.length && (
        <RowList flush>
          {invitations.map((group) => (
            <PersonRow key={group.id} name={group.name} avatarSrc={group.imgUrl} fallback="/assets/placeholder-group.png">
              <RowAction label={t('invitationsModal.rejectBtn')} tone="danger" onSelect={() => rejectInvitation.mutate(group.id)}>{t('invitationsModal.rejectBtn')}</RowAction>
              <RowAction label={t('invitationsModal.acceptBtn')} onSelect={() => acceptInvitation.mutate(group.id)}>{t('invitationsModal.acceptBtn')}</RowAction>
            </PersonRow>
          ))}
        </RowList>
      )}
    </Dialog>
  );
}
