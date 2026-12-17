import { useCurrentUser } from '../../shared/auth/useAuth';
import { Page } from '../../shared/layout/Page';
import { pluralize } from '../../shared/lib/format';
import { Card } from '../../shared/ui/Card';
import { ErrorState, Loader } from '../../shared/ui/States';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useVisits } from '../medical-record/api';
import { VisitTimeline } from '../medical-record/VisitTimeline';

export function VisitsPage() {
  const user = useCurrentUser();
  const visits = useVisits('me');
  const count = visits.data?.length ?? 0;

  return (
    <Page
      title="Візити"
      meta={visits.data ? `${count} ${pluralize(count, ['візит', 'візити', 'візитів'])}` : undefined}
      // The extract is mostly this page's content (visit history), so it is exported from here.
      actions={<ExportPdfButton patient="me" patientName={user.fullName} />}
    >
      <Card title="Історія візитів">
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
