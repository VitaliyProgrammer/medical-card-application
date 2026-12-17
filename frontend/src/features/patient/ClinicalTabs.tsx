import { useState, type FormEvent } from 'react';
import type { AllergySeverity, ConditionStatus } from '../../shared/api/types';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { DateField } from '../../shared/ui/DateField';
import { TextField } from '../../shared/ui/Field';
import { SelectField } from '../../shared/ui/SelectField';
import { Icon } from '../../shared/ui/Icon';
import { Alert, ErrorState, Loader } from '../../shared/ui/States';
import { AllergyList, ConditionList } from '../medical-record/ClinicalLists';
import { useAllergies, useConditions } from '../medical-record/api';
import { useAddAllergy, useAddCondition, useDeleteAllergy, useDeleteCondition } from './api';
import styles from './Form.module.css';
import { useT } from '../../shared/i18n';

const SEVERITIES: AllergySeverity[] = ['MILD', 'MODERATE', 'SEVERE'];
const STATUSES: ConditionStatus[] = ['ACTIVE', 'RESOLVED'];

export function AllergiesTab() {
  const t = useT();
  const severityOptions = SEVERITIES.map((value) => ({ value, label: t.labels.severity[value] }));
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
        <TextField label={t.card.allergen} placeholder={t.card.allergenPlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
        <SelectField label={t.card.severity} value={severity} options={severityOptions} onChange={setSeverity} />
        <DateField label={t.card.diagnosed} max={new Date()} align="end" value={diagnosedAt} onChange={setDiagnosedAt} />
        <Button type="submit" loading={add.isPending} disabled={!name.trim()}>
          <Icon name="plus" size={14} /> {t.common.add}
        </Button>
        {add.isError && (
          <div className={styles.formError}>
            <Alert details={errorDetails(add.error)}>{errorMessage(add.error)}</Alert>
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
            if (window.confirm(t.card.confirmDeleteAllergy(allergy.name))) remove.mutate(allergy.id);
          }}
        />
      )}
    </>
  );
}

export function ConditionsTab() {
  const t = useT();
  const statusOptions = STATUSES.map((value) => ({ value, label: t.labels.conditionStatus[value] }));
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
          label={t.card.condition}
          placeholder={t.card.conditionPlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <SelectField label={t.card.status} value={status} options={statusOptions} onChange={setStatus} />
        <DateField label={t.card.diagnosed} max={new Date()} align="end" value={diagnosedAt} onChange={setDiagnosedAt} />
        <Button type="submit" loading={add.isPending} disabled={!name.trim()}>
          <Icon name="plus" size={14} /> {t.common.add}
        </Button>
        {add.isError && (
          <div className={styles.formError}>
            <Alert details={errorDetails(add.error)}>{errorMessage(add.error)}</Alert>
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
            if (window.confirm(t.card.confirmDelete(condition.name))) remove.mutate(condition.id);
          }}
        />
      )}
    </>
  );
}
