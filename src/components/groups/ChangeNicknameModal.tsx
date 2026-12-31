import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { movietequeApi } from "../../api/MovietequeApi";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { Dialog, TextInput } from "../../design";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
  groupId: string;
}

interface FormErrors {
  nickname?: string;
}

export function ChangeMemberNicknameModal({ open, onClose, groupId }: Props) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [nickname, setNickname] = useState('');

  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const changeNicknameMutation = useMutation({
    mutationFn: async (data: { id: string, nickname: string }) => {
      const response = await movietequeApi.patch(`/group/${data.id}/changeNickname`, { nickname: data.nickname });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      onClose();
    },
    onError: (error) => {
      let serverErrors = {}
      if (axios.isAxiosError(error)) {
        serverErrors = (error.response?.data)?.message;
      }
      if (Array.isArray(serverErrors)) {
        const newErrors: FormErrors = {}
        serverErrors.forEach((msg: string) => {
          if (msg.includes('nickname'))
            newErrors.nickname = msg;
        });
        setFormErrors(newErrors)
      }
      else {
        showToast(typeof serverErrors === 'string' ? serverErrors : t('common.systemError'), 'error')
      }
    }
  });

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!nickname) return setFormErrors({ nickname: t('changeNickname.errors.nameRequired') });
    changeNicknameMutation.mutate({ id: groupId, nickname })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('changeNickname.title')}
      actions={[
        { label: t('changeNickname.cancel'), onSelect: onClose },
        { label: t('changeNickname.execute'), tone: 'primary', form: 'change-nickname', loading: changeNicknameMutation.isPending },
      ]}
    >
      <form id="change-nickname" onSubmit={handleSubmit}>
        <TextInput
          label={t('changeNickname.nameLabel')}
          value={nickname}
          onChange={(e) => {
            setNickname(e.target.value);
            if (formErrors.nickname) setFormErrors({ ...formErrors, nickname: undefined });
          }}
          error={formErrors.nickname}
        />
      </form>
    </Dialog>
  );
}
