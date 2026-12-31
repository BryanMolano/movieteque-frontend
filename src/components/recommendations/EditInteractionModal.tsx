import { useTranslation } from "react-i18next";
import { useState } from "react";
import type { Interaction } from "../../interfaces/Interaction";
import { Dialog } from "../../design";
import { InteractionFields, type InteractionErrors as FormErrors } from "./InteractionFields";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { movietequeApi } from "../../api/MovietequeApi";
import type { Member } from "../../interfaces/Member";
import { useToast } from "../../contexts/ToastContext";
import type { RecommendationComplete } from "../../interfaces/RecommendationComplete";
import { personInGroup } from "../../utils/MemberUtils";

interface EditInteractionModalProps {
  open: boolean;
  onClose: () => void;
  interaction: Interaction | null;
  currentMember: Member | undefined;
  recommendation: RecommendationComplete | null;
}


export function EditInteractionModal({ open, onClose, interaction, currentMember, recommendation }: EditInteractionModalProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [rating, setRating] = useState<string>(interaction?.rating ? interaction.rating.toString() : '');
  const [message, setMessage] = useState<string>(interaction?.response || '');
  const [interactionState, setInteractionState] = useState<'UNSEEN' | 'SEEN' | 'SKIPPED'>(interaction?.state || 'UNSEEN');
  const [interactionType, setInteractionType] = useState<'PUBLIC' | 'PRIVATE'>(interaction?.type || 'PRIVATE');


  const editInteractionMutation = useMutation({

    mutationFn: async () => {
      const response = await movietequeApi.patch(`/interaction/${recommendation?.group?.id}/${interaction?.id}`,
        {
          response: message ? message : null,
          rating: rating ? parseFloat(rating) : null,
          memberId: currentMember?.id,
          recommendationId: interaction?.recommendation?.id,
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
  if (!interaction || !recommendation) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('editInteractionModal.title')}
      subtitle={`#${interaction.number ?? '?'} · ${recommendation.movie.name}`}
      actions={[
        { label: t('editInteractionModal.cancel'), onSelect: onClose },
        { label: t('editInteractionModal.confirm'), tone: 'primary', form: 'edit-interaction', loading: editInteractionMutation.isPending },
      ]}
    >
      <form id="edit-interaction" noValidate className="grid gap-5" onSubmit={(event) => { event.preventDefault(); editInteractionMutation.mutate(); }}>
        <InteractionFields rating={rating} message={message} state={interactionState} type={interactionType} errors={formErrors}
          recommenderLeft={personInGroup(recommendation.user, recommendation.group.members).hasLeft} wasPrivate={interaction.type === 'PRIVATE'}
          onRating={setRating} onMessage={setMessage} onState={setInteractionState} onType={setInteractionType} />
      </form>
    </Dialog>
  );
}
