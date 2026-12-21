import type { DocumentView } from '@/lib/view/view';
import styles from './Header.module.css';

export function Header({ view }: { view: DocumentView }) {
  return (
    <div className={styles.head}>
      <div className={styles.logo}><img src={view.brand.logoSrc} alt={view.brand.name} /></div>
      <div />
      <div className={styles.title}>{view.title}</div>
    </div>
  );
}
