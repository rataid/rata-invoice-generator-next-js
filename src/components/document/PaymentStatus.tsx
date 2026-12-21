import { rupiah } from '@/lib/money/money';
import type { PayLine } from '@/lib/order/rata-chain';
import { Box } from './Box';
import styles from './PaymentStatus.module.css';

const lineClass = (kind: PayLine['kind']) => [styles.line, kind === 'r' ? styles.outstanding : ''].join(' ').trim();

export function PaymentStatus({ lines }: { lines: PayLine[] }) {
  return (
    <Box>
      <h4 className={styles.title}>Payment Status</h4>
      {lines.map((l, i) => (
        <div key={i} className={lineClass(l.kind)}>
          <span>{l.kind === 'b' ? <b>{l.label}</b> : l.label}</span>
          <span>{l.kind === 'b' ? <b>{rupiah(l.amount)}</b> : rupiah(l.amount)}</span>
        </div>
      ))}
    </Box>
  );
}
