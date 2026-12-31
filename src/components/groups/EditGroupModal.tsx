import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { movietequeApi } from "../../api/MovietequeApi";
import { useTranslation } from "react-i18next";
import type { Group } from "../../interfaces/Group";
import { useToast } from "../../contexts/ToastContext";
import axios from "axios";
import { Dialog } from "../../design";
import { GroupFields, type GroupErrors as FormErrors } from "./GroupFields";

interface Props {
  open: boolean;
  onClose: () => void;
  group: Group | null | undefined;
}

export function EditGroupModal({ open, onClose, group }: Props) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [name, setName] = useState(group?.name || '');
  const [type, setType] = useState<'PUBLIC' | 'PRIVATE'>(group?.type || 'PRIVATE')
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const editGroupMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await movietequeApi.patch(`/group/${group?.id}`, formData)
      return response.data;
    },
    onSuccess: () => {
      onClose()
      queryClient.invalidateQueries({ queryKey: ['group', group?.id] })
      showToast(t('editGroup.success'), 'success')
    },
    onError: (error) => {
      let serverErrors = {}
      if (axios.isAxiosError(error)) {
        serverErrors = (error.response?.data)?.message;
      }
      if (Array.isArray(serverErrors)) {
        const newErrors: FormErrors = {}
        serverErrors.forEach((msg: string) => {
          if (msg.includes('name'))
            newErrors.name = msg;
          if (msg.includes('type'))
            newErrors.type = msg;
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
    if (!name) return setFormErrors({ ...formErrors, name: t('createGroup.errors.nameRequired') });
    const formData = new FormData();
    formData.append('name', name)
    formData.append('type', type)
    if (imageFile) {
      formData.append('image', imageFile)
    }
    editGroupMutation.mutate(formData)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('editGroup.title')}
      actions={[
        { label: t('createGroup.cancel'), onSelect: onClose },
        { label: t('editGroup.confirm'), tone: 'primary', form: 'edit-group', loading: editGroupMutation.isPending },
      ]}
    >
      <form id="edit-group" className="grid gap-5" onSubmit={handleSubmit}>
        <GroupFields
          name={name}
          type={type}
          image={imageFile}
          currentImage={group?.imgUrl}
          errors={formErrors}
          onName={(value) => {
            setName(value);
            if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
          }}
          onType={setType}
          onImage={setImageFile}
        />
      </form>
    </Dialog>
  );
}
