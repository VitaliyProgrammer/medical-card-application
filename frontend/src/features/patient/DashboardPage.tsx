import { useCurrentUser } from '../../shared/auth/useAuth';
import { Page } from '../../shared/layout/Page';
import { errorMessage } from '../../shared/lib/errors';
import { firstName, formatDate, formatShortDateTime, isFuture, isToday } from '../../shared/lib/format';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Icon } from '../../shared/ui/Icon';
import { EmptyState, ErrorState, Loader } from '../../shared/ui/States';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useAllergies, useConditions, useDocuments, useVisits } from '../medical-record/api';
import { vitalsSummary } from '../medical-record/vitals';
import { useDeleteReminder, useReminders } from './api';
import styles from './DashboardPage.module.css';
import { useT } from '../../shared/i18n';
import { partOfDay } from '../../shared/lib/partOfDay';

export function DashboardPage() {
  const t = useT();
  const user = useCurrentUser();
  const allergies = useAllergies('me');
  const conditions = useConditions('me');
  const visits = useVisits('me');
  const documents = useDocuments('me');
  const reminders = useReminders();
  const completeReminder = useDeleteReminder();

  const nextReminder = reminders.data
    ?.filter((reminder) => isFuture(reminder.dueAt) || isToday(reminder.dueAt))
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))[0];
  const activeConditions = conditions.data?.filter((condition) => condition.status === 'ACTIVE') ?? [];
  const lastVisit = visits.data?.[0];
  const lastDocument = documents.data
    ?.slice()
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))[0];

  return (
    <Page title={t.dashboard.title} actions={<ExportPdfButton patient="me" patientName={user.fullName} />}>
      <div>
        <h2 className={styles.greeting}>{t.dashboard.greetings[partOfDay(new Date().getHours())]}, {firstName(user.fullName)} 👋</h2>
        <p className={styles.subtitle}>
          {lastVisit ? t.dashboard.lastVisit(formatDate(lastVisit.visitDate)) : t.dashboard.noVisits}
          {nextReminder && t.dashboard.nextReminder(formatShortDateTime(nextReminder.dueAt))}
        </p>
      </div>

      {nextReminder && (
        <Card className={styles.reminder}>
          <span className={styles.reminderIcon}>
            <Icon name="clock" size={20} />
          </span>
          <div className={styles.reminderText}>
            <strong>{t.dashboard.reminder}</strong> {nextReminder.title} —{' '}
            {isToday(nextReminder.dueAt) ? t.dashboard.today : formatDate(nextReminder.dueAt)} {t.dashboard.at}{' '}
            {nextReminder.dueAt.slice(11, 16)}
          </div>
          <Button
            variant="soft"
            loading={completeReminder.isPending}
            onClick={() => completeReminder.mutate(nextReminder.id)}
          >
            {t.dashboard.markDone}
          </Button>
          {completeReminder.isError && <span className={styles.inlineError}>{errorMessage(completeReminder.error)}</span>}
        </Card>
      )}

      <div className={styles.stats}>
        <StatCard
          label={t.dashboard.activeAllergies}
          value={allergies.data?.length}
          note={allergies.data?.map((allergy) => allergy.name).join(' · ') || t.common.notRecorded}
          tone="warning"
        />
        <StatCard
          label={t.dashboard.chronicConditions}
          value={conditions.data ? activeConditions.length : undefined}
          note={activeConditions.map((condition) => condition.name).join(' · ') || t.common.notRecorded}
          tone="info"
        />
        <StatCard
          label={t.dashboard.lastVisitLabel}
          value={lastVisit ? formatDate(lastVisit.visitDate) : visits.data ? '—' : undefined}
          note={lastVisit ? t.dashboard.doctor(lastVisit.doctorFullName) : t.common.notYet}
          small
        />
        <StatCard
          label={t.dashboard.documents}
          value={documents.data?.length}
          note={lastDocument ? t.dashboard.lastDocument(formatDate(lastDocument.uploadedAt)) : t.dashboard.noDocuments}
        />
      </div>

      <Card title={t.dashboard.recentVisits}>
        {visits.isPending ? (
          <Loader />
        ) : visits.isError ? (
          <ErrorState error={visits.error} onRetry={() => visits.refetch()} />
        ) : visits.data.length === 0 ? (
          <EmptyState>{t.record.noVisits}</EmptyState>
        ) : (
          <ul className={styles.visitList}>
            {visits.data.slice(0, 4).map((visit, index) => (
              <li key={visit.id} className={styles.visitRow}>
                <span className={`${styles.visitDot} ${index === 0 ? styles.visitDotLatest : ''}`} />
                <div className={styles.visitText}>
                  <div className={styles.visitTitle}>{visit.diagnosis}</div>
                  <div className={styles.visitMeta}>
                    {visit.doctorFullName} · {formatDate(visit.visitDate)}
                  </div>
                </div>
                <span className={styles.visitVitals}>{vitalsSummary(visit)[0] ?? ''}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  );
}

interface StatCardProps {
  label: string;
  value: number | string | undefined;
  note: string;
  tone?: 'warning' | 'info';
  small?: boolean;
}

function StatCard({ label, value, note, tone, small = false }: StatCardProps) {
  return (
    <Card className={styles.stat}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${small ? styles.statValueSmall : ''}`}>{value ?? '…'}</div>
      <div className={`${styles.statNote} ${tone ? styles[tone] : ''}`}>{note}</div>
    </Card>
  );
}

