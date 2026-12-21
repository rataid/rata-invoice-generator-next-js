import type { InfoRow } from '@/lib/view/view';
import styles from './InfoBox.module.css';

export function InfoBox({ rows }: { rows: InfoRow[] }) {
  return (
    <div className={styles.info}>
      {rows.map((r, index) => (
        <div key={r.label} className={index % 2 === 1 ? styles.right : undefined}>
          <div className={styles.label}>{r.label}</div>
          <div className={styles.value}>{r.value}</div>
        </div>
      ))}
    </div>
  );
}
