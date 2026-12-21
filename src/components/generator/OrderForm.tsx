import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from './Section';
import styles from './OrderForm.module.css';

interface Props {
  orderRef: string;
  invoiceNumber: string;
  loading: boolean;
  onRefChange: (ref: string) => void;
  onInvoiceNumberChange: (number: string) => void;
  onSubmit: () => void;
}

export function OrderForm({ orderRef, invoiceNumber, loading, onRefChange, onInvoiceNumberChange, onSubmit }: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <Section title="1. Get order">
      <form onSubmit={submit}>
        <Field label="Order ref" value={orderRef} placeholder="e.g. tkf3dbgd" autoComplete="off" onChange={(e) => onRefChange(e.target.value)} />
        <Field
          label="Invoice number"
          value={invoiceNumber}
          placeholder="e.g. 000001/RATA_FIN/BP/12/2026"
          hint="Optional. Finds the order ref from an issued number."
          autoComplete="off"
          className={styles.second}
          onChange={(e) => onInvoiceNumberChange(e.target.value)}
        />
        <Button type="submit" variant="primary" disabled={loading} className={styles.go}>
          {loading ? 'Getting order...' : 'Get order'}
        </Button>
      </form>
    </Section>
  );
}
