import { Table } from '@/components/ui/Table';
import { rupiah } from '@/lib/money/money';
import type { ViewRow } from '@/lib/view/view';
import styles from './ItemsTable.module.css';

export function ItemsTable({ nameHeading, rows, note }: { nameHeading: string; rows: ViewRow[]; note: string | null }) {
  return (
    <>
    <div className={styles.wrap}>
      <Table className={styles.items}>
        <thead>
          <tr>
            <th className={styles.no}>No.</th>
            <th>{nameHeading}</th>
            <th className={styles.qty}>Qty</th>
            <th className={styles.right}>Unit Price (Rp)</th>
            <th className={styles.right}>Discount (Rp)</th>
            <th className={styles.right}>Amount (Rp)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{r.title}{r.sub && <div className={styles.sub}>{r.sub}</div>}</td>
              <td className={styles.muted}>{r.quantity}</td>
              <td className={`${styles.right} ${styles.muted}`}>{rupiah(r.price)}</td>
              <td className={`${styles.right} ${styles.muted}`}>{rupiah(r.disc)}</td>
              <td className={styles.right}>{rupiah(r.amount)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
    {note && <p className={styles.note}>{note}</p>}
    </>
  );
}
