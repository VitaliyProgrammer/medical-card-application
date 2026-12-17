import { Page } from '../../shared/layout/Page';
import { Card } from '../../shared/ui/Card';
import { ErrorState, Loader } from '../../shared/ui/States';
import { useVisits } from '../medical-record/api';
import { VisitTimeline } from '../medical-record/VisitTimeline';
import { useT } from '../../shared/i18n';

export function VisitsPage() {
  const t = useT();
  const visits = useVisits('me');
  const count = visits.data?.length ?? 0;

  return (
    <Page
      title={t.visits.title}
      meta={visits.data ? t.units.visits(count) : undefined}
      // No PDF buttons here: the extract is exported from the Overview, its single home.
    >
      <Card title={t.visits.history}>
        {visits.isPending ? (
          <Loader />
        ) : visits.isError ? (
          <ErrorState error={visits.error} onRetry={() => visits.refetch()} />
        ) : (
          <VisitTimeline visits={visits.data} detailed />
        )}
      </Card>
    </Page>
  );
}
