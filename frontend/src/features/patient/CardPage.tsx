import { useState } from 'react';
import { Page } from '../../shared/layout/Page';
import { useProfile } from '../medical-record/api';
import { ErrorState, Loader } from '../../shared/ui/States';
import { AllergiesTab, ConditionsTab } from './ClinicalTabs';
import { ProfileForm } from './ProfileForm';
import styles from './CardPage.module.css';
import { useT } from '../../shared/i18n';

const TABS = ['profile', 'allergies', 'conditions'] as const;

type TabId = (typeof TABS)[number];

export function CardPage() {
  const t = useT();
  const [tab, setTab] = useState<TabId>('profile');
  const profile = useProfile('me');

  return (
    <Page title={t.card.title} narrow>
      <div className={styles.tabs} role="tablist">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${styles.tab} ${tab === id ? styles.tabActive : ''}`}
            onClick={() => setTab(id)}
          >
            {t.card.tabs[id]}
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
