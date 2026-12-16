import { useState, type FormEvent } from 'react';
import type { VisitRequest } from '../../shared/api/types';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { TextAreaField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { useCreateVisit } from './api';
import styles from './NewVisitForm.module.css';

const EMPTY = { bloodPressure: '', heartRate: '', temperature: '', weight: '', diagnosis: '', notes: '' };
type FormState = typeof EMPTY;

// Same ranges as VisitRequestDto on the backend.
function validate(form: FormState): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {};
  const inRange = (value: string, min: number, max: number) => {
    const number = Number(value.replace(',', '.'));
    return Number.isFinite(number) && number >= min && number <= max;
  };
  if (form.bloodPressure && !/^\d{2,3}\/\d{2,3}$/.test(form.bloodPressure)) errors.bloodPressure = 'Формат 120/80';
  if (form.heartRate && !(inRange(form.heartRate, 20, 250) && Number.isInteger(Number(form.heartRate))))
    errors.heartRate = '20–250';
  if (form.temperature && !inRange(form.temperature, 30, 45)) errors.temperature = '30–45 °C';
  if (form.weight && !inRange(form.weight, 0.5, 500)) errors.weight = '0.5–500 кг';
  if (!form.diagnosis.trim()) errors.diagnosis = 'Діагноз обовʼязковий';
  return errors;
}

function toRequest(form: FormState): VisitRequest {
  const number = (value: string) => (value.trim() ? Number(value.replace(',', '.')) : null);
  return {
    bloodPressure: form.bloodPressure.trim() || null,
    heartRate: number(form.heartRate),
    temperatureCelsius: number(form.temperature),
    weightKg: number(form.weight),
    diagnosis: form.diagnosis.trim(),
    notes: form.notes.trim() || null,
  };
}

export function NewVisitForm({ patientId }: { patientId: number }) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState(false);
  const create = useCreateVisit(patientId);
  const errors = touched ? validate(form) : {};

  const change = (field: keyof FormState) => (event: { target: { value: string } }) => {
    setSaved(false);
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (Object.keys(validate(form)).length > 0) return;
    create.mutate(toRequest(form), {
      onSuccess: () => {
        setForm(EMPTY);
        setTouched(false);
        setSaved(true);
      },
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Новий візит</h2>
      <p className={styles.subtitle}>запис додається до картки пацієнта, редагуванню заднім числом не підлягає</p>

      <h3 className={styles.section}>Вітальні показники</h3>
      <div className={styles.vitals}>
        <TextField label="АТ, мм рт.ст." placeholder="120/80" inputMode="numeric" value={form.bloodPressure} error={errors.bloodPressure} onChange={change('bloodPressure')} />
        <TextField label="Пульс, уд/хв" placeholder="72" inputMode="numeric" value={form.heartRate} error={errors.heartRate} onChange={change('heartRate')} />
        <TextField label="Т° тіла" placeholder="36.6" inputMode="decimal" value={form.temperature} error={errors.temperature} onChange={change('temperature')} />
        <TextField label="Вага, кг" placeholder="70" inputMode="decimal" value={form.weight} error={errors.weight} onChange={change('weight')} />
      </div>

      <TextField
        label="Діагноз"
        placeholder="напр. Гіпертонія I ст., планове спостереження"
        maxLength={500}
        value={form.diagnosis}
        error={errors.diagnosis}
        onChange={change('diagnosis')}
      />
      <TextAreaField
        label="Нотатки візиту та призначення"
        placeholder="Скарги, огляд, рекомендації, призначені препарати…"
        maxLength={5000}
        value={form.notes}
        onChange={change('notes')}
      />

      {create.isError && (
        <Alert>
          {errorMessage(create.error, { 403: 'Пацієнт не надав вам доступ до картки' })}
          {errorDetails(create.error).length > 0 && (
            <ul>
              {errorDetails(create.error).map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}
      {saved && <Alert tone="success">Візит збережено і додано до історії</Alert>}

      <div className={styles.actions}>
        <Button type="submit" loading={create.isPending}>
          Зберегти візит
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setForm(EMPTY);
            setTouched(false);
          }}
        >
          Скасувати
        </Button>
      </div>
    </form>
  );
}
