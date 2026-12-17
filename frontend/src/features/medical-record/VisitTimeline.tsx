import type { Visit } from '../../shared/api/types';
import { formatDateTime } from '../../shared/lib/format';
import { EmptyState } from '../../shared/ui/States';
import styles from './VisitTimeline.module.css';
import { vitalsSummary } from './vitals';
import { useT } from '../../shared/i18n';

interface VisitTimelineProps {
  visits: Visit[];
  /** Show the doctor's notes in full (visits page) or keep it compact (doctor sidebar). */
  detailed?: boolean;
}

export function VisitTimeline({ visits, detailed = false }: VisitTimelineProps) {
  const t = useT();
  if (visits.length === 0) {
    return <EmptyState>{t.record.noVisits}</EmptyState>;
  }
  return (
    <ol className={styles.timeline}>
      {visits.map((visit, index) => {
        const vitals = vitalsSummary(visit);
        return (
          <li key={visit.id} className={styles.item}>
            <div className={styles.rail} aria-hidden="true">
              <span className={`${styles.dot} ${index === 0 ? styles.dotLatest : ''}`} />
              {index < visits.length - 1 && <span className={styles.line} />}
            </div>
            <div className={styles.body}>
              <div className={styles.diagnosis}>{visit.diagnosis}</div>
              <div className={styles.meta}>
                {visit.doctorFullName} · {formatDateTime(visit.visitDate)}
              </div>
              {vitals.length > 0 && (
                <div className={styles.vitals}>
                  {vitals.map((vital) => (
                    <span key={vital}>{vital}</span>
                  ))}
                </div>
              )}
              {detailed && visit.notes && <p className={styles.notes}>{visit.notes}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
