import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import axios from "axios";
import { movietequeApi } from "../../api/MovietequeApi";
import { useTranslation } from "react-i18next";
import { Dialog } from "../../design";
import { useToast } from "../../contexts/ToastContext";
import { GroupFields, type GroupErrors as FormErrors } from "./GroupFields";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateGroupModal({ open, onClose }: Props) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation(); // Iniciamos el traductor
  const [name, setName] = useState('');
  //confirmar que el default si sea private
  const [type, setType] = useState<'PUBLIC' | 'PRIVATE'>('PRIVATE')
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const createGroupMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await movietequeApi.post('/group', formData)
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-groups'] });
      onClose();
      setName('')
      setImageFile(null)
      setType('PRIVATE')
    },
    onError: (error) => {
      const serverErrors = axios.isAxiosError(error) ? error.response?.data?.message : undefined;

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
        showToast(serverErrors || t('common.systemError'), 'error')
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

    createGroupMutation.mutate(formData)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('createGroup.title')}
      actions={[
        { label: t('createGroup.cancel'), onSelect: onClose },
        { label: t('createGroup.execute'), tone: 'primary', form: 'create-group', loading: createGroupMutation.isPending },
      ]}
    >
      <form id="create-group" className="grid gap-5" onSubmit={handleSubmit}>
        <GroupFields
          name={name}
          type={type}
          image={imageFile}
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
