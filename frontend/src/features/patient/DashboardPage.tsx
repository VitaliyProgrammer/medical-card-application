import { Link } from 'react-router';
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

export function DashboardPage() {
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
    <Page title="Огляд" actions={<ExportPdfButton patient="me" patientName={user.fullName} />}>
      <div>
        <h2 className={styles.greeting}>Доброго дня, {firstName(user.fullName)} 👋</h2>
        <p className={styles.subtitle}>
          {lastVisit ? `останній візит ${formatDate(lastVisit.visitDate)}` : 'візитів ще не було'}
          {nextReminder && ` · найближче нагадування ${formatShortDateTime(nextReminder.dueAt)}`}
        </p>
      </div>

      {nextReminder && (
        <Card className={styles.reminder}>
          <span className={styles.reminderIcon}>
            <Icon name="clock" size={20} />
          </span>
          <div className={styles.reminderText}>
            <strong>Нагадування:</strong> {nextReminder.title} —{' '}
            {isToday(nextReminder.dueAt) ? 'сьогодні' : formatDate(nextReminder.dueAt)} о{' '}
            {nextReminder.dueAt.slice(11, 16)}
          </div>
          <Button
            variant="soft"
            loading={completeReminder.isPending}
            onClick={() => completeReminder.mutate(nextReminder.id)}
          >
            Позначити виконаним
          </Button>
          {completeReminder.isError && <span className={styles.inlineError}>{errorMessage(completeReminder.error)}</span>}
        </Card>
      )}

      <div className={styles.stats}>
        <StatCard
          label="Активні алергії"
          value={allergies.data?.length}
          note={allergies.data?.map((allergy) => allergy.name).join(' · ') || 'не зафіксовано'}
          tone="warning"
        />
        <StatCard
          label="Хронічні стани"
          value={conditions.data ? activeConditions.length : undefined}
          note={activeConditions.map((condition) => condition.name).join(' · ') || 'не зафіксовано'}
          tone="info"
        />
        <StatCard
          label="Останній візит"
          value={lastVisit ? formatDate(lastVisit.visitDate) : visits.data ? '—' : undefined}
          note={lastVisit ? `лікар ${lastVisit.doctorFullName}` : 'ще не було'}
          small
        />
        <StatCard
          label="Документи"
          value={documents.data?.length}
          note={lastDocument ? `останній — ${formatDate(lastDocument.uploadedAt)}` : 'ще немає'}
        />
      </div>

      <div className={styles.columns}>
        <Card title="Останні візити">
          {visits.isPending ? (
            <Loader />
          ) : visits.isError ? (
            <ErrorState error={visits.error} onRetry={() => visits.refetch()} />
          ) : visits.data.length === 0 ? (
            <EmptyState>Візитів ще не було</EmptyState>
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

        <Card title="Швидкі дії" className={styles.actions}>
          <Link to="/patient/card" className={`${styles.action} ${styles.actionPrimary}`}>
            Редагувати мою картку
          </Link>
          <Link to="/patient/documents" className={styles.action}>
            Завантажити документ
          </Link>
          <Link to="/patient/visits" className={styles.action}>
            Переглянути історію візитів
          </Link>
          <Link to="/patient/settings" className={styles.action}>
            Надати доступ лікарю
          </Link>
        </Card>
      </div>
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
