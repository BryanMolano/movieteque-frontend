import type { Member } from "../../interfaces/Member";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { movietequeApi } from "../../api/MovietequeApi";
import { useToast } from "../../contexts/ToastContext";
import type { Group } from "../../interfaces/Group";
import { useTranslation } from "react-i18next";
import { Dialog, PersonRow, RowAction, RowList, SectionHeading, SystemMessage } from "../../design";

interface BansModalProps {
  open: boolean;
  onClose: () => void;
  sortedMembers: Member[];
  group: Group;
}

interface BanMemberInput {
  memberId: string;
}

export function BansModal({ open, onClose, sortedMembers, group }: BansModalProps) {
  const { t } = useTranslation();
  const activeMembers = sortedMembers.filter(m => !m.isBanned && m.role.toLowerCase() !== 'admin');
  const bannedMembers = sortedMembers.filter(m => m.isBanned);
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const banMember = useMutation({
    mutationFn: async ({ memberId }: BanMemberInput) => {
      const response = await movietequeApi.post(`/group/${group.id}/ban`, { id: memberId })
      return response.data;
    },
    onSuccess: (_data, { memberId }) => {
      // queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      queryClient.invalidateQueries({ queryKey: ['group', group.id] });
      showToast(bannedMembers.some(m => m.id === memberId) ? t('bansModal.unbanned') : t('bansModal.banned'), 'success')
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

  const row = (member: Member, action: string, tone: 'default' | 'danger') => (
    <PersonRow
      key={member.id}
      name={member.nickname || member.user?.username || t('bansModal.anonymous')}
      handle={member.nickname && member.user?.username ? `[${member.user.username}]` : undefined}
      avatarSrc={member.user?.imgUrl}
    >
      <RowAction label={action} tone={tone} onSelect={() => banMember.mutate({ memberId: member.id })}>{action}</RowAction>
    </PersonRow>
  );

  return (
    <Dialog open={open} onClose={onClose} title={t('bansModal.title')} actions={[{ label: t('common.close'), onSelect: onClose }]}>
      <div className="grid gap-6">
        <section className="grid gap-4">
          <SectionHeading count={activeMembers.length}>{t('bansModal.activeUsers')}</SectionHeading>
          {activeMembers.length === 0
            ? <SystemMessage inline className="py-0">{t('bansModal.noActiveUsers')}</SystemMessage>
            : <RowList>{activeMembers.map((member) => row(member, t('bansModal.banBtn'), 'danger'))}</RowList>}
        </section>
        <section className="grid gap-4">
          <SectionHeading count={bannedMembers.length}>{t('bansModal.bannedUsers')}</SectionHeading>
          {bannedMembers.length === 0
            ? <SystemMessage inline className="py-0">{t('bansModal.noBannedUsers')}</SystemMessage>
            : <RowList>{bannedMembers.map((member) => row(member, t('bansModal.unbanBtn'), 'default'))}</RowList>}
        </section>
      </div>
    </Dialog>
  );
}
