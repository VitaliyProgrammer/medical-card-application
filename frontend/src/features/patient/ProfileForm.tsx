import { useState, type FormEvent } from 'react';
import type { PatientProfile, PatientProfileRequest } from '../../shared/api/types';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { formatAge } from '../../shared/lib/format';
import { Button } from '../../shared/ui/Button';
import { DateField } from '../../shared/ui/DateField';
import { TextField } from '../../shared/ui/Field';
import { SelectField } from '../../shared/ui/SelectField';
import { Alert } from '../../shared/ui/States';
import { useUpdateProfile } from './api';
import styles from './Form.module.css';

const BLOOD_GROUPS = ['O(I) Rh+', 'O(I) Rh−', 'A(II) Rh+', 'A(II) Rh−', 'B(III) Rh+', 'B(III) Rh−', 'AB(IV) Rh+', 'AB(IV) Rh−'];

type FormState = Record<keyof PatientProfileRequest, string>;

function toFormState(profile: PatientProfile): FormState {
  return {
    dateOfBirth: profile.dateOfBirth ?? '',
    bloodGroup: profile.bloodGroup ?? '',
    address: profile.address ?? '',
    emergencyContactName: profile.emergencyContactName ?? '',
    emergencyContactPhone: profile.emergencyContactPhone ?? '',
  };
}

// Empty inputs go to the backend as null, not "", so the card shows "—" instead of a blank value.
function toRequest(form: FormState): PatientProfileRequest {
  const orNull = (value: string) => value.trim() || null;
  return {
    dateOfBirth: orNull(form.dateOfBirth),
    bloodGroup: orNull(form.bloodGroup),
    address: orNull(form.address),
    emergencyContactName: orNull(form.emergencyContactName),
    emergencyContactPhone: orNull(form.emergencyContactPhone),
  };
}

export function ProfileForm({ profile }: { profile: PatientProfile }) {
  const [form, setForm] = useState<FormState>(() => toFormState(profile));
  const [saved, setSaved] = useState(false);
  const update = useUpdateProfile();

  function setField(field: keyof FormState, value: string) {
    setSaved(false);
    setForm((current) => ({ ...current, [field]: value }));
  }

  const change = (field: keyof FormState) => (event: { target: { value: string } }) => setField(field, event.target.value);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    update.mutate(toRequest(form), { onSuccess: () => setSaved(true) });
  }

  const bloodGroups = form.bloodGroup && !BLOOD_GROUPS.includes(form.bloodGroup)
    ? [form.bloodGroup, ...BLOOD_GROUPS]
    : BLOOD_GROUPS;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className={styles.section}>Особисті дані</h2>
      <div className={styles.grid}>
        <TextField label="Імʼя та прізвище" value={profile.fullName} readOnly className={styles.wide} />
        <DateField
          label="Дата народження"
          max={new Date()}
          value={form.dateOfBirth}
          onChange={(dateOfBirth) => setField('dateOfBirth', dateOfBirth)}
        />
        <TextField label="Вік (обчислюється)" value={formatAge(profile.age)} readOnly />
        <SelectField
          label="Група крові"
          value={form.bloodGroup}
          options={[{ value: '', label: 'не вказано' }, ...bloodGroups.map((group) => ({ value: group, label: group }))]}
          onChange={(bloodGroup) => setField('bloodGroup', bloodGroup)}
        />
        <TextField label="Адреса" autoComplete="street-address" value={form.address} onChange={change('address')} />
      </div>

      <h2 className={styles.section}>Контакт для екстрених випадків</h2>
      <div className={styles.grid}>
        <TextField label="Імʼя контакту" value={form.emergencyContactName} onChange={change('emergencyContactName')} />
        <TextField
          label="Телефон"
          type="tel"
          placeholder="+380 67 123 45 67"
          value={form.emergencyContactPhone}
          onChange={change('emergencyContactPhone')}
        />
      </div>

      {update.isError && (
        <div style={{ marginTop: 20 }}>
          <Alert>
            {errorMessage(update.error)}
            {errorDetails(update.error).length > 0 && (
              <ul>
                {errorDetails(update.error).map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}
          </Alert>
        </div>
      )}

      <div className={styles.actions}>
        <Button type="submit" loading={update.isPending}>
          Зберегти зміни
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setForm(toFormState(profile));
            setSaved(false);
          }}
        >
          Скасувати
        </Button>
        {saved && <span className={styles.saved}>✓ Збережено</span>}
      </div>
    </form>
  );
}
