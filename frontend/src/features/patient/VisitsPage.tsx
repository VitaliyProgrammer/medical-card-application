import { useCurrentUser } from '../../shared/auth/useAuth';
import { Page } from '../../shared/layout/Page';
import { Card } from '../../shared/ui/Card';
import { ErrorState, Loader } from '../../shared/ui/States';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useVisits } from '../medical-record/api';
import { VisitTimeline } from '../medical-record/VisitTimeline';
import { useT } from '../../shared/i18n';

export function VisitsPage() {
  const t = useT();
  const user = useCurrentUser();
  const visits = useVisits('me');
  const count = visits.data?.length ?? 0;

  return (
    <Page
      title={t.visits.title}
      meta={visits.data ? t.units.visits(count) : undefined}
      // The extract is mostly this page's content (visit history), so it is exported from here.
      actions={<ExportPdfButton patient="me" patientName={user.fullName} />}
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
