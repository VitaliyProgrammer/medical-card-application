import { useRef, useState, type DragEvent } from 'react';
import type { DocumentType } from '../../shared/api/types';
import { Page } from '../../shared/layout/Page';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { formatFileSize, pluralize } from '../../shared/lib/format';
import { documentTypeLabel } from '../../shared/lib/labels';
import { Button } from '../../shared/ui/Button';
import { SelectField } from '../../shared/ui/Field';
import { Icon } from '../../shared/ui/Icon';
import { Alert, ErrorState, Loader } from '../../shared/ui/States';
import { DocumentGrid } from '../medical-record/DocumentGrid';
import { useDocuments } from '../medical-record/api';
import { useDeleteDocument, useUploadDocument } from './api';
import styles from './DocumentsPage.module.css';

// Mirrors the backend checks (DocumentServiceImpl + FileSignatures): fail fast, the server re-checks.
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
const DOCUMENT_TYPES = Object.keys(documentTypeLabel) as DocumentType[];

export function DocumentsPage() {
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
      setLocalError('Підтримуються лише PDF, JPG і PNG');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setLocalError(`Файл завеликий (${formatFileSize(file.size)}). Максимум — 10 МБ`);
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
      title="Документи"
      meta={
        documents.data
          ? `${all.length} ${pluralize(all.length, ['файл', 'файли', 'файлів'])} · ${formatFileSize(totalSize)}`
          : undefined
      }
      actions={
        <Button onClick={() => fileInput.current?.click()} loading={upload.isPending}>
          {!upload.isPending && <Icon name="upload" size={14} />}
          Завантажити документ
        </Button>
      }
    >
      <div className={styles.chips} role="group" aria-label="Фільтр за типом">
        <Chip active={filter === 'ALL'} onClick={() => setFilter('ALL')}>
          Усі · {all.length}
        </Chip>
        {DOCUMENT_TYPES.map((type) => {
          const count = all.filter((document) => document.documentType === type).length;
          if (count === 0 && filter !== type) return null;
          return (
            <Chip key={type} active={filter === type} onClick={() => setFilter(type)}>
              {documentTypeLabel[type]} · {count}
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
          <div className={styles.dropTitle}>Перетягніть файл сюди або натисніть «Завантажити документ»</div>
          <div className={styles.dropHint}>PDF, JPG, PNG · до 10 МБ</div>
        </div>
        <SelectField
          label="Тип документа"
          className={styles.typeSelect}
          value={uploadType}
          onChange={(event) => setUploadType(event.target.value as DocumentType)}
        >
          {DOCUMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {documentTypeLabel[type]}
            </option>
          ))}
        </SelectField>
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
        <Alert>
          {localError ?? errorMessage(upload.error)}
          {errorDetails(upload.error).length > 0 && <ul>{errorDetails(upload.error).map((d) => <li key={d}>{d}</li>)}</ul>}
        </Alert>
      )}
      {upload.isSuccess && <Alert tone="success">Документ «{upload.data.originalFileName}» завантажено</Alert>}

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
            if (window.confirm(`Видалити «${document.originalFileName}»?`)) remove.mutate(document.id);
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
