import type { DocumentView } from '@/lib/view/view';
import { CustomerBox } from './CustomerBox';
import { Footer } from './Footer';
import { Header } from './Header';
import { ItemsTable } from './ItemsTable';
import { NotesBox } from './NotesBox';
import { PaymentStatus } from './PaymentStatus';
import { Signature } from './Signature';
import { SummaryBox } from './SummaryBox';
import { Vouchers } from './Vouchers';
import { LogoMark, PreviewMark } from './Watermarks';
import styles from './DocumentSheet.module.css';

function Lower({ view }: { view: DocumentView }) {
  const payment = <PaymentStatus lines={view.payment} />;
  const summary = <SummaryBox view={view} />;
  if (view.kind === 'receipt') {
    return <div className={styles.lower}><div>{payment}</div>{summary}</div>;
  }
  const notes = view.notes;
  return (
    <div className={`${styles.lower} ${styles.stretch}`}>
      {notes ? <NotesBox title="Notes" text={notes.notes} /> : <div />}
      {summary}
      {notes ? <NotesBox title="Diagnosis" text={notes.diagnosis} /> : <div />}
      <div>{payment}</div>
    </div>
  );
}

export function DocumentSheet({ view }: { view: DocumentView }) {
  return (
    <article className={styles.page} style={{ ['--brand' as string]: view.brand.color }}>
      <PreviewMark />
      {view.brand.watermark && <LogoMark src={view.brand.logoSrc} />}
      <div className={styles.content}>
        {view.blockedWhy && (
          <div role="alert" className={styles.blocked}>{view.title} NOT AVAILABLE: {view.blockedWhy}</div>
        )}
        <Header view={view} />
        <CustomerBox customer={view.customer} infoRows={view.infoRows} />
        <ItemsTable nameHeading={view.nameHeading} rows={view.rows} note={view.fullNote} />
        <Vouchers codes={view.appliedVouchers} />
        <Lower view={view} />
        <Signature signature={view.signature} />
      </div>
      <Footer view={view} />
    </article>
  );
}
