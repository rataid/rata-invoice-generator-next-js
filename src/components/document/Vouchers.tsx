import { Box } from './Box';
import styles from './Vouchers.module.css';

export function Vouchers({ codes }: { codes: string[] }) {
  return (
    <Box className={styles.vouch}>
      <span>Applied Voucher</span>
      <span>{codes.join(', ')}</span>
    </Box>
  );
}
