import { useTranslation } from 'react-i18next';
import { ChoiceInput, RatingInput, TextArea } from '../../design';
import type { InteractionState, InteractionType } from '../../interfaces/Interaction';

export interface InteractionErrors { rating?: string; message?: string; state?: string; type?: string }

interface Props {
  rating: string;
  message: string;
  state: InteractionState;
  type: InteractionType;
  /** Quien recomendó ya no está en el grupo: nadie más leería una privada, así que no se puede elegir. */
  recommenderLeft: boolean;
  /** La que ya era privada puede seguir así. */
  wasPrivate?: boolean;
  errors: InteractionErrors;
  onRating: (value: string) => void;
  onMessage: (value: string) => void;
  onState: (value: InteractionState) => void;
  onType: (value: InteractionType) => void;
}

/** Los cuatro campos de una reseña: los comparten crear y editar. */
export function InteractionFields({ rating, message, state, type, recommenderLeft, wasPrivate, errors, onRating, onMessage, onState, onType }: Props) {
  const { t } = useTranslation();
  const onlyPublic = recommenderLeft && !wasPrivate;
  const typeHint = type === 'PUBLIC'
    ? t(onlyPublic ? 'interactionModal.typeOnlyPublicDesc' : 'interactionModal.typePublicDesc')
    : t(recommenderLeft ? 'interactionModal.typeOnlyMeDesc' : 'interactionModal.typePrivateDesc');
  return (
    <>
      <RatingInput label={t('interactionModal.ratingLabel')} meta={t('common.optional')} hint={t('interactionModal.ratingHelper')} value={rating} onChange={onRating} error={errors.rating} />
      <TextArea label={t('interactionModal.messageLabel')} rows={5} maxLength={2500} value={message} onChange={(e) => onMessage(e.target.value)} placeholder={t('interactionModal.messagePlaceholder')} error={errors.message} />
      <ChoiceInput label={t('interactionModal.stateLabel')} value={state} onChange={onState} error={errors.state}
        options={(['UNSEEN', 'SEEN', 'SKIPPED'] as const).map((value) => ({ value, label: t(`interactionModal.state.${value}`) }))} />
      <ChoiceInput label={t('interactionModal.typeLabel')} value={type} onChange={onType} error={errors.type}
        options={(['PRIVATE', 'PUBLIC'] as const).map((value) => ({ value, label: t(`interactionModal.type.${value}`), disabled: value === 'PRIVATE' && onlyPublic }))}
        hint={typeHint} />
    </>
  );
}
