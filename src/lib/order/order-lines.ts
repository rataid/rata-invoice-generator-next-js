import { calculate, type OrderInput, type CalcResult } from '@/lib/money/calc';
import { rupiah } from '@/lib/money/money';
import { STAGE_MAP } from '@/lib/rules/stage-names';
import { unknownStageIds, unknownStageWarning } from './map-lines';
import type { DocBody, OrderLineInfo, RawOrderAnswer } from './types';

export interface ParsedOrder {
  lines: OrderLineInfo[];
  calcInput: OrderInput;
  calc: CalcResult;
  warnings: string[];
}

// Resolved item and order vouchers are carried as fixed AMOUNT vouchers so totals match the stored values
export function parseOrder(raw: RawOrderAnswer, stages: Readonly<Record<string, string>> = STAGE_MAP): ParsedOrder {
  const o = raw.order;
  const lines: OrderLineInfo[] = (raw.items || []).map((it) => ({
    id: it.id,
    product_id: it.product_id || '',
    stage: it.stage_id || '',
    exj: !!it.exj,
    title: it.title,
    quantity: it.quantity,
    price: it.price,
    discount: it.discount,
  }));
  const itemVoucher = (raw.items || []).map((it) => it.voucher_discount || 0);

  const calcInput: OrderInput = {
    items: lines.map((it, i) => ({
      ...it,
      vouchers: itemVoucher[i] > 0 ? [{ type: 'AMOUNT' as const, amount: itemVoucher[i] }] : [],
    })),
    adminFee: o.admin_fee || 0,
    discount: o.discount || 0,
    orderVouchers: o.voucher_discount > 0 ? [{ type: 'AMOUNT' as const, amount: o.voucher_discount }] : [],
    proratedVouchers: [],
    payments: (raw.payments || []).filter((p) => !p.is_canceled).map((p) => ({
      status: p.status === 'UNVALIDATED' ? 'UNVALIDATED' : 'VALIDATED',
      balanceType: p.type === 'CREDIT' ? 'CREDIT' as const : 'DEBIT' as const,
      amount: p.type === 'CREDIT' ? p.credit || 0 : p.debit || 0,
    })),
  };

  const calc = calculate(calcInput);
  const warnings: string[] = [];
  if (calc.total !== o.total) warnings.push(`Calculated total ${rupiah(calc.total)} differs from stored total ${rupiah(o.total)}.`);
  if (calc.subtotal !== o.subtotal) warnings.push(`Calculated subtotal ${rupiah(calc.subtotal)} differs from stored ${rupiah(o.subtotal)}.`);
  if (!lines.length) warnings.push('Order has no items.');
  const unknown = unknownStageWarning(unknownStageIds(lines.map((l) => l.stage), { stages }));
  if (unknown) warnings.push(unknown);
  return { lines, calcInput, calc, warnings };
}

export function orderBody(parsed: ParsedOrder, storedTotalPayment: number | null | undefined): DocBody {
  const r = parsed.calc;
  const rows = r.items.map((it, i) => ({
    title: it.title,
    quantity: it.quantity,
    price: it.price,
    discount: it.discount,
    disc: it.subtotalDiscount + it.voucherDiscount,
    amount: it.subtotal,
    sub: '',
    pid: parsed.lines[i]?.product_id || '',
    stage: parsed.lines[i]?.stage || '',
    exj: !!parsed.lines[i]?.exj,
  }));
  return {
    rows,
    subtotalPrice: r.subtotalPrice,
    itemDisc: r.subtotalDiscount + r.subtotalVoucherDiscount,
    subtotal: r.subtotal,
    trans: r.discount + r.voucherDiscount,
    admin: r.adminFee,
    dp: 0,
    total: r.total,
    // Stored value is authoritative when the order was loaded.
    paid: storedTotalPayment != null ? storedTotalPayment : r.totalPayment,
  };
}
