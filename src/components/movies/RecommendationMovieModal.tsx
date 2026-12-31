import { useMutation, useQuery } from "@tanstack/react-query";
import { movietequeApi } from "../../api/MovietequeApi";
import { useUser } from "../../hooks/useUser";
import type { Group } from "../../interfaces/Group";
import { useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { useToast } from "../../contexts/ToastContext";
import type { MovieDetails } from "../../interfaces/MovieDetails";
import { USER_LOCALE } from "../../utils/localeSettings";
import { Dialog, MeterInput, PersonRow, RowAction, RowList, SystemMessage, TextArea } from "../../design";

interface Props {
  open: boolean;
  onClose: () => void;
  movie: MovieDetails | undefined;
}

export function RecommendationMovieModal({ open, onClose, movie }: Props) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { data: currentUser } = useUser();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [priority, setPriority] = useState<number>(1);
  const [message, setMessage] = useState('');
  const { data: groupsToRecommend, isLoading } = useQuery({
    queryKey: ['groups', currentUser?.id],
    queryFn: async () => {
      const response = await movietequeApi.get(`/group/${currentUser?.id}/userGroups`);
      return response.data as Group[];
    }, enabled: open && !!currentUser?.id
  });
  const selectedGroup = groupsToRecommend?.find(g => g.id === selectedGroupId);

  const createRecommendationMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await movietequeApi.post(`/recommendation/${groupId}`,
        {
          movieId: movie?.id,
          moviePoster: movie?.poster_path,
          movieName: movie?.title,
          USER_LOCALE: USER_LOCALE,
          priority: priority,
          message: message
        })
      return response.data;
    },
    onSuccess: () => {
      showToast(t('recommendationModal.sent'), 'success')
      handleClose();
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
  const handleClose = () => {
    setStep(1);
    setSelectedGroupId(null);
    setMessage('');
    setPriority(1);
    onClose();
  }

  if (step === 1) {
    return (
      <Dialog open={open} onClose={handleClose} title={t('recommendationModal.titleStep1')} subtitle={movie?.title} flush actions={[{ label: t('recommendationModal.btnCancel'), onSelect: handleClose }]}>
        {isLoading && <SystemMessage inline kind="loading" className="px-4 sm:px-6">{t('recommendationModal.loadingGroups')}</SystemMessage>}
        {groupsToRecommend?.length === 0 && <SystemMessage inline className="px-4 sm:px-6">{t('recommendationModal.noGroups')}</SystemMessage>}
        {!!groupsToRecommend?.length && (
          <RowList flush>
            {groupsToRecommend.map((group) => (
              <PersonRow key={group.id} name={group.name} avatarSrc={group.imgUrl} fallback="/assets/placeholder-group.png">
                <RowAction
                  label={t('recommendationModal.btnChoose')}
                  onSelect={() => {
                    setSelectedGroupId(group.id);
                    setStep(2);
                  }}
                >
                  {t('recommendationModal.btnChoose')}
                </RowAction>
              </PersonRow>
            ))}
          </RowList>
        )}
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={t('recommendationModal.titleStep2')}
      subtitle={selectedGroup?.name}
      actions={[
        { label: `< ${t('recommendationModal.btnBack')}`, onSelect: () => setStep(1) },
        { label: t('recommendationModal.btnConfirm'), tone: 'primary', form: 'recommend-movie', loading: createRecommendationMutation.isPending },
      ]}
    >
      <form
        id="recommend-movie"
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (selectedGroupId) createRecommendationMutation.mutate(selectedGroupId);
        }}
      >
        <TextArea label={t('recommendationModal.messageLabel')} meta={t('common.optional')} placeholder={t('recommendationModal.messagePlaceholder')} value={message} onChange={(e) => setMessage(e.target.value)} />
        <MeterInput label={t('recommendationModal.priorityLabel')} hint={t('recommendationModal.priorityMax')} value={priority} onChange={setPriority} />
      </form>
    </Dialog>
  );
}
