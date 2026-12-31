import type { ReactNode } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, ButtonLink, PageTitle } from '../design';
import { useTranslation } from 'react-i18next';
import { Footer } from './Footer';

export function LegalAndAbout() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'project';
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto grid w-full max-w-main flex-1 grid-cols-[minmax(0,1fr)] content-start gap-10 px-4 pt-8 pb-16 md:px-8 md:pt-14">
        <div>
          <Button onClick={() => navigate(-1)}>{`< ${t('common.back')}`}</Button>
        </div>

        <PageTitle>
          {activeTab === 'privacy' && t('legal.titlePrivacy')}
          {activeTab === 'terms' && t('legal.titleTerms')}
          {activeTab === 'project' && t('legal.titleProject')}
        </PageTitle>

        {activeTab === 'privacy' && (
          <>
            <Section title={t('legal.privacy.h1')}>
              <p>{t('legal.privacy.p1')}</p>
              <p>{t('legal.privacy.p2')}</p>
            </Section>
            <Section title={t('legal.privacy.h2')}>
              <p className="font-bold">{t('legal.privacy.p3')}</p>
              <p>{t('legal.privacy.p4')}</p>
            </Section>
            <Section title={t('legal.privacy.h3')}>
              <List items={[t('legal.privacy.li1'), t('legal.privacy.li2'), t('legal.privacy.li3')]} />
            </Section>
          </>
        )}

        {activeTab === 'terms' && (
          <>
            <Section title={t('legal.terms.h1')}>
              <p>{t('legal.terms.p1')}</p>
            </Section>
            <Section title={t('legal.terms.h2')}>
              <p>{t('legal.terms.p2')}</p>
            </Section>
          </>
        )}

        {activeTab === 'project' && (
          <>
            <Section title={t('legal.project.h1')}>
              <p>{t('legal.project.p1')}</p>
              <p>{t('legal.project.p2')}</p>
              <p>{t('legal.project.p3')}</p>
            </Section>
            <Section title={t('legal.project.h2')}>
              <List items={[t('legal.project.li1'), t('legal.project.li2'), t('legal.project.li3'), t('legal.project.li4')]} />
            </Section>
            <Section title={t('legal.project.h3')}>
              <p>{t('legal.project.p4')}</p>
            </Section>
            <div className="flex flex-col gap-5 sm:items-start">
              <ButtonLink href="https://github.com/BryanMolano/movieteque" target="_blank" rel="noreferrer">{`> ${t('legal.project.btn')}`}</ButtonLink>
              <ButtonLink href="https://github.com/BryanMolano/movieteque-frontend" target="_blank" rel="noreferrer">{`> ${t('legal.project.btn2')}`}</ButtonLink>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid max-w-[68ch] gap-4 text-body">
      <h2 className="text-heading text-bronze-text">{title}</h2>
      {children}
    </section>
  );
}

/** Cada texto viene de las traducciones como «Etiqueta: explicación». La etiqueta va en negrita. */
function List({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        const end = item.indexOf(':') + 1;
        return (
          <li key={item} className="flex gap-3">
            <span aria-hidden="true" className="text-bronze-text">&gt;</span>
            <span className="min-w-0"><strong>{item.slice(0, end)}</strong>{item.slice(end)}</span>
          </li>
        );
      })}
    </ul>
  );
}
