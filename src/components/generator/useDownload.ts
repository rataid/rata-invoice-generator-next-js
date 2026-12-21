import { useCallback, useState } from 'react';
import type { DocumentView } from '@/lib/view/view';

interface DownloadTarget {
  documentId: string;
  isSummary: boolean;
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const downloadsUrl = (documentId: string) => `/api/documents/${encodeURIComponent(documentId)}/downloads`;

async function reserveDownload(documentId: string, isSummary: boolean) {
  const res = await fetch(downloadsUrl(documentId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isSummary }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || typeof json.downloadId !== 'string' || typeof json.copyMark !== 'boolean') {
    throw new Error((json && typeof json.error === 'string' && json.error) || 'Could not start the download.');
  }
  return json as { downloadId: string; copyMark: boolean };
}

const markFailed = (documentId: string, downloadId: string) =>
  fetch(`${downloadsUrl(documentId)}/${encodeURIComponent(downloadId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ failed: true }),
  }).catch(() => undefined);

export function useDownload(view: DocumentView | null, target: DownloadTarget | null) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const download = useCallback(async () => {
    if (!view || !target) return;
    setBusy(true);
    setError('');
    let reserved: { downloadId: string; copyMark: boolean } | null = null;
    try {
      reserved = await reserveDownload(target.documentId, target.isSummary);
      const { buildPdf } = await import('@/lib/pdf/build-pdf');
      saveBlob(await buildPdf({ ...view, copyMark: reserved.copyMark }), `${view.fileBase}.pdf`);
    } catch (err) {
      if (reserved) await markFailed(target.documentId, reserved.downloadId);
      setError((reserved ? 'Could not create the PDF: ' : '') + ((err as Error).message || String(err)));
    } finally {
      setBusy(false);
    }
  }, [view, target]);

  return { busy, error, download };
}
