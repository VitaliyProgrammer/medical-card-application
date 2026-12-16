import type { Allergy, Condition } from '../../shared/api/types';
import { formatDate } from '../../shared/lib/format';
import { conditionStatusLabel, severityLabel, severityTone } from '../../shared/lib/labels';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/States';
import styles from './ClinicalLists.module.css';

interface ListProps<T> {
  items: T[];
  onDelete?: (item: T) => void;
  deletingId?: number | null;
}

export function AllergyList({ items, onDelete, deletingId }: ListProps<Allergy>) {
  if (items.length === 0) return <EmptyState>Алергій не зафіксовано</EmptyState>;
  return (
    <ul className={styles.list}>
      {items.map((allergy) => (
        <li key={allergy.id} className={styles.row}>
          <div className={styles.main}>
            <span className={styles.name}>{allergy.name}</span>
            {allergy.diagnosedAt && <span className={styles.date}>з {formatDate(allergy.diagnosedAt)}</span>}
          </div>
          <Badge tone={severityTone[allergy.severity]}>{severityLabel[allergy.severity]}</Badge>
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              loading={deletingId === allergy.id}
              onClick={() => onDelete(allergy)}
              aria-label={`Видалити алергію ${allergy.name}`}
            >
              Видалити
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ConditionList({ items, onDelete, deletingId }: ListProps<Condition>) {
  if (items.length === 0) return <EmptyState>Хронічних станів не зафіксовано</EmptyState>;
  return (
    <ul className={styles.list}>
      {items.map((condition) => (
        <li key={condition.id} className={styles.row}>
          <div className={styles.main}>
            <span className={styles.name}>{condition.name}</span>
            {condition.diagnosedAt && <span className={styles.date}>з {formatDate(condition.diagnosedAt)}</span>}
          </div>
          <Badge tone={condition.status === 'ACTIVE' ? 'info' : 'success'}>
            {conditionStatusLabel[condition.status]}
          </Badge>
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              loading={deletingId === condition.id}
              onClick={() => onDelete(condition)}
              aria-label={`Видалити стан ${condition.name}`}
            >
              Видалити
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
