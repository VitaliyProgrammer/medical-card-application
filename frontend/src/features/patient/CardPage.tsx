import { useState } from 'react';
import { Page } from '../../shared/layout/Page';
import { useProfile } from '../medical-record/api';
import { ErrorState, Loader } from '../../shared/ui/States';
import { AllergiesTab, ConditionsTab } from './ClinicalTabs';
import { ProfileForm } from './ProfileForm';
import styles from './CardPage.module.css';

const tabs = [
  { id: 'profile', label: 'Профіль' },
  { id: 'allergies', label: 'Алергії' },
  { id: 'conditions', label: 'Хронічні стани' },
] as const;

type TabId = (typeof tabs)[number]['id'];

export function CardPage() {
  const [tab, setTab] = useState<TabId>('profile');
  const profile = useProfile('me');

  return (
    <Page title="Моя картка" meta={profile.data?.email} narrow>
      <div className={styles.tabs} role="tablist">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${styles.tab} ${tab === id ? styles.tabActive : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.panel} role="tabpanel">
        {tab === 'profile' &&
          (profile.isPending ? (
            <Loader />
          ) : profile.isError ? (
            <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
          ) : (
            // key: re-create the form (and its local state) when fresh data arrives
            <ProfileForm key={JSON.stringify(profile.data)} profile={profile.data} />
          ))}
        {tab === 'allergies' && <AllergiesTab />}
        {tab === 'conditions' && <ConditionsTab />}
      </div>
    </Page>
  );
}
