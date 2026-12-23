import { useCallback, useState } from 'react';
import { REF_PATTERN, loadOrder, orderErrorMessage, type LoadedOrder } from '@/lib/metabase/client';
import { MetabaseError } from '@/lib/metabase/transport';
import type { DocumentKind } from '@/lib/view/view';

async function refForNumber(rawNumber: string): Promise<{ ref: string; document: DocumentKind }> {
  const number = rawNumber.trim().toUpperCase();
  const res = await fetch(`/api/documents?q=${encodeURIComponent(number)}`, { cache: 'no-store' });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || !Array.isArray(json.items)) {
    throw new Error((json && typeof json.error === 'string' && json.error) || 'Could not look up the invoice number.');
  }
  const match = json.items.find((item: { numberDocument: string }) => item.numberDocument.toUpperCase() === number);
  if (!match) throw new Error('No document with that number.');
  return { ref: String(match.orderRef), document: match.type === 'RECEIPT' ? 'receipt' : 'invoice' };
}

export function useOrder(onLoaded: (loaded: LoadedOrder) => void, onRefFound: (ref: string) => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (rawRef: string, rawNumber: string) => {
    setLoading(true);
    setError('');
    try {
      let ref = rawRef.trim();
      let preferred: DocumentKind | undefined;
      if (rawNumber.trim()) {
        const found = await refForNumber(rawNumber);
        ref = found.ref;
        preferred = found.document;
        onRefFound(ref);
      }
      if (!REF_PATTERN.test(ref)) {
        setError('Enter a valid order ref (letters/digits).');
        return;
      }
      onLoaded(await loadOrder(ref, preferred));
    } catch (err) {
      setError(err instanceof MetabaseError ? orderErrorMessage(err) : (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [onLoaded, onRefFound]);

  return { loading, error, load };
}
