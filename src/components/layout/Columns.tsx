import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Segmented } from '../../design';

interface Section {
  id: string;
  /** Nombre de su pestaña. */
  label: string;
  content: ReactNode;
  className?: string;
}

interface ColumnsProps {
  /** La ficha: imagen, datos y acciones. */
  side: ReactNode;
  main: Section;
  list: Section;
}

/**
 * Las pantallas de tres columnas. Desde 1200 px se ven la ficha, lo principal y la lista; hasta 1400, la ficha cede 50 px a lo principal.
 * Por debajo no caben: lo principal y la lista comparten sitio y se elige con pestañas. En el teléfono la ficha va encima.
 */
export function Columns({ side, main, list }: ColumnsProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(main.id);
  const sections = [main, list];

  return (
    <main className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-4 p-4 md:h-(--below-bar) md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)] md:p-8 lg:grid-cols-[300px_minmax(0,1fr)_350px] min-[1400px]:grid-cols-[350px_minmax(0,1fr)_350px] lg:grid-rows-1">
      <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] md:row-span-2 lg:row-span-1">{side}</div>
      <Segmented block className="lg:hidden" label={t('common.sections')} value={open} onChange={setOpen} options={sections.map(({ id, label }) => ({ value: id, label }))} />
      {sections.map(({ id, content, className = '' }) => (
        <div key={id} className={`grid min-h-0 grid-cols-[minmax(0,1fr)] ${className} ${id === open ? '' : 'max-lg:hidden'}`}>{content}</div>
      ))}
    </main>
  );
}
