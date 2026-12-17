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
import { useT } from '../../shared/i18n';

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
  const t = useT();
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
      <h2 className={styles.section}>{t.card.personal}</h2>
      <div className={styles.grid}>
        <TextField label={t.card.fullName} value={profile.fullName} readOnly className={styles.wide} />
        <DateField
          label={t.card.dateOfBirth}
          max={new Date()}
          value={form.dateOfBirth}
          onChange={(dateOfBirth) => setField('dateOfBirth', dateOfBirth)}
        />
        <TextField label={t.card.age} value={formatAge(profile.age)} readOnly />
        <SelectField
          label={t.card.bloodGroup}
          value={form.bloodGroup}
          options={[{ value: '', label: t.card.notSpecified }, ...bloodGroups.map((group) => ({ value: group, label: group }))]}
          onChange={(bloodGroup) => setField('bloodGroup', bloodGroup)}
        />
        <TextField label={t.card.address} autoComplete="street-address" value={form.address} onChange={change('address')} />
      </div>

      <h2 className={styles.section}>{t.card.emergency}</h2>
      <div className={styles.grid}>
        <TextField label={t.card.contactName} value={form.emergencyContactName} onChange={change('emergencyContactName')} />
        <TextField
          label={t.card.phone}
          type="tel"
          placeholder="+380 67 123 45 67"
          value={form.emergencyContactPhone}
          onChange={change('emergencyContactPhone')}
        />
      </div>

      {update.isError && (
        <div style={{ marginTop: 20 }}>
          <Alert details={errorDetails(update.error)}>{errorMessage(update.error)}</Alert>
        </div>
      )}

      <div className={styles.actions}>
        <Button type="submit" loading={update.isPending}>
          {t.card.save}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setForm(toFormState(profile));
            setSaved(false);
          }}
        >
          {t.common.cancel}
        </Button>
        {saved && <span className={styles.saved}>{t.card.saved}</span>}
      </div>
    </form>
  );
}
