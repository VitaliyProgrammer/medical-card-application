import { useRef, useState, type DragEvent } from 'react';
import type { DocumentType } from '../../shared/api/types';
import { Page } from '../../shared/layout/Page';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { formatFileSize } from '../../shared/lib/format';
import { Button } from '../../shared/ui/Button';
import { SelectField } from '../../shared/ui/SelectField';
import { Icon } from '../../shared/ui/Icon';
import { Alert, ErrorState, Loader } from '../../shared/ui/States';
import { DocumentGrid } from '../medical-record/DocumentGrid';
import { useDocuments } from '../medical-record/api';
import { useDeleteDocument, useUploadDocument } from './api';
import styles from './DocumentsPage.module.css';
import { useT } from '../../shared/i18n';

// Mirrors the backend checks (DocumentServiceImpl + FileSignatures): fail fast, the server re-checks.
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
const DOCUMENT_TYPES: DocumentType[] = ['LAB_RESULT', 'IMAGING', 'DISCHARGE_SUMMARY', 'PRESCRIPTION', 'OTHER'];

export function DocumentsPage() {
  const t = useT();
  const typeOptions = DOCUMENT_TYPES.map((value) => ({ value, label: t.labels.documentType[value] }));
  // Load everything once and filter on the client: the chips need counts for every type anyway.
  const documents = useDocuments('me');
  const upload = useUploadDocument();
  const remove = useDeleteDocument();
  const fileInput = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<DocumentType | 'ALL'>('ALL');
  const [uploadType, setUploadType] = useState<DocumentType>('LAB_RESULT');
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const all = documents.data ?? [];
  const visible = filter === 'ALL' ? all : all.filter((document) => document.documentType === filter);
  const totalSize = all.reduce((sum, document) => sum + document.fileSize, 0);

  function uploadFile(file: File | undefined) {
    if (!file) return;
    setLocalError(null);
    upload.reset();
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError(t.documents.unsupported);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setLocalError(t.documents.tooLarge(formatFileSize(file.size)));
      return;
    }
    upload.mutate({ file, documentType: uploadType });
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    uploadFile(event.dataTransfer.files[0]);
  }

  return (
    <Page
      title={t.documents.title}
      meta={
        documents.data
          ? `${t.units.files(all.length)} · ${formatFileSize(totalSize)}`
          : undefined
      }
      actions={
        <Button raised onClick={() => fileInput.current?.click()} loading={upload.isPending}>
          {!upload.isPending && <Icon name="upload" size={14} />}
          {t.documents.upload}
        </Button>
      }
    >
      <div className={styles.chips} role="group" aria-label={t.documents.filter}>
        <Chip active={filter === 'ALL'} onClick={() => setFilter('ALL')}>
          {t.documents.all} · {all.length}
        </Chip>
        {DOCUMENT_TYPES.map((type) => {
          const count = all.filter((document) => document.documentType === type).length;
          if (count === 0 && filter !== type) return null;
          return (
            <Chip key={type} active={filter === type} onClick={() => setFilter(type)}>
              {t.labels.documentType[type]} · {count}
            </Chip>
          );
        })}
      </div>

      <div
        className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className={styles.dropIcon}>
          <Icon name="upload" size={20} />
        </span>
        <div className={styles.dropText}>
          <div className={styles.dropTitle}>{t.documents.dropTitle}</div>
          <div className={styles.dropHint}>{t.documents.dropHint}</div>
        </div>
        <SelectField
          label={t.documents.type}
          className={styles.typeSelect}
          value={uploadType}
          options={typeOptions}
          onChange={setUploadType}
        />
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          className="visually-hidden"
          tabIndex={-1}
          onChange={(event) => {
            uploadFile(event.target.files?.[0]);
            event.target.value = ''; // allow picking the same file again
          }}
        />
      </div>

      {(localError || upload.isError) && (
        <Alert details={localError ? [] : errorDetails(upload.error)}>{localError ?? errorMessage(upload.error)}</Alert>
      )}
      {upload.isSuccess && <Alert tone="success">{t.documents.uploaded(upload.data.originalFileName)}</Alert>}

      {documents.isPending ? (
        <Loader />
      ) : documents.isError ? (
        <ErrorState error={documents.error} onRetry={() => documents.refetch()} />
      ) : (
        <DocumentGrid
          patient="me"
          documents={visible}
          deletingId={remove.isPending ? remove.variables : null}
          onDelete={(document) => {
            if (window.confirm(t.card.confirmDelete(document.originalFileName))) remove.mutate(document.id);
          }}
        />
      )}
    </Page>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
