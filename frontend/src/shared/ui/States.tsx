import type { ReactNode } from 'react';
import { errorMessage } from '../lib/errors';
import { Button } from './Button';
import { Icon } from './Icon';
import { messages, useT } from '../i18n';
import styles from './States.module.css';

export function Loader({ label = messages().common.loading }: { label?: string }) {
  return (
    <div className={styles.state} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useT();
  return (
    <div className={`${styles.state} ${styles.error}`} role="alert">
      <span>{errorMessage(error)}</span>
      {onRetry && (
        <Button variant="soft" size="sm" onClick={onRetry}>
          {t.common.retry}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className={`${styles.state} ${styles.empty}`}>{children}</div>;
}

interface AlertProps {
  tone?: 'error' | 'success';
  children: ReactNode;
  /** Extra lines under the headline, e.g. what exactly the server rejected. */
  details?: string[];
}

export function Alert({ tone = 'error', children, details = [] }: AlertProps) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.alertIcon} aria-hidden="true">
        <Icon name={tone === 'error' ? 'alert' : 'check'} size={16} />
      </span>
      <div className={styles.alertBody}>
        <p className={styles.alertTitle}>{children}</p>
        {details.length > 0 && (
          <ul className={styles.alertDetails}>
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
