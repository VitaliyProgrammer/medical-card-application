import { Link } from 'react-router';
import { useCurrentUser } from '../../shared/auth/useAuth';
import { Page } from '../../shared/layout/Page';
import { errorMessage } from '../../shared/lib/errors';
import { severityLabel, severityTone } from '../../shared/lib/labels';
import { firstName, formatDate, formatShortDateTime, isFuture, isToday } from '../../shared/lib/format';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Icon } from '../../shared/ui/Icon';
import { EmptyState, ErrorState, Loader } from '../../shared/ui/States';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useAllergies, useConditions, useDocuments, useProfile, useVisits } from '../medical-record/api';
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

        <EmergencyCard />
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

/**
 * What a paramedic or a new doctor needs in the first seconds: blood group, allergies,
 * active chronic conditions and whom to call. Empty values link to the card editor.
 */
function EmergencyCard() {
  const profile = useProfile('me');
  const allergies = useAllergies('me');
  const conditions = useConditions('me');

  if (profile.isPending) {
    return (
      <Card title="Екстрена інформація">
        <Loader />
      </Card>
    );
  }
  if (profile.isError) {
    return (
      <Card title="Екстрена інформація">
        <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
      </Card>
    );
  }

  const { bloodGroup, emergencyContactName, emergencyContactPhone } = profile.data;
  const activeConditions = conditions.data?.filter((condition) => condition.status === 'ACTIVE') ?? [];
  const missing = <Link to="/patient/card">не вказано — заповнити</Link>;

  return (
    <Card title="Екстрена інформація" className={styles.emergency}>
      <dl className={styles.facts}>
        <dt>Група крові</dt>
        <dd className={styles.bloodGroup}>{bloodGroup ?? missing}</dd>

        <dt>Алергії</dt>
        <dd>
          {allergies.data && allergies.data.length > 0 ? (
            <span className={styles.badgeList}>
              {allergies.data.map((allergy) => (
                <Badge key={allergy.id} tone={severityTone[allergy.severity]}>
                  {allergy.name} · {severityLabel[allergy.severity]}
                </Badge>
              ))}
            </span>
          ) : allergies.data ? (
            'не зафіксовано'
          ) : (
            '…'
          )}
        </dd>

        <dt>Хронічні стани</dt>
        <dd>{activeConditions.map((condition) => condition.name).join(', ') || (conditions.data ? 'немає активних' : '…')}</dd>

        <dt>Екстрений контакт</dt>
        <dd>
          {emergencyContactName || emergencyContactPhone ? (
            <>
              {emergencyContactName}
              {emergencyContactPhone && (
                <a className={styles.phone} href={`tel:${emergencyContactPhone.replace(/\s+/g, '')}`}>
                  {emergencyContactPhone}
                </a>
              )}
            </>
          ) : (
            missing
          )}
        </dd>
      </dl>
    </Card>
  );
}
