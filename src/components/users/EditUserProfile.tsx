import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { movietequeApi } from "../../api/MovietequeApi";
import { useTranslation } from "react-i18next";
import type { User } from "../../interfaces/User";
import axios from "axios";
import { useToast } from "../../contexts/ToastContext";
import { Dialog, FileInput, SectionHeading, TextArea, TextInput } from "../../design";

interface Props {
  open: boolean;
  onClose: () => void;
  user: User | null | undefined;
}

interface FormErrors {
  username?: string;
  description?: string;
  oldPassword?: string;
  newPassword?: string;
}
export function EditUserProfile({ open, onClose, user }: Props) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [username, setUserName] = useState(user?.username || '');
  const [description, setDescription] = useState(user?.description || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const editUserProfileMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await movietequeApi.patch('/user', formData)
      return response.data;
    },
    onSuccess: () => {
      onClose();
      queryClient.invalidateQueries({ queryKey: ['user', user?.id] })
      showToast(t('editUserProfile.success'), 'success')
    },
    onError: (error) => {
      const backendMessage = axios.isAxiosError(error) ? error.response?.data?.message : undefined;

      if (Array.isArray(backendMessage)) {
        const newErrors: FormErrors = {}
        backendMessage.forEach((msg: string) => {
          if (msg.toLowerCase().includes('username'))
            newErrors.username = msg;
          if (msg.includes('description'))
            newErrors.description = msg;
          if (msg.includes('oldPassword'))
            newErrors.oldPassword = msg;
          if (msg.includes('newPassword'))
            newErrors.newPassword = msg;
        });
        setFormErrors(newErrors)
      }
      else if (typeof backendMessage === 'string' && backendMessage.toLowerCase().includes('username')) {
        setFormErrors({ username: backendMessage });
      }
      else {
        showToast(backendMessage || t('common.systemError'), 'error');
      }
    }
  });

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!username) return setFormErrors({ ...formErrors, username: t('validation.usernameRequired') });
    const formData = new FormData();
    formData.append('username', username)
    formData.append('description', description)
    if (oldPassword && newPassword) {
      formData.append('oldPassword', oldPassword)
      formData.append('newPassword', newPassword)
    }
    if (imageFile) {
      formData.append('image', imageFile)
    }

    editUserProfileMutation.mutate(formData)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('editUserProfile.title')}
      actions={[
        { label: t('editUserProfile.cancelBtn'), onSelect: onClose },
        { label: t('editUserProfile.executeBtn'), tone: 'primary', form: 'edit-profile', loading: editUserProfileMutation.isPending },
      ]}
    >
      <form id="edit-profile" className="grid gap-5" onSubmit={handleSubmit}>
        <TextInput
          label={t('editUserProfile.usernameLabel')}
          autoComplete="username"
          value={username}
          onChange={(e) => {
            setUserName(e.target.value);
            if (formErrors.username) setFormErrors({ ...formErrors, username: undefined });
          }}
          error={formErrors.username}
        />
        <TextArea
          label={t('editUserProfile.descriptionLabel')}
          maxLength={400}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (formErrors.description) setFormErrors({ ...formErrors, description: undefined });
          }}
          error={formErrors.description}
        />
        <FileInput
          label={t('editUserProfile.imageLabel')}
          buttonLabel={t('editUserProfile.selectImageBtn')}
          emptyLabel={t('createGroup.noImage')}
          file={imageFile}
          previewSrc={user?.imgUrl}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              setImageFile(e.target.files[0]);
            }
          }}
        />

        <SectionHeading className="mt-3">{t('editUserProfile.passwordTitle')}</SectionHeading>
        <p className="text-data text-fg-muted">{t('editUserProfile.passwordHint')}</p>
        <TextInput
          label={t('editUserProfile.oldPasswordLabel')}
          type="password"
          autoComplete="current-password"
          value={oldPassword}
          onChange={(e) => {
            setOldPassword(e.target.value);
            if (formErrors.oldPassword) setFormErrors({ ...formErrors, oldPassword: undefined });
          }}
          error={formErrors.oldPassword}
        />
        <TextInput
          label={t('editUserProfile.newPasswordLabel')}
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (formErrors.newPassword) setFormErrors({ ...formErrors, newPassword: undefined });
          }}
          error={formErrors.newPassword}
        />
      </form>
    </Dialog>
  );
}
