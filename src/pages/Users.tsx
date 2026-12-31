import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, PersonRow, RowAction, RowList, SearchHeader } from '../design';
import { useSearchUser } from '../hooks/useSearchUser';
import { useUser } from '../hooks/useUser';

export function Users() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: currentUser } = useUser();
  const [searchBar, setSearchBar] = useState('');
  const [textToSearch, setTextToSearch] = useState('');
  const { data: users, isLoading } = useSearchUser(textToSearch);

  useEffect(() => {
    const timer = setTimeout(() => setTextToSearch(searchBar), 500);
    return () => clearTimeout(timer);
  }, [searchBar]);

  return (
    <div className="relative isolate min-h-(--below-bar)">
      <main className="mx-auto grid max-w-dialog grid-cols-[minmax(0,1fr)] content-start gap-6 px-4 pt-12 pb-12 md:pt-14">
        <SearchHeader
          title={t('usersSearch.title')}
          value={searchBar}
          onChange={setSearchBar}
          placeholder={t('usersSearch.placeholder')}
          status={isLoading ? t('usersSearch.searching') : `${users?.length ?? 0} ${t('usersSearch.resultsFound')}`}
          loading={isLoading}
          action={currentUser && <Button variant="bronze" onClick={() => navigate(`/userProfile/${currentUser.id}`)}>{`> ${t('usersSearch.myProfile')}`}</Button>}
        />
        {!!users?.length && (
          <RowList>
            {users.map((user) => (
              <PersonRow key={user.id} name={user.username} avatarSrc={user.imgUrl}>
                <RowAction label={t('usersSearch.viewProfile')} onSelect={() => navigate(`/userProfile/${user.id}`)}>{t('usersSearch.viewProfile')}</RowAction>
              </PersonRow>
            ))}
          </RowList>
        )}
      </main>
    </div>
  );
}
