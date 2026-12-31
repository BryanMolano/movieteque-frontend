import { ActionList, ArtColumn, ArtFrame, DataList, Dialog, Panel, type Action } from '../../design';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import type { Group } from '../../interfaces/Group';
import { useState } from 'react';
import { movietequeApi } from '../../api/MovietequeApi';
import { ChangeMemberNicknameModal } from './ChangeNicknameModal';
import type { Member } from '../../interfaces/Member';
import { EditGroupModal } from './EditGroupModal';
import axios from 'axios';
import { useToast } from '../../contexts/ToastContext';

interface GroupInfoSidebarProps {
  group: Group;
  isAdmin: boolean | undefined;
  currentMember: Member | undefined;
}

const formatTerminalDate = (dateString: string) => {
  if (!dateString) return "??/??/????";
  const datePart = dateString.substring(0, 10);
  const [year, month, day] = datePart.split('-');
  return `${day}/${month}/${year}`;
}

export function GroupInfoSidebar({ group, isAdmin, currentMember }: GroupInfoSidebarProps) {
  const rawDate = group.created_at || group.created_at;
  const memberCount = group.members?.length || 0;
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const { showToast } = useToast();

  const [isExitGroupModalOpen, setIsExitGroupModalOpen] = useState<boolean>(false);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

  const deleteGroupMutation = useMutation({
    mutationFn: async () => {
      await movietequeApi.delete(`/group/${group.id}/deleteGroup`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      setIsDeleteModalOpen(false);
      navigate('/dashboard');
    },
    onError: (error) => {
      console.error(error);
      showToast(t('groupSidebar.deleteError'), 'error');
    }
  });

  const exitGroupMutation = useMutation({
    mutationFn: async () => {
      await movietequeApi.post(`/group/${group.id}/exitGroup`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      showToast(t('groupSidebar.exitSuccess'), 'success')
      setIsExitGroupModalOpen(false);
      navigate('/dashboard');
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

  const [isCopied, setIsCopied] = useState(false);
  const handleCopyInvite = async () => {
    try {
      const response = await movietequeApi.get(`/group/${group.id}/invitation-link`, {});
      const jwt = response.data;
      const inviteUrl = `${window.location.origin}/login?invite=${jwt}`;
      await navigator.clipboard.writeText(inviteUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Error al generar enlace", error);
      showToast(t('groupSidebar.inviteError'), 'error');
    }
  };

  const actions: Action[] = [
    { id: 'invite', label: isCopied ? t('groupSidebar.inviteCopied') : t('groupSidebar.copyInvite'), onSelect: handleCopyInvite },
    { id: 'nickname', label: t('groupSidebar.changeNickname'), onSelect: () => setIsModalOpen(true) },
    ...(isAdmin
      ? [
        { id: 'edit', label: t('groupSidebar.editGroup'), onSelect: () => setIsEditModalOpen(true) },
        { id: 'delete', label: t('groupSidebar.deleteGroup'), sign: '×', tone: 'danger', onSelect: () => setIsDeleteModalOpen(true) } as const,
      ]
      : [{ id: 'exit', label: t('groupSidebar.exitGroup'), sign: '×', tone: 'danger', onSelect: () => setIsExitGroupModalOpen(true) } as const]),
  ];

  return (
    <>
      <Panel as="aside" cut="left" scroll flush footer={<ActionList flush actions={actions} />}>
        <ArtColumn art={<ArtFrame src={group.imgUrl} alt={group.name} />}>
          <h1 className="wide canto text-title uppercase">{group.name || t('groupSidebar.nameFallback')}</h1>
          <DataList
            items={[
              { label: t('groupSidebar.created'), value: formatTerminalDate(rawDate) },
              { label: t('groupSidebar.type'), value: t(group.type === 'PRIVATE' ? 'createGroup.typePrivate' : 'createGroup.typePublic') },
              { label: t('groupSidebar.members'), value: memberCount },
              { label: t('groupSidebar.nickname'), value: currentMember?.nickname || '—' },
            ]}
          />
        </ArtColumn>
      </Panel>

      <ChangeMemberNicknameModal open={isModalOpen} onClose={() => setIsModalOpen(false)} groupId={group.id} />
      <EditGroupModal open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} group={group} />

      <Dialog
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        tone="danger"
        title={t('groupSidebar.deleteModalTitle')}
        subtitle={group.name}
        actions={[
          { label: t('groupSidebar.cancel'), onSelect: () => setIsDeleteModalOpen(false) },
          { label: t('groupSidebar.confirmDelete'), tone: 'danger', loading: deleteGroupMutation.isPending, onSelect: () => deleteGroupMutation.mutate() },
        ]}
      >
        <p>{t('groupSidebar.deleteModalBody')}</p>
      </Dialog>

      <Dialog
        open={isExitGroupModalOpen}
        onClose={() => setIsExitGroupModalOpen(false)}
        tone="danger"
        title={t('groupSidebar.exitModalTitle')}
        subtitle={group.name}
        actions={[
          { label: t('groupSidebar.cancel'), onSelect: () => setIsExitGroupModalOpen(false) },
          { label: t('groupSidebar.confirmExit'), tone: 'danger', loading: exitGroupMutation.isPending, onSelect: () => exitGroupMutation.mutate() },
        ]}
      >
        <p>{t('groupSidebar.exitModalBody')}</p>
      </Dialog>
    </>
  );
}
