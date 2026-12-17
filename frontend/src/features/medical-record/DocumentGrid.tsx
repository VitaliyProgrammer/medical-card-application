import { useState } from 'react';
import type { MedicalDocument } from '../../shared/api/types';
import { errorMessage } from '../../shared/lib/errors';
import { formatDate, formatFileSize } from '../../shared/lib/format';
import { saveFile } from '../../shared/lib/saveFile';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/States';
import { downloadDocument, type PatientRef } from './api';
import styles from './DocumentGrid.module.css';
import { useT } from '../../shared/i18n';

function extension(document: MedicalDocument): string {
  if (document.contentType === 'application/pdf') return 'PDF';
  if (document.contentType === 'image/png') return 'PNG';
  if (document.contentType === 'image/jpeg') return 'JPG';
  return document.originalFileName.split('.').pop()?.toUpperCase().slice(0, 4) ?? 'FILE';
}

interface DocumentGridProps {
  patient: PatientRef;
  documents: MedicalDocument[];
  onDelete?: (document: MedicalDocument) => void;
  deletingId?: number | null;
}

export function DocumentGrid({ patient, documents, onDelete, deletingId }: DocumentGridProps) {
  const t = useT();
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload(document: MedicalDocument) {
    setDownloadingId(document.id);
    setError(null);
    try {
      saveFile(await downloadDocument(patient, document));
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setDownloadingId(null);
    }
  }

  if (documents.length === 0) {
    return <EmptyState>{t.record.noDocuments}</EmptyState>;
  }

  return (
    <>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <ul className={styles.grid}>
        {documents.map((document) => {
          const ext = extension(document);
          return (
            <li key={document.id} className={styles.card}>
              <div className={styles.head}>
                <span className={`${styles.ext} ${ext === 'PDF' ? styles.extPdf : styles.extImage}`}>{ext}</span>
                <div className={styles.titleBlock}>
                  <div className={styles.name} title={document.originalFileName}>
                    {document.originalFileName}
                  </div>
                  <div className={styles.type}>
                    {t.labels.documentType[document.documentType]} · {formatFileSize(document.fileSize)}
                  </div>
                </div>
              </div>
              <div className={styles.meta}>
                {t.record.uploadedBy(document.uploadedByFullName, formatDate(document.uploadedAt))}
              </div>
              <div className={styles.actions}>
                <Button
                  variant="soft"
                  size="sm"
                  loading={downloadingId === document.id}
                  onClick={() => handleDownload(document)}
                >
                  {t.common.download}
                </Button>
                {onDelete && (
                  <Button
                    variant="danger"
                    size="sm"
                    loading={deletingId === document.id}
                    onClick={() => onDelete(document)}
                  >
                    {t.common.delete}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
