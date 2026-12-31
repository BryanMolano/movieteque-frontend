import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "../../contexts/ToastContext";
import type { RecommendationComplete } from "../../interfaces/RecommendationComplete";
import { useState } from 'react';
import { Dialog } from "../../design";
import { InteractionFields, type InteractionErrors as FormErrors } from "./InteractionFields";
import { movietequeApi } from "../../api/MovietequeApi";
import axios from "axios";
import type { Member } from "../../interfaces/Member";
import { personInGroup } from "../../utils/MemberUtils";

interface Props {
  open: boolean;
  onClose: () => void;
  recommendation: RecommendationComplete | null;
  currentMember: Member | undefined;
}

export function InteractionModal({ open, onClose, recommendation, currentMember }: Props) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [rating, setRating] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [interactionState, setInteractionState] = useState<'UNSEEN' | 'SEEN' | 'SKIPPED'>('UNSEEN');
  const [chosenType, setChosenType] = useState<'PUBLIC' | 'PRIVATE'>('PRIVATE');
  const recommenderLeft = Boolean(recommendation && personInGroup(recommendation.user, recommendation.group.members).hasLeft);
  const interactionType = recommenderLeft ? 'PUBLIC' : chosenType;

  const createInteraction = useMutation({

    mutationFn: async () => {
      const response = await movietequeApi.post(`/interaction/${recommendation?.group?.id}/create`,
        {
          response: message ? message : null,
          rating: rating ? parseFloat(rating) : null,
          memberId: currentMember?.id,
          recommendationId: recommendation?.id,
          state: interactionState,
          type: interactionType,
        })
      return response.data;
    },
    onSuccess: () => {
      onClose()
      queryClient.invalidateQueries({ queryKey: ['recommendation', recommendation?.id] });
      showToast(t('interactionModal.saved'), 'success')
    },
    onError: (error) => {
      let serverErrors = {}
      if (axios.isAxiosError(error)) {
        serverErrors = (error.response?.data)?.message;
      }
      if (Array.isArray(serverErrors)) {
        const newErrors: FormErrors = {}
        serverErrors.forEach((msg: string) => {
          if (msg.includes('rating'))
            newErrors.rating = msg;
          if (msg.includes('response'))
            newErrors.message = msg;
          if (msg.includes('state'))
            newErrors.state = msg;
          if (msg.includes('type'))
            newErrors.type = msg;
        });
        setFormErrors(newErrors)
      }
      else {
        showToast(typeof serverErrors === 'string' ? serverErrors : t('common.systemError'), 'error')
      }
    }
  })



  if (!recommendation) return null;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('interactionModal.title')}
      subtitle={recommendation.movie.name}
      actions={[
        { label: t('interactionModal.cancel'), onSelect: onClose },
        { label: t('interactionModal.confirm'), tone: 'primary', form: 'create-interaction', loading: createInteraction.isPending },
      ]}
    >
      <form id="create-interaction" noValidate className="grid gap-5" onSubmit={(event) => { event.preventDefault(); createInteraction.mutate(); }}>
        <InteractionFields rating={rating} message={message} state={interactionState} type={interactionType} recommenderLeft={recommenderLeft} errors={formErrors}
          onRating={setRating} onMessage={setMessage} onState={setInteractionState} onType={setChosenType} />
      </form>
    </Dialog>
  );
}
