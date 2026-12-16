import { useState } from 'react';
import type { ShareLink } from '../../shared/api/types';
import { errorMessage } from '../../shared/lib/errors';
import { formatDateTime } from '../../shared/lib/format';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { useCreateShareLink, useRevokeShareLink } from './api';
import styles from './ShareLinkPanel.module.css';

/**
 * A time-limited public link to the patient's PDF card, e.g. for a lab or another clinic.
 * The backend has no "list my links" endpoint, so we only show the link created in this session.
 */
export function ShareLinkPanel({ patientId }: { patientId: number }) {
  const create = useCreateShareLink(patientId);
  const revoke = useRevokeShareLink();
  const [link, setLink] = useState<ShareLink | null>(null);
  const [copied, setCopied] = useState(false);

  const url = link ? `${window.location.origin}/api/share-links/${link.token}/export` : '';

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!link) {
    return (
      <div className={styles.panel}>
        <div className={styles.text}>
          <strong>Поділитися випискою</strong>
          <span>тимчасове посилання на PDF без входу в систему</span>
        </div>
        <Button
          variant="soft"
          loading={create.isPending}
          onClick={() => create.mutate(undefined, { onSuccess: setLink })}
        >
          <Icon name="link" size={14} /> Створити посилання
        </Button>
        {create.isError && <span className={styles.error}>{errorMessage(create.error)}</span>}
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.text}>
        <strong>Посилання діє до {formatDateTime(link.expiresAt)}</strong>
        <input className={styles.url} value={url} readOnly onFocus={(event) => event.target.select()} />
      </div>
      <Button variant="soft" onClick={copy}>
        {copied ? '✓ Скопійовано' : 'Копіювати'}
      </Button>
      <Button
        variant="danger"
        loading={revoke.isPending}
        onClick={() => revoke.mutate(link.id, { onSuccess: () => setLink(null) })}
      >
        Відкликати
      </Button>
      {revoke.isError && <span className={styles.error}>{errorMessage(revoke.error)}</span>}
    </div>
  );
}
