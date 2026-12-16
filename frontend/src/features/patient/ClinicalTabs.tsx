import { useState, type FormEvent } from 'react';
import type { AllergySeverity, ConditionStatus } from '../../shared/api/types';
import { errorMessage } from '../../shared/lib/errors';
import { conditionStatusLabel, severityLabel } from '../../shared/lib/labels';
import { Button } from '../../shared/ui/Button';
import { SelectField, TextField } from '../../shared/ui/Field';
import { Icon } from '../../shared/ui/Icon';
import { Alert, ErrorState, Loader } from '../../shared/ui/States';
import { AllergyList, ConditionList } from '../medical-record/ClinicalLists';
import { useAllergies, useConditions } from '../medical-record/api';
import { useAddAllergy, useAddCondition, useDeleteAllergy, useDeleteCondition } from './api';
import styles from './Form.module.css';

const today = () => new Date().toISOString().slice(0, 10);

export function AllergiesTab() {
  const allergies = useAllergies('me');
  const add = useAddAllergy();
  const remove = useDeleteAllergy();
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState<AllergySeverity>('MODERATE');
  const [diagnosedAt, setDiagnosedAt] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    add.mutate(
      { name: name.trim(), severity, diagnosedAt: diagnosedAt || null },
      {
        onSuccess: () => {
          setName('');
          setDiagnosedAt('');
        },
      },
    );
  }

  return (
    <>
      <form className={styles.inlineForm} onSubmit={handleSubmit}>
        <TextField label="Алерген" placeholder="напр. Пеніцилін" value={name} onChange={(e) => setName(e.target.value)} />
        <SelectField
          label="Тяжкість"
          value={severity}
          onChange={(e) => setSeverity(e.target.value as AllergySeverity)}
        >
          {(Object.keys(severityLabel) as AllergySeverity[]).map((value) => (
            <option key={value} value={value}>
              {severityLabel[value]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Діагностовано"
          type="date"
          max={today()}
          value={diagnosedAt}
          onChange={(e) => setDiagnosedAt(e.target.value)}
        />
        <Button type="submit" loading={add.isPending} disabled={!name.trim()}>
          <Icon name="plus" size={14} /> Додати
        </Button>
        {add.isError && (
          <div className={styles.formError}>
            <Alert>{errorMessage(add.error)}</Alert>
          </div>
        )}
      </form>
      {allergies.isPending ? (
        <Loader />
      ) : allergies.isError ? (
        <ErrorState error={allergies.error} onRetry={() => allergies.refetch()} />
      ) : (
        <AllergyList
          items={allergies.data}
          deletingId={remove.isPending ? remove.variables : null}
          onDelete={(allergy) => {
            if (window.confirm(`Видалити алергію «${allergy.name}»?`)) remove.mutate(allergy.id);
          }}
        />
      )}
    </>
  );
}

export function ConditionsTab() {
  const conditions = useConditions('me');
  const add = useAddCondition();
  const remove = useDeleteCondition();
  const [name, setName] = useState('');
  const [status, setStatus] = useState<ConditionStatus>('ACTIVE');
  const [diagnosedAt, setDiagnosedAt] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    add.mutate(
      { name: name.trim(), status, diagnosedAt: diagnosedAt || null },
      {
        onSuccess: () => {
          setName('');
          setDiagnosedAt('');
        },
      },
    );
  }

  return (
    <>
      <form className={styles.inlineForm} onSubmit={handleSubmit}>
        <TextField
          label="Стан"
          placeholder="напр. Гіпертонія I ст."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <SelectField label="Статус" value={status} onChange={(e) => setStatus(e.target.value as ConditionStatus)}>
          {(Object.keys(conditionStatusLabel) as ConditionStatus[]).map((value) => (
            <option key={value} value={value}>
              {conditionStatusLabel[value]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Діагностовано"
          type="date"
          max={today()}
          value={diagnosedAt}
          onChange={(e) => setDiagnosedAt(e.target.value)}
        />
        <Button type="submit" loading={add.isPending} disabled={!name.trim()}>
          <Icon name="plus" size={14} /> Додати
        </Button>
        {add.isError && (
          <div className={styles.formError}>
            <Alert>{errorMessage(add.error)}</Alert>
          </div>
        )}
      </form>
      {conditions.isPending ? (
        <Loader />
      ) : conditions.isError ? (
        <ErrorState error={conditions.error} onRetry={() => conditions.refetch()} />
      ) : (
        <ConditionList
          items={conditions.data}
          deletingId={remove.isPending ? remove.variables : null}
          onDelete={(condition) => {
            if (window.confirm(`Видалити «${condition.name}»?`)) remove.mutate(condition.id);
          }}
        />
      )}
    </>
  );
}
