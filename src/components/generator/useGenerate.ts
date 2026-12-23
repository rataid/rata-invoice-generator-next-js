import { useCallback, useEffect, useState } from 'react';
import type { OrderData } from '@/lib/view/view-input';
import type { DocumentKind } from '@/lib/view/view';

export interface Issued {
  orderId: string;
  document: DocumentKind;
  documentNumber: string;
  documentId: string;
  notes: string | null;
  diagnosis: string | null;
}

export function useGenerate(data: OrderData | null, document: DocumentKind, notes: string, diagnosis: string, onIssued: (issued: Issued) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const orderId = data ? data.order.order.id : '';
  const orderRef = data ? String(data.order.order.ref) : '';

  useEffect(() => {
    setError('');
    if (!orderId) return;
    let alive = true;
    const type = document === 'receipt' ? 'RECEIPT' : 'INVOICE';
    fetch(`/api/documents?type=${type}&q=${encodeURIComponent(orderId)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const existing = json && Array.isArray(json.items) ? json.items.find((item: { orderId: string }) => item.orderId === orderId) : null;
        if (alive && existing) {
          onIssued({
            orderId, document, documentNumber: existing.numberDocument, documentId: existing.id,
            notes: existing.notes ?? null, diagnosis: existing.diagnosis ?? null,
          });
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [data, orderId, document, onIssued]);

  const generate = useCallback(async () => {
    if (!orderId) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: document === 'receipt' ? 'RECEIPT' : 'INVOICE', orderId, orderRef, notes, diagnosis }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || typeof json.numberDocument !== 'string' || typeof json.id !== 'string') {
        setError((json && typeof json.error === 'string' && json.error) || 'Could not generate the number.');
        return;
      }
      onIssued({
        orderId,
        document,
        documentNumber: json.numberDocument,
        documentId: json.id,
        notes: json.notes ?? null,
        diagnosis: json.diagnosis ?? null,
      });
    } catch {
      setError('Could not generate the number.');
    } finally {
      setBusy(false);
    }
  }, [orderId, orderRef, document, notes, diagnosis, onIssued]);

  return { busy, error, generate };
}
