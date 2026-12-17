import { useState } from 'react';
import { errorMessage } from '../../shared/lib/errors';
import { openFile, saveFile } from '../../shared/lib/saveFile';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { downloadCardPdf, type PatientRef } from './api';
import styles from './ExportPdfButton.module.css';
import { useT } from '../../shared/i18n';

interface ExportPdfButtonProps {
  patient: PatientRef;
  patientName?: string;
  variant?: 'primary' | 'soft';
}

/**
 * The PDF itself is built by the backend (one template for the patient, the doctor and share
 * links), so the frontend only downloads it with the access token attached.
 */
export function ExportPdfButton({ patient, patientName, variant = 'primary' }: ExportPdfButtonProps) {
  const t = useT();
  const [busy, setBusy] = useState<'open' | 'save' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setBusy('save');
    setError(null);
    try {
      const file = await downloadCardPdf(patient);
      saveFile({ ...file, fileName: buildFileName(t.record.pdf.fileName, patientName) });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  async function handleOpen() {
    // Open the tab synchronously inside the click, otherwise the popup blocker stops it.
    const tab = window.open('', '_blank');
    setBusy('open');
    setError(null);
    try {
      openFile(await downloadCardPdf(patient), tab);
    } catch (caught) {
      tab?.close();
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.buttons}>
        <Button
          variant="secondary"
          className={styles.raised}
          onClick={handleOpen}
          loading={busy === 'open'}
          disabled={busy !== null}
          title={t.record.pdf.viewHint}
        >
          {busy !== 'open' && <Icon name="eye" size={14} />}
          {t.record.pdf.view}
        </Button>
        <Button
          variant={variant}
          className={styles.raised}
          onClick={handleSave}
          loading={busy === 'save'}
          disabled={busy !== null}
          title={t.record.pdf.downloadHint}
        >
          {busy !== 'save' && <Icon name="download" size={14} />}
          {t.record.pdf.download}
        </Button>
      </div>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function buildFileName(prefix: string, patientName?: string): string {
  const date = new Date().toISOString().slice(0, 10);
  const name = patientName ? `_${patientName.replace(/\s+/g, '_')}` : '';
  return `${prefix}${name}_${date}.pdf`;
}
