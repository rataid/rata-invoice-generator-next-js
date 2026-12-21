import { useCallback, useState } from 'react';
import { REF_PATTERN, loadOrder, orderErrorMessage, type LoadedOrder } from '@/lib/metabase/client';
import { MetabaseError } from '@/lib/metabase/transport';

async function refForNumber(rawNumber: string): Promise<string> {
  const number = rawNumber.trim().toUpperCase();
  const res = await fetch(`/api/documents?q=${encodeURIComponent(number)}`, { cache: 'no-store' });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || !Array.isArray(json.items)) {
    throw new Error((json && typeof json.error === 'string' && json.error) || 'Could not look up the invoice number.');
  }
  const match = json.items.find((item: { numberDocument: string }) => item.numberDocument.toUpperCase() === number);
  if (!match) throw new Error('No document with that number.');
  return String(match.orderRef);
}

export function useOrder(onLoaded: (loaded: LoadedOrder) => void, onRefFound: (ref: string) => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (rawRef: string, rawNumber: string) => {
    setLoading(true);
    setError('');
    try {
      let ref = rawRef.trim();
      if (rawNumber.trim()) {
        ref = await refForNumber(rawNumber);
        onRefFound(ref);
      }
      if (!REF_PATTERN.test(ref)) {
        setError('Enter a valid order ref (letters/digits).');
        return;
      }
      onLoaded(await loadOrder(ref));
    } catch (err) {
      setError(err instanceof MetabaseError ? orderErrorMessage(err) : (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [onLoaded, onRefFound]);

  return { loading, error, load };
}
