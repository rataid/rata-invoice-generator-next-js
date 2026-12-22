import type { DocumentView } from '@/lib/view/view';
import styles from './Footer.module.css';

export function Footer({ view }: { view: DocumentView }) {
  const { clinic, footer } = view;
  return (
    <div className={styles.foot}>
      {clinic.name && <p className={styles.name}>{clinic.name}</p>}
      {clinic.address && <p className={styles.line}>{clinic.address}</p>}
      {(clinic.email || clinic.phone) && (
        <p className={styles.contact}>
          {clinic.email && <span><img src="/icons/email.svg" alt="" className={styles.mailIcon} />{clinic.email}</span>}
          {clinic.phone && <span className={styles.phone}><img src="/icons/phone.svg" alt="" className={styles.phoneIcon} />{clinic.phone}</span>}
        </p>
      )}
      {footer.map((l) => <div key={l} className={styles.note}>{l}</div>)}
    </div>
  );
}
