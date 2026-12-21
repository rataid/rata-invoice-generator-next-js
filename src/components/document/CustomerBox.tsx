import type { ViewCustomer, InfoRow } from '@/lib/view/view';
import { Box } from './Box';
import { InfoBox } from './InfoBox';
import styles from './CustomerBox.module.css';

export function CustomerBox({ customer, infoRows }: { customer: ViewCustomer; infoRows: InfoRow[] }) {
  return (
    <Box className={styles.cust}>
      <div>
        <div className={styles.label}>Customer</div>
        <div className={styles.name}>{customer.name || '\u00a0'}</div>
        <div className={styles.address}>{customer.address}</div>
        <div className={styles.contact}>
          {customer.phone && <span><img src="/icons/phone.svg" alt="" className={styles.phoneIcon} />{customer.phone}</span>}
          {customer.email && <span className={styles.email}><img src="/icons/email.svg" alt="" className={styles.mailIcon} />{customer.email}</span>}
        </div>
      </div>
      <InfoBox rows={infoRows} />
    </Box>
  );
}
