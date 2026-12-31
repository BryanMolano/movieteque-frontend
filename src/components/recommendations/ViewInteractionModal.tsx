import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Dialog, ReviewTicket } from "../../design";
import type { Interaction } from "../../interfaces/Interaction";
import type { Member } from "../../interfaces/Member";
import type { RecommendationComplete } from "../../interfaces/RecommendationComplete";
import { formatTerminalDate } from "../../utils/DateUtils";

interface ViewInteractionModalProps {
  open: boolean;
  onClose: () => void;
  interaction: Interaction | null;
  currentMember: Member | undefined;
  recommendation: RecommendationComplete | null;
}

export function ViewInteractionModal({ open, onClose, interaction, recommendation }: ViewInteractionModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!interaction) return null;
  const author = interaction.member?.nickname || interaction.member?.user?.username || t('viewInteraction.anonymousUser');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('viewInteraction.title')}
      subtitle={`#${interaction.number ?? '?'} · ${author}`}
      actions={[
        { label: `> ${t('viewInteraction.goToProfile')}`, onSelect: () => { onClose(); navigate(`/userProfile/${interaction.member?.user?.id}`); } },
        { label: t('viewInteraction.okButton'), tone: 'primary', onSelect: onClose },
      ]}
    >
      <ReviewTicket
        title={recommendation?.movie.name ?? t('viewInteraction.unknownMovie')}
        author={author}
        rating={interaction.rating || null}
        labels={{ by: t('viewInteraction.by'), noRating: t('viewInteraction.noRating'), noText: t('viewInteraction.noResponse') }}
        data={[
          { label: t('viewInteraction.metadata.state'), value: t(`interactionModal.state.${interaction.state}`) },
          { label: t('viewInteraction.metadata.type'), value: t(`interactionModal.type.${interaction.type}`) },
          { label: t('viewInteraction.metadata.created'), value: formatTerminalDate(interaction.createdAt) },
          { label: t('viewInteraction.metadata.edited'), value: formatTerminalDate(interaction.updatedAt) },
        ]}
      >
        {interaction.response}
      </ReviewTicket>
    </Dialog>
  );
}
