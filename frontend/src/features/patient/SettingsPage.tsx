import { useState, type FormEvent } from 'react';
import type { ReminderType } from '../../shared/api/types';
import { Page } from '../../shared/layout/Page';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { formatDate, formatDateTime, isFuture } from '../../shared/lib/format';
import { reminderTypeLabel } from '../../shared/lib/labels';
import { Avatar } from '../../shared/ui/Avatar';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { SelectField, TextField } from '../../shared/ui/Field';
import { Alert, EmptyState, ErrorState, Loader } from '../../shared/ui/States';
import {
  useAddReminder,
  useCareLinks,
  useDeleteReminder,
  useGrantDoctorAccess,
  useReminders,
  useRevokeDoctorAccess,
} from './api';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  return (
    <Page title="Налаштування" narrow>
      <DoctorsSection />
      <RemindersSection />
    </Page>
  );
}

function DoctorsSection() {
  const careLinks = useCareLinks();
  const grant = useGrantDoctorAccess();
  const revoke = useRevokeDoctorAccess();
  const [email, setEmail] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    grant.mutate(email.trim(), { onSuccess: () => setEmail('') });
  }

  return (
    <Card title="Мої лікарі">
      <p className={styles.lead}>
        Лікар бачить вашу картку, документи й історію візитів лише після того, як ви надасте доступ.
      </p>
      <form className={styles.inline} onSubmit={handleSubmit}>
        <TextField
          label="Пошта лікаря"
          type="email"
          placeholder="doctor@pulse.clinic"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Button type="submit" loading={grant.isPending} disabled={!email.includes('@')}>
          Надати доступ
        </Button>
      </form>
      {grant.isError && (
        <Alert>
          {errorMessage(grant.error, {
            404: 'Лікаря з такою поштою не знайдено',
            409: 'Цей лікар уже має доступ до вашої картки',
          })}
        </Alert>
      )}

      {careLinks.isPending ? (
        <Loader />
      ) : careLinks.isError ? (
        <ErrorState error={careLinks.error} onRetry={() => careLinks.refetch()} />
      ) : careLinks.data.length === 0 ? (
        <EmptyState>Жоден лікар ще не має доступу</EmptyState>
      ) : (
        <ul className={styles.list}>
          {careLinks.data.map((link) => (
            <li key={link.id} className={styles.row}>
              <Avatar name={link.doctorFullName} tone="info" size={32} />
              <div className={styles.rowMain}>
                <div className={styles.rowTitle}>{link.doctorFullName}</div>
                <div className={styles.rowMeta}>доступ з {formatDate(link.assignedAt)}</div>
              </div>
              <Button
                variant="danger"
                size="sm"
                loading={revoke.isPending && revoke.variables === link.id}
                onClick={() => {
                  if (window.confirm(`Забрати доступ у ${link.doctorFullName}?`)) revoke.mutate(link.id);
                }}
              >
                Забрати доступ
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function RemindersSection() {
  const reminders = useReminders();
  const add = useAddReminder();
  const remove = useDeleteReminder();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ReminderType>('MEDICATION');
  const [dueAt, setDueAt] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // <input type="datetime-local"> gives "2026-09-14T20:00": exactly the LocalDateTime the backend expects.
    add.mutate(
      { title: title.trim(), type, dueAt: `${dueAt}:00` },
      {
        onSuccess: () => {
          setTitle('');
          setDueAt('');
        },
      },
    );
  }

  const sorted = reminders.data?.slice().sort((a, b) => a.dueAt.localeCompare(b.dueAt)) ?? [];

  return (
    <Card title="Нагадування">
      <p className={styles.lead}>Надішлемо лист на вашу пошту, коли настане час.</p>
      <form className={`${styles.inline} ${styles.inlineReminder}`} onSubmit={handleSubmit}>
        <TextField
          label="Що нагадати"
          placeholder="Метформін 500 мг"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <SelectField label="Тип" value={type} onChange={(event) => setType(event.target.value as ReminderType)}>
          {(Object.keys(reminderTypeLabel) as ReminderType[]).map((value) => (
            <option key={value} value={value}>
              {reminderTypeLabel[value]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Коли"
          type="datetime-local"
          value={dueAt}
          onChange={(event) => setDueAt(event.target.value)}
        />
        <Button type="submit" loading={add.isPending} disabled={!title.trim() || !dueAt}>
          Додати
        </Button>
      </form>
      {add.isError && (
        <Alert>
          {errorMessage(add.error)}
          {errorDetails(add.error).length > 0 && <ul>{errorDetails(add.error).map((d) => <li key={d}>{d}</li>)}</ul>}
        </Alert>
      )}

      {reminders.isPending ? (
        <Loader />
      ) : reminders.isError ? (
        <ErrorState error={reminders.error} onRetry={() => reminders.refetch()} />
      ) : sorted.length === 0 ? (
        <EmptyState>Нагадувань немає</EmptyState>
      ) : (
        <ul className={styles.list}>
          {sorted.map((reminder) => (
            <li key={reminder.id} className={styles.row}>
              <Badge tone={reminder.type === 'MEDICATION' ? 'brand' : 'info'}>{reminderTypeLabel[reminder.type]}</Badge>
              <div className={styles.rowMain}>
                <div className={styles.rowTitle}>{reminder.title}</div>
                <div className={styles.rowMeta}>
                  {formatDateTime(reminder.dueAt)}
                  {reminder.notified ? ' · лист надіслано' : isFuture(reminder.dueAt) ? '' : ' · очікує надсилання'}
                </div>
              </div>
              <Button
                variant="danger"
                size="sm"
                loading={remove.isPending && remove.variables === reminder.id}
                onClick={() => remove.mutate(reminder.id)}
              >
                Видалити
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
