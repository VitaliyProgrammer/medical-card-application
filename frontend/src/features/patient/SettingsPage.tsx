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
import { DateField } from '../../shared/ui/DateField';
import { TextField } from '../../shared/ui/Field';
import { SelectField } from '../../shared/ui/SelectField';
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

const TYPE_OPTIONS = (Object.keys(reminderTypeLabel) as ReminderType[]).map((value) => ({
  value,
  label: reminderTypeLabel[value],
}));

// Every 15 minutes: "00:00", "00:15", … "23:45".
const TIME_OPTIONS = Array.from({ length: 96 }, (_, index) => {
  const time = `${String(Math.floor(index / 4)).padStart(2, '0')}:${String((index % 4) * 15).padStart(2, '0')}`;
  return { value: time, label: time };
});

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
        <Alert details={errorDetails(grant.error)}>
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
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('09:00');
  const [pastTime, setPastTime] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const inTwoYears = new Date(today.getFullYear() + 2, 11, 31);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // Same rule as the backend (@FutureOrPresent), checked here so the hint appears right under the field.
    if (new Date(`${dueDate}T${dueTime}`) < new Date()) {
      setPastTime(true);
      return;
    }
    // "2026-09-14" + "20:00" -> "2026-09-14T20:00:00": exactly the LocalDateTime the backend expects.
    add.mutate(
      { title: title.trim(), type, dueAt: `${dueDate}T${dueTime}:00` },
      {
        onSuccess: () => {
          setTitle('');
          setDueDate('');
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
        <SelectField label="Тип" value={type} options={TYPE_OPTIONS} onChange={setType} />
        <DateField label="Дата" min={today} max={inTwoYears} value={dueDate} onChange={(date) => {
            setDueDate(date);
            setPastTime(false);
          }}
        />
        <SelectField
          label="Час"
          align="end"
          value={dueTime}
          options={TIME_OPTIONS}
          error={pastTime ? 'Цей час уже минув' : undefined}
          onChange={(time) => {
            setDueTime(time);
            setPastTime(false);
          }}
        />
        <Button type="submit" loading={add.isPending} disabled={!title.trim() || !dueDate}>
          Додати
        </Button>
      </form>
      {add.isError && (
        <Alert details={errorDetails(add.error)}>{errorMessage(add.error)}</Alert>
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
