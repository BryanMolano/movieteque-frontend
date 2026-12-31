import { useTranslation } from "react-i18next";
import type { Member } from "../../interfaces/Member";
import type { RecommendationComplete } from "../../interfaces/RecommendationComplete";
import { useState } from "react";
import type { Interaction } from "../../interfaces/Interaction";
import { Dialog, InteractionCard, Panel, Segmented, SystemMessage } from "../../design";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { movietequeApi } from "../../api/MovietequeApi";
import { useToast } from "../../contexts/ToastContext";
import { EditInteractionModal } from "./EditInteractionModal";
import { ViewInteractionModal } from "./ViewInteractionModal";
import { formatTerminalDate } from "../../utils/DateUtils";
import { personInGroup } from "../../utils/MemberUtils";

interface RecommendationInteractionsProps {
  recommendation: RecommendationComplete | null;
  isOwner: boolean | undefined;
  currentMember: Member | undefined;
}
export function RecommendationInteractions({ recommendation, isOwner, currentMember }: RecommendationInteractionsProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [interactionToView, setInteractionToView] = useState<Interaction | null>(null);
  const [interactionToEdit, setInteractionToEdit] = useState<Interaction | null>(null);
  const [interactionToDelete, setInteractionToDelete] = useState<Interaction | null>(null);

  //filtrado
  const [showCurrentUserInteractions, setShowCurrentUserInteractions] = useState<boolean>(false);
  const [stateOption, setStateOption] = useState<'ALL' | 'SEEN' | 'UNSEEN' | 'SKIPPED'>('ALL');
  const [privacySortingOption, setPrivacySortingOption] = useState<'PUBLIC' | 'PRIVATE'>('PRIVATE');
  const [sortingOption, setSortingOption] = useState<'DATE' | 'RATING'>('DATE');

  const processedInteractions = (recommendation?.interactions || [])
    .filter(interaction => {
      if (showCurrentUserInteractions) return interaction.user.id === currentMember?.user?.id;
      else if (!showCurrentUserInteractions) return true;
    })
    .filter(interaction => {
      if (stateOption === 'SEEN') return interaction.state === 'SEEN';
      else if (stateOption === 'UNSEEN') return interaction.state === 'UNSEEN';
      else if (stateOption === 'SKIPPED') return interaction.state === 'SKIPPED';
      else if (stateOption === 'ALL') return true;
    })
    .filter(interaction => {
      if (interaction.user.id === currentMember?.user?.id) return true;
      if (!isOwner) return interaction.type === 'PUBLIC';
      if (privacySortingOption === 'PUBLIC') return interaction.type === 'PUBLIC';
      else if (privacySortingOption === 'PRIVATE') return interaction.type === 'PRIVATE';
    })
    .sort((a, b) => {
      if (sortingOption === 'RATING') {
        const ratingA = a.rating || 0;
        const ratingB = b.rating || 0;
        return ratingB - ratingA;
      } else {
        const tiempoA = new Date(a.createdAt).getTime();
        const tiempoB = new Date(b.createdAt).getTime();
        return tiempoB - tiempoA;
      }
    })

  const DeleteInteractionMutation = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/interaction/${recommendation?.group.id}/delete`, { id: interactionToDelete?.id })
      return response.data;
    },
    onSuccess: () => {
      showToast(t('interactions.deleted'), 'success');
      queryClient.invalidateQueries({ queryKey: ['recommendation', recommendation?.id] });
      setInteractionToDelete(null);
    },
    onError: (error) => {
      let serverMessage = t('common.systemError');
      if (axios.isAxiosError(error)) {
        serverMessage = error.response?.data?.message || serverMessage;
        if (Array.isArray(serverMessage)) serverMessage = serverMessage[0];
      }
      showToast(serverMessage, 'error');
    }
  });

  const canChange = recommendation?.recommendationState === 'Active';

  return (
    <>
      <Panel as="aside" title={t('interactions.title')} cut="right" scroll flush>
        <div className="divide-y-2 divide-line">
          <Segmented block flush size="sm" label={t('interactions.filterWho')} value={showCurrentUserInteractions ? 'MINE' : 'ALL'} onChange={(value) => setShowCurrentUserInteractions(value === 'MINE')}
            options={[{ value: 'ALL', label: t('interactions.filterAll') }, { value: 'MINE', label: t('interactions.filterMine') }]} />
          <Segmented block flush size="sm" label={t('interactions.filterSort')} value={sortingOption} onChange={setSortingOption}
            options={[{ value: 'DATE', label: t('interactions.sortDate') }, { value: 'RATING', label: t('interactions.sortRating') }]} />
          {isOwner && (
            <Segmented block flush size="sm" label={t('interactions.filterPrivacy')} value={privacySortingOption} onChange={setPrivacySortingOption}
              options={[{ value: 'PUBLIC', label: t('interactions.typePublic') }, { value: 'PRIVATE', label: t('interactions.typePrivate') }]} />
          )}
          <Segmented block flush size="sm" label={t('interactions.filterState')} value={stateOption} onChange={setStateOption}
            options={[{ value: 'ALL', label: t('interactions.stateAll') }, { value: 'SEEN', label: t('interactions.stateSeen') }, { value: 'UNSEEN', label: t('interactions.stateUnseen') }, { value: 'SKIPPED', label: t('interactions.stateSkipped') }]} />
        </div>

        <div className="grid gap-4 p-4">
          {processedInteractions.length === 0 && <SystemMessage inline>{t('interactions.empty')}</SystemMessage>}
          {processedInteractions.map((interaction) => {
            const own = interaction.user.id === currentMember?.user?.id;
            const { name, hasLeft } = personInGroup(interaction.user, recommendation?.group.members ?? []);
            return (
              <InteractionCard
                key={interaction.id}
                own={own}
                author={name}
                note={hasLeft ? t('groupMembers.left') : undefined}
                avatarSrc={interaction.user.imgUrl}
                number={interaction.number}
                date={formatTerminalDate(interaction.createdAt)}
                rating={interaction.rating || null}
                state={t(`interactionModal.state.${interaction.state}`)}
                visibility={t(`interactionModal.type.${interaction.type}`)}
                onView={() => setInteractionToView(interaction)}
                onEdit={own && canChange ? () => setInteractionToEdit(interaction) : undefined}
                onDelete={own && canChange ? () => setInteractionToDelete(interaction) : undefined}
                labels={{ view: t('interactions.btnView'), edit: t('interactions.btnEdit'), delete: t('interactions.btnDelete') }}
              />
            );
          })}
        </div>
      </Panel>

      <EditInteractionModal
        key={interactionToEdit ? interactionToEdit.id : 'no-interaction-to-edit'}
        open={Boolean(interactionToEdit)}
        onClose={() => setInteractionToEdit(null)}
        interaction={interactionToEdit}
        currentMember={currentMember}
        recommendation={recommendation}
      />
      <ViewInteractionModal
        key={interactionToView ? interactionToView.id : 'no-interaction-to-view'}
        open={Boolean(interactionToView)}
        onClose={() => setInteractionToView(null)}
        interaction={interactionToView}
        currentMember={currentMember}
        recommendation={recommendation}
      />
      <Dialog
        open={Boolean(interactionToDelete)}
        onClose={() => setInteractionToDelete(null)}
        tone="danger"
        title={t('interactions.deleteTitle')}
        actions={[
          { label: t('interactions.cancel'), onSelect: () => setInteractionToDelete(null) },
          { label: t('interactions.confirmDelete'), tone: 'danger', loading: DeleteInteractionMutation.isPending, onSelect: () => DeleteInteractionMutation.mutate() },
        ]}
      >
        <p>{t('interactions.deleteBody')}</p>
      </Dialog>
    </>
  );
}
