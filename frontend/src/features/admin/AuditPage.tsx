import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../shared/api/client';
import type { AuditEntry, Page as PageOf } from '../../shared/api/types';
import { Page } from '../../shared/layout/Page';
import { formatDateTime } from '../../shared/lib/format';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { EmptyState, ErrorState, Loader } from '../../shared/ui/States';
import styles from './AuditPage.module.css';
import { useT } from '../../shared/i18n';

const SIZE = 20;

export function AuditPage() {
  const t = useT();
  const [page, setPage] = useState(0);
  const entries = useQuery({
    queryKey: ['admin', 'audit', page],
    queryFn: () => api.get<PageOf<AuditEntry>>(`/api/audit-entries?page=${page}&size=${SIZE}&sort=timestamp,desc`),
    placeholderData: keepPreviousData,
  });

  return (
    <Page title={t.admin.title} meta={entries.data ? t.units.entries(entries.data.totalElements) : undefined}>
      <Card>
        {entries.isPending ? (
          <Loader />
        ) : entries.isError ? (
          <ErrorState error={entries.error} onRetry={() => entries.refetch()} />
        ) : entries.data.content.length === 0 ? (
          <EmptyState>{t.admin.empty}</EmptyState>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.admin.time}</th>
                  <th>{t.admin.who}</th>
                  <th>{t.admin.action}</th>
                  <th>{t.admin.target}</th>
                  <th>{t.admin.result}</th>
                </tr>
              </thead>
              <tbody>
                {entries.data.content.map((entry) => (
                  <tr key={entry.id}>
                    <td className={styles.mono}>{formatDateTime(entry.timestamp)}</td>
                    <td>{entry.performedByEmail}</td>
                    <td className={styles.mono}>{entry.action}</td>
                    <td className={styles.mono}>{entry.targetId ?? '—'}</td>
                    <td>
                      <Badge tone={entry.outcome === 'SUCCESS' ? 'success' : 'danger'}>{entry.outcome}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {entries.data && entries.data.totalPages > 1 && (
          <div className={styles.footer}>
            <Button variant="secondary" size="sm" disabled={entries.data.first} onClick={() => setPage((p) => p - 1)}>
              {t.admin.newer}
            </Button>
            <span>
              {entries.data.number + 1} / {entries.data.totalPages}
            </span>
            <Button variant="secondary" size="sm" disabled={entries.data.last} onClick={() => setPage((p) => p + 1)}>
              {t.admin.older}
            </Button>
          </div>
        )}
      </Card>
    </Page>
  );
}
