import { useTranslation } from 'react-i18next';
import type { Member } from '../../interfaces/Member';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { movietequeApi } from '../../api/MovietequeApi';
import type { Group } from '../../interfaces/Group';
import axios from 'axios';
import { useState } from 'react';
import { ActionList, Panel, PersonRow, RowAction, RowList, SystemMessage } from '../../design';
import { useToast } from '../../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { BansModal } from './BansModal';

interface GroupMembersListProps {
  members: Member[];
  isAdmin: boolean;
  group: Group;
}
interface ChangeRolInput {
  groupId: string;
  memberId: string;
  role: string;
}

export function GroupMembersList({ members, isAdmin, group }: GroupMembersListProps) {

  const navigate = useNavigate();
  const { showToast } = useToast();

  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  const sortedMembers = [...(members || [])]
    .sort((a, b) => {
      if (a.role.toLowerCase() === 'admin' && b.role.toLowerCase() !== 'admin') return -1;
      if (a.role.toLowerCase() !== 'admin' && b.role.toLowerCase() === 'admin') return 1;
      return 0;
    });

  const changeMemberRole = useMutation({
    mutationFn: async ({ groupId, memberId, role }: ChangeRolInput) => {
      const response = await movietequeApi.post(`/group/${groupId}/changeMemberRole`, { id: memberId, role: role })
      return response.data;
    },
    onSuccess: (_data, variables) => {
      const { groupId } = variables;
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      queryClient.invalidateQueries({ queryKey: ['group', groupId] });

      showToast(t('groupMembers.roleUpdated'), 'success')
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
    <>
      <Panel as="aside" title={t('groupMembers.title')} cut="right" scroll flush>
        {isAdmin && <ActionList flush actions={[{ id: 'bans', label: t('groupMembers.manageBans'), onSelect: () => setIsModalOpen(true) }]} />}
        {sortedMembers.length === 0 && <SystemMessage inline className="px-4">{t('groupMembers.empty')}</SystemMessage>}

        <RowList flush>
          {sortedMembers.map((member) => {

            if (member.isBanned) return null;
            if (member.role === 'Invited') return null;

            const isMemberAdmin = member.role.toLowerCase() === 'admin';
            const changeRole = (role: 'Admin' | 'User') => changeMemberRole.mutate({ groupId: group.id, memberId: member.id, role });

            return (
              <PersonRow
                key={member.id}
                name={member.nickname || member.user?.username || t('bansModal.anonymous')}
                handle={member.nickname && member.user?.username ? `[${member.user.username}]` : undefined}
                avatarSrc={member.user?.imgUrl}
                strong={isMemberAdmin}
              >
                <RowAction label={t('groupMembers.viewProfile')} onSelect={() => navigate(`/userProfile/${member.user.id}`)}>&gt;</RowAction>
                {isAdmin && (
                  <>
                    <RowAction label={t('groupMembers.makeAdmin')} pressed={isMemberAdmin} disabled={isMemberAdmin} onSelect={() => changeRole('Admin')}>{t('groupMembers.adminBtn')}</RowAction>
                    <RowAction label={t('groupMembers.makeUser')} pressed={!isMemberAdmin} disabled={!isMemberAdmin} onSelect={() => changeRole('User')}>{t('groupMembers.userBtn')}</RowAction>
                  </>
                )}
              </PersonRow>
            );
          })}
        </RowList>
      </Panel>

      <BansModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sortedMembers={sortedMembers}
        group={group}
      />
    </>
  );
}
