import { rupiah } from '@/lib/money/money';
import type { DocumentView } from '@/lib/view/view';
import { Box } from './Box';
import styles from './SummaryBox.module.css';

export function SummaryBox({ view }: { view: DocumentView }) {
  return (
    <div>
      <Box className={styles.sum}>
        {view.summary.map((r) => (
          <div key={r.label} className={r.grand ? styles.grand : undefined}>
            <span>{r.label}</span>
            <span>{rupiah(r.amount)}</span>
          </div>
        ))}
      </Box>
      <div className={styles.stated}>
        <span>Stated Amount:</span>
        <b>{view.statedWords}</b>
      </div>
    </div>
  );
}
