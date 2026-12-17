import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Page } from '../../shared/layout/Page';
import { formatDate } from '../../shared/lib/format';
import { Avatar } from '../../shared/ui/Avatar';
import { Badge } from '../../shared/ui/Badge';
import { Icon } from '../../shared/ui/Icon';
import { EmptyState, ErrorState, Loader } from '../../shared/ui/States';
import { PAGE_SIZE, useMyPatients } from './api';
import styles from './PatientsPage.module.css';
import { useT } from '../../shared/i18n';

/** Waits until the user stops typing so we don't send a request per keystroke. */
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export function PatientsPage() {
  const t = useT();
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const search = useDebouncedValue(searchInput.trim(), 300);
  const patients = useMyPatients(search, page);

  const data = patients.data;
  const from = data && data.totalElements > 0 ? data.number * PAGE_SIZE + 1 : 0;
  const to = data ? data.number * PAGE_SIZE + data.content.length : 0;

  return (
    <Page
      title={t.doctor.patients.title}
      meta={
        <label className={styles.search}>
          <Icon name="search" size={14} />
          <span className="visually-hidden">{t.doctor.patients.search}</span>
          <input
            type="search"
            placeholder={t.doctor.patients.searchPlaceholder}
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setPage(0);
            }}
          />
        </label>
      }
    >
      <div className={styles.tableCard}>
        {patients.isPending ? (
          <Loader />
        ) : patients.isError ? (
          <ErrorState error={patients.error} onRetry={() => patients.refetch()} />
        ) : data && data.content.length === 0 ? (
          <EmptyState>
            {search
              ? t.doctor.patients.nobodyFound
              : t.doctor.patients.empty}
          </EmptyState>
        ) : (
          <div className={styles.scroll}>
            <table className={`${styles.table} ${patients.isPlaceholderData ? styles.stale : ''}`}>
              <thead>
                <tr>
                  <th>{t.doctor.patients.patient}</th>
                  <th>{t.doctor.patients.age}</th>
                  <th>{t.doctor.patients.lastVisit}</th>
                  <th>{t.doctor.patients.flags}</th>
                  <th aria-label={t.doctor.patients.actions} />
                </tr>
              </thead>
              <tbody>
                {data?.content.map((patient) => (
                  <tr key={patient.id}>
                    <td>
                      <div className={styles.patient}>
                        <Avatar
                          name={patient.fullName}
                          size={30}
                          tone={patient.allergies.length ? 'brand' : patient.hasActiveConditions ? 'info' : 'neutral'}
                        />
                        {patient.fullName}
                      </div>
                    </td>
                    <td>{patient.age ?? '—'}</td>
                    <td>{patient.lastVisitAt ? formatDate(patient.lastVisitAt) : t.common.notYet}</td>
                    <td>
                      <div className={styles.badges}>
                        {patient.allergies.length > 0 && (
                          <span title={patient.allergies.join(', ')}>
                            <Badge tone="warning">{t.doctor.patients.allergy}</Badge>
                          </span>
                        )}
                        {patient.hasActiveConditions && <Badge tone="info">{t.doctor.patients.chronic}</Badge>}
                        {!patient.allergies.length && !patient.hasActiveConditions && (
                          <span className={styles.none}>—</span>
                        )}
                      </div>
                    </td>
                    <td className={styles.linkCell}>
                      <Link to={`/doctor/patients/${patient.id}`} className={styles.open}>
                        {t.doctor.patients.open}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalElements > 0 && (
          <div className={styles.footer}>
            <span>
              {t.doctor.patients.shown(from, to, data.totalElements)}
            </span>
            <nav className={styles.pager} aria-label={t.doctor.patients.pages}>
              <button type="button" disabled={data.first} onClick={() => setPage((p) => p - 1)} aria-label={t.doctor.patients.previous}>
                ‹
              </button>
              {Array.from({ length: data.totalPages }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className={index === data.number ? styles.current : ''}
                  aria-current={index === data.number ? 'page' : undefined}
                  onClick={() => setPage(index)}
                >
                  {index + 1}
                </button>
              ))}
              <button type="button" disabled={data.last} onClick={() => setPage((p) => p + 1)} aria-label={t.doctor.patients.next}>
                ›
              </button>
            </nav>
          </div>
        )}
      </div>
    </Page>
  );
}
