import { useTranslation } from 'react-i18next';
import { ChoiceInput, FileInput, TextInput } from '../../design';
import type { Group } from '../../interfaces/Group';

export interface GroupErrors { name?: string; type?: string }

interface Props {
  name: string;
  type: Group['type'];
  image: File | null;
  /** La imagen que ya tiene el grupo. */
  currentImage?: string | null;
  errors: GroupErrors;
  onName: (value: string) => void;
  onType: (value: Group['type']) => void;
  onImage: (value: File) => void;
}

/** Los tres campos de un grupo: los comparten crear y editar. */
export function GroupFields({ name, type, image, currentImage, errors, onName, onType, onImage }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <TextInput label={t('createGroup.nameLabel')} value={name} onChange={(e) => onName(e.target.value)} error={errors.name} />
      <ChoiceInput label={t('createGroup.typeLabel')} value={type} onChange={onType} error={errors.type}
        options={[{ value: 'PUBLIC', label: t('createGroup.typePublic') }, { value: 'PRIVATE', label: t('createGroup.typePrivate') }]} />
      <FileInput label={t('createGroup.imageLabel')} buttonLabel={t('createGroup.selectImage')} emptyLabel={t('createGroup.noImage')}
        file={image} previewSrc={currentImage}
        onChange={(e) => { if (e.target.files?.[0]) onImage(e.target.files[0]); }} />
    </>
  );
}
