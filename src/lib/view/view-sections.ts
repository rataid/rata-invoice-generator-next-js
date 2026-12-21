import { rupiah, terbilang } from '@/lib/money/money';
import { fmtDate } from './format-date';
import type { HiddenInfo } from '@/lib/order/hidden-items';
import type { DocBody, DocLine } from '@/lib/order/types';
import type { DocumentKind, InfoRow, SummaryRow, ViewRow } from './view';

export function infoRows(kind: DocumentKind, a: {
  documentNumber: string | null;
  ref: string;
  orderDate: string;
  dueDate: string;
  visitDate: string;
}): InfoRow[] {
  const rows: InfoRow[] = kind === 'receipt'
    ? [
      { label: 'Order #', value: a.ref.toUpperCase() },
      { label: 'Due Date', value: fmtDate(a.dueDate) },
      { label: 'Visit Date', value: fmtDate(a.visitDate) },
    ]
    : [
      { label: 'Order Date', value: fmtDate(a.orderDate) },
      { label: 'Order ID', value: a.ref },
      { label: 'Visit Date', value: fmtDate(a.visitDate) },
    ];
  if (a.documentNumber !== null) rows.unshift({ label: kind === 'receipt' ? 'Receipt No.' : 'Invoice No.', value: a.documentNumber });
  return rows;
}

export function summaryRows(kind: DocumentKind, b: DocBody): SummaryRow[] {
  const out: SummaryRow[] = [];
  if (kind === 'receipt') {
    out.push(
      { label: 'Subtotal', amount: b.subtotalPrice },
      { label: 'Item discount total', amount: b.itemDisc },
      { label: 'Subtotal (after discount)', amount: b.subtotal },
      { label: 'Transaction discount', amount: b.trans },
    );
    if (b.admin > 0) out.push({ label: 'Admin fee', amount: b.admin });
  } else {
    out.push({ label: 'Subtotal', amount: b.subtotal });
    if (b.admin > 0) out.push({ label: 'Admin fee', amount: b.admin });
    out.push({ label: 'Transaction discount', amount: b.trans });
    if (b.dp > 0) out.push({ label: 'DP deduction', amount: b.dp });
  }
  out.push({ label: 'GRAND TOTAL', amount: b.total, grand: true });
  return out;
}

export const statedWords = (kind: DocumentKind, total: number): string =>
  kind === 'receipt' ? terbilang(total).replace(/rupiah$/, 'Rupiah') : terbilang(total);

export const viewRows = (rows: readonly DocLine[]): ViewRow[] =>
  rows.map((r) => ({ title: r.title, sub: r.sub || '', quantity: r.quantity, price: r.price, discount: r.discount, disc: r.disc, amount: r.amount }));

export const hiddenHint = (h: HiddenInfo): string =>
  h.n
    ? `${h.n} dentist fee item(s)${h.sum ? ', worth ' + rupiah(h.sum) + ' (totals unchanged)' : ' (Rp0)'}: ${h.names.join(', ')}.`
    : 'No dentist fee items in this invoice.';
