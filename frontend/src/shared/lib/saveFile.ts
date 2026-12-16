import type { DownloadedFile } from '../api/client';

/** Hands a downloaded Blob to the browser as a regular file download. */
export function saveFile({ blob, fileName }: DownloadedFile): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before freeing the memory.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Opens a Blob (e.g. the PDF card) in a new tab for viewing or printing. */
export function openFile({ blob }: DownloadedFile, target: Window | null): void {
  const url = URL.createObjectURL(blob);
  if (target) {
    target.location.href = url;
  } else {
    window.location.href = url;
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
