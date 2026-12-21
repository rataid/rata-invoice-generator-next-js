'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Table } from '@/components/ui/Table';
import styles from './DocumentsSearch.module.css';

interface Item {
  id: string;
  type: 'INVOICE' | 'RECEIPT';
  numberDocument: string;
  orderId: string;
  orderRef: string;
  downloads: number;
  createdAt: string;
}

interface Result {
  items: Item[];
  counts: { INVOICE: number; RECEIPT: number };
}

interface Filters {
  q: string;
  type: string;
  month: string;
  year: string;
}

const GMT7_OFFSET_MS = 7 * 60 * 60 * 1000;

const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'INVOICE', label: 'Invoice' },
  { value: 'RECEIPT', label: 'Receipt' },
];
const MONTH_OPTIONS = [
  { value: '', label: 'All' },
  ...Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1).padStart(2, '0') })),
];

const formatCreatedAt = (iso: string) => new Date(new Date(iso).getTime() + GMT7_OFFSET_MS).toISOString().slice(0, 16).replace('T', ' ');

export function DocumentsSearch() {
  const [filters, setFilters] = useState<Filters>({ q: '', type: '', month: '', year: '' });
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (f: Filters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (f.q.trim()) params.set('q', f.q.trim());
      if (f.type) params.set('type', f.type);
      if (f.month) params.set('month', f.month);
      if (f.year.trim()) params.set('year', f.year.trim());
      const res = await fetch(`/api/documents?${params}`, { cache: 'no-store' });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || !Array.isArray(json.items)) {
        setResult(null);
        setError((json && typeof json.error === 'string' && json.error) || 'Could not load documents.');
        return;
      }
      setResult(json);
    } catch {
      setResult(null);
      setError('Could not load documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { search({ q: '', type: '', month: '', year: '' }); }, [search]);

  const set = (key: keyof Filters) => (value: string) => setFilters((f) => ({ ...f, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    search(filters);
  };

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.title}>Documents</h1>
        <Link href="/" className={styles.back}>Back to generator</Link>
      </div>
      <Card>
        <form className={styles.filters} onSubmit={submit}>
          <div className={styles.grow}>
            <Field label="Number, order id or order ref" value={filters.q} autoComplete="off" onChange={(e) => set('q')(e.target.value)} />
          </div>
          <Select label="Type" options={TYPE_OPTIONS} value={filters.type} onChange={(e) => set('type')(e.target.value)} />
          <Select label="Month" options={MONTH_OPTIONS} value={filters.month} onChange={(e) => set('month')(e.target.value)} />
          <Field label="Year" value={filters.year} inputMode="numeric" maxLength={4} placeholder="2026" autoComplete="off" onChange={(e) => set('year')(e.target.value)} />
          <Button type="submit" variant="primary" disabled={loading}>{loading ? 'Searching...' : 'Search'}</Button>
        </form>
        {error && <Alert variant="error">{error}</Alert>}
        {result && (
          <>
            <p className={styles.counts}>Invoices: {result.counts.INVOICE} · Receipts: {result.counts.RECEIPT}</p>
            {result.items.length === 0 ? (
              <p className={styles.empty}>No documents found.</p>
            ) : (
              <div className={styles.scroll}>
                <Table>
                  <thead>
                    <tr>
                      <th>Number</th><th>Type</th><th>Order ref</th><th>Order id</th><th>Downloads</th><th>Created at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.numberDocument}</td>
                        <td>{item.type === 'INVOICE' ? 'Invoice' : 'Receipt'}</td>
                        <td>{item.orderRef}</td>
                        <td>{item.orderId}</td>
                        <td>{item.downloads}</td>
                        <td>{formatCreatedAt(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
