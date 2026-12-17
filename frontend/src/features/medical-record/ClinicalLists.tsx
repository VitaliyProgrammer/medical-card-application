import type { Allergy, Condition } from '../../shared/api/types';
import { formatDate } from '../../shared/lib/format';
import { severityTone } from '../../shared/lib/labels';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/States';
import styles from './ClinicalLists.module.css';
import { useT } from '../../shared/i18n';

interface ListProps<T> {
  items: T[];
  onDelete?: (item: T) => void;
  deletingId?: number | null;
}

export function AllergyList({ items, onDelete, deletingId }: ListProps<Allergy>) {
  const t = useT();
  if (items.length === 0) return <EmptyState>{t.record.noAllergies}</EmptyState>;
  return (
    <ul className={styles.list}>
      {items.map((allergy) => (
        <li key={allergy.id} className={styles.row}>
          <div className={styles.main}>
            <span className={styles.name}>{allergy.name}</span>
            {allergy.diagnosedAt && <span className={styles.date}>{t.common.since(formatDate(allergy.diagnosedAt))}</span>}
          </div>
          <Badge tone={severityTone[allergy.severity]}>{t.labels.severity[allergy.severity]}</Badge>
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              loading={deletingId === allergy.id}
              onClick={() => onDelete(allergy)}
              aria-label={t.record.deleteAllergy(allergy.name)}
            >
              {t.common.delete}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ConditionList({ items, onDelete, deletingId }: ListProps<Condition>) {
  const t = useT();
  if (items.length === 0) return <EmptyState>{t.record.noConditions}</EmptyState>;
  return (
    <ul className={styles.list}>
      {items.map((condition) => (
        <li key={condition.id} className={styles.row}>
          <div className={styles.main}>
            <span className={styles.name}>{condition.name}</span>
            {condition.diagnosedAt && <span className={styles.date}>{t.common.since(formatDate(condition.diagnosedAt))}</span>}
          </div>
          <Badge tone={condition.status === 'ACTIVE' ? 'info' : 'success'}>
            {t.labels.conditionStatus[condition.status]}
          </Badge>
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              loading={deletingId === condition.id}
              onClick={() => onDelete(condition)}
              aria-label={t.record.deleteCondition(condition.name)}
            >
              {t.common.delete}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
