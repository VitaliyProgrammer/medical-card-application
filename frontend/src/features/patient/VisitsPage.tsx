import { useCurrentUser } from '../../shared/auth/useAuth';
import { Page } from '../../shared/layout/Page';
import { pluralize } from '../../shared/lib/format';
import { Card } from '../../shared/ui/Card';
import { ErrorState, Loader } from '../../shared/ui/States';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useAllergies, useConditions, useVisits } from '../medical-record/api';
import { VisitTimeline } from '../medical-record/VisitTimeline';
import styles from './VisitsPage.module.css';

export function VisitsPage() {
  const user = useCurrentUser();
  const visits = useVisits('me');
  const allergies = useAllergies('me');
  const conditions = useConditions('me');
  const count = visits.data?.length ?? 0;

  return (
    <Page
      title="Візити"
      meta={visits.data ? `${count} ${pluralize(count, ['візит', 'візити', 'візитів'])}` : undefined}
      actions={<ExportPdfButton patient="me" patientName={user.fullName} />}
    >
      <div className={styles.layout}>
        <Card title="Історія візитів">
          {visits.isPending ? (
            <Loader />
          ) : visits.isError ? (
            <ErrorState error={visits.error} onRetry={() => visits.refetch()} />
          ) : (
            <VisitTimeline visits={visits.data} detailed />
          )}
        </Card>

        <Card title="Виписка з медичної картки" className={styles.extract}>
          <p className={styles.extractText}>
            PDF-документ для іншого лікаря чи лікарні. Формується з актуальних даних у момент завантаження.
          </p>
          <ul className={styles.extractList}>
            <li>
              <span>Особисті дані та екстрений контакт</span>
            </li>
            <li>
              <span>Алергії</span>
              <b>{allergies.data?.length ?? '…'}</b>
            </li>
            <li>
              <span>Хронічні стани</span>
              <b>{conditions.data?.length ?? '…'}</b>
            </li>
            <li>
              <span>Візити з показниками та нотатками</span>
              <b>{visits.data?.length ?? '…'}</b>
            </li>
          </ul>
          <ExportPdfButton patient="me" patientName={user.fullName} />
        </Card>
      </div>
    </Page>
  );
}
