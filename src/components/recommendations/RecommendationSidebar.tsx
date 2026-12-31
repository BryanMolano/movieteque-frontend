import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ActionList, ArtColumn, ArtFrame, DataList, Dialog, Panel, Priority, type Action } from '../../design';
import type { RecommendationComplete } from '../../interfaces/RecommendationComplete';
import type { Member } from '../../interfaces/Member';
import { useState } from 'react';
import { movietequeApi } from '../../api/MovietequeApi';
import axios from 'axios';
import { useToast } from '../../contexts/ToastContext';
import { InteractionModal } from './InteractionModal';

interface RecommendationSidebarProps {
  recommendation: RecommendationComplete;
  isAdminOrOwner: boolean | undefined;
  currentMember: Member | undefined;
}

export function RecommendationSidebar({ recommendation, isAdminOrOwner, currentMember }: RecommendationSidebarProps) {
  const rawDate = recommendation.createdAt;
  const { t } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isInteractionModalOpen, setIsInteractionModalOpen] = useState<boolean>(false);
  const [isActivationDesactivationModalOpen, setIsActivationDesactivationModalOpen] = useState<boolean>(false);

  const isActive = recommendation.recommendationState === 'Active';

  const ActivateDesactivateRecommendation = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/recommendation/${recommendation.group.id}/activate-desactivate`, { id: recommendation.id })
      return response.data;
    },
    onSuccess: (data) => {
      if (data === 'activated') {
        showToast(t('recSidebar.activated'), 'success');
        queryClient.invalidateQueries({ queryKey: ['recommendation', recommendation.id] });
        setIsActivationDesactivationModalOpen(false);
        navigate(`/recommendation/${recommendation.id}`);
      }
      else if (data === 'deactivated') {
        showToast(t('recSidebar.deactivated'), 'success');
        queryClient.invalidateQueries({ queryKey: ['user-groups'] });
        setIsActivationDesactivationModalOpen(false);
        navigate(`/groups/${recommendation.group.id}`);
      }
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

  const { movie } = recommendation;
  const closeConfirm = () => setIsActivationDesactivationModalOpen(false);

  const actions: Action[] = [{ id: 'movie', label: t('recSidebar.goToMovie'), onSelect: () => navigate(`/movie/${movie.id}`) }];
  if (isActive) actions.push({ id: 'interact', label: t('recSidebar.interact'), sign: '+', tone: 'primary', onSelect: () => setIsInteractionModalOpen(true) });
  if (isAdminOrOwner) {
    actions.push(isActive
      ? { id: 'toggle', label: t('recSidebar.deactivate'), sign: '×', tone: 'danger', onSelect: () => setIsActivationDesactivationModalOpen(true) }
      : { id: 'toggle', label: t('recSidebar.activate'), tone: 'primary', onSelect: () => setIsActivationDesactivationModalOpen(true) });
  }

  return (
    <>
      <Panel as="aside" cut="left" scroll flush footer={<ActionList flush actions={actions} />}>
        <ArtColumn
          art={
            <ArtFrame shape="poster" src={movie.posterUrl && `https://image.tmdb.org/t/p/w500${movie.posterUrl}`} alt={movie.name} className={isActive ? undefined : 'grayscale'}>
              <Priority value={recommendation.priority} withMeter label={t('recSidebar.priority')} />
            </ArtFrame>
          }
        >
          <h1 className="wide canto text-title uppercase">{movie.name}</h1>
          <DataList items={[{ label: t('recSidebar.date'), value: formatTerminalDate(rawDate) }]} />
        </ArtColumn>
      </Panel>

      <InteractionModal
        open={isInteractionModalOpen}
        onClose={() => setIsInteractionModalOpen(false)}
        recommendation={recommendation}
        currentMember={currentMember}
      />

      <Dialog
        open={isActivationDesactivationModalOpen}
        onClose={closeConfirm}
        tone={isActive ? 'danger' : 'default'}
        title={isActive ? t('recSidebar.deactivateTitle') : t('recSidebar.activateTitle')}
        actions={[
          { label: t('recSidebar.cancel'), onSelect: closeConfirm },
          { label: isActive ? t('recSidebar.confirmDeactivate') : t('recSidebar.confirmActivate'), tone: isActive ? 'danger' : 'primary', loading: ActivateDesactivateRecommendation.isPending, onSelect: () => ActivateDesactivateRecommendation.mutate() },
        ]}
      >
        <p>{isActive ? t('recSidebar.deactivateBody') : t('recSidebar.activateBody')}</p>
      </Dialog>
    </>
  );
}

const formatTerminalDate = (dateString: string) => {
  if (!dateString) return "??/??/????";
  const datePart = dateString.substring(0, 10);
  const [year, month, day] = datePart.split('-');
  return `${day}/${month}/${year}`;
}
