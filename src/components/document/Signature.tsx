import type { DocumentView } from '@/lib/view/view';
import styles from './Signature.module.css';

export function Signature({ signature }: { signature: DocumentView['signature'] }) {
  return (
    <div className={styles.sign}>
      <div className={styles.inner}>
        <div className={styles.blank} />
        <div className={styles.label}>{signature.label}</div>
      </div>
    </div>
  );
}
