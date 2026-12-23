import { rupiah } from '@/lib/money/money';
import { fmtDate } from '@/lib/view/format-date';
import { num } from './num';
import { isBlockedStatus } from './order-status';
import type {
  DocBody, DocLine, DocTotals, PlanData, PlanRule, RawPlanOrder, RawPlanProducts, RawSlip, SlipInvoice,
} from './types';

export function totalsFromRows(rows: readonly DocLine[]): Pick<DocTotals, 'subtotalPrice' | 'itemDisc' | 'subtotal'> {
  return {
    subtotalPrice: rows.reduce((s, x) => s + x.price * x.quantity, 0),
    itemDisc: rows.reduce((s, x) => s + x.disc, 0),
    subtotal: rows.reduce((s, x) => s + x.amount, 0),
  };
}

export const emptyPlanData = (plannedOrderId = ''): PlanData => ({
  plannedOrderId, planInvoice: null, planOrders: null, planPaidOrders: [], planPaid: 0, slipInvoice: null, rule2: null,
});

// COMPLETED termin orders only
export function planPayments(plan: readonly RawPlanOrder[]): { orders: RawPlanOrder[]; paid: number } {
  const orders = plan.filter((x) => x.status === 'COMPLETED');
  return { orders, paid: orders.reduce((s, x) => s + num(x.total_payment), 0) };
}

export function terminOrdersUpTo(plan: readonly RawPlanOrder[], ref: string): RawPlanOrder[] | null {
  const cur = plan.find((x) => String(x.ref).toLowerCase() === String(ref).toLowerCase());
  return cur ? plan.filter((x) => String(x.sd) <= String(cur.sd)) : null;
}

// slip_item.price is always 0; the price comes from the plan product
export function slipLinesFromPlan(slip: RawSlip, planInvoice: RawPlanProducts | null): { lines: DocLine[]; warnings: string[] } {
  const warnings: string[] = [];
  const prods = new Map<string, NonNullable<RawPlanProducts['products']>[number]>();
  ((planInvoice && planInvoice.products) || []).forEach((p) => prods.set(p.id, p));
  const all = slip.lines || [];
  const unlinked = all.filter((l) => !l.pop);
  if (unlinked.length) warnings.push(`${unlinked.length} slip line(s) without a plan link not shown: ${unlinked.map((l) => l.title).join(', ')}.`);
  const lines = all.filter((l) => l.pop).map((l): DocLine => {
    const p = l.pop ? prods.get(l.pop) : undefined;
    if (!p) warnings.push(`Slip line "${l.title}" is not in this plan: price 0.`);
    const price = p ? num(p.price) : 0;
    const disc = p ? num(p.discount) : 0;
    const q = num(l.quantity);
    return {
      title: l.title, quantity: q, price, discount: disc, disc: disc * q,
      amount: Math.max(0, price - disc) * q, sub: '', pid: p ? p.product_id || '' : '', stage: '', exj: !!(p && p.exj),
    };
  });
  return { lines, warnings };
}

// done enables the Full invoice switch; payment is not required
export function buildPlanData(
  plannedOrderId: string,
  ref: string,
  plan: readonly RawPlanOrder[],
  products: RawPlanProducts | null,
  slip: RawSlip | null,
): { data: PlanData; warnings: string[] } {
  const warnings: string[] = [];
  const { orders, paid } = planPayments(plan);
  let slipLines: DocLine[] | null = null;
  if (slip) {
    const r = slipLinesFromPlan(slip, products);
    slipLines = r.lines;
    warnings.push(...r.warnings);
  }
  const S = slipLines ? slipLines.reduce((s, x) => s + x.amount, 0) : null;
  const list = (products && products.products) || [];
  const done = !!(products && products.plan && list.length && list.every((p) => p.status === 'COMPLETED'));
  const slipOk = !!slipLines && slipLines.length > 0 && S !== null && paid >= S;
  const rule2: PlanRule = { S, paid, done, slipOk };
  if (!slipLines || !slipLines.length) {
    warnings.push(done
      ? 'Order has no treatment slip from the plan. Turn on Full invoice to show the whole plan.'
      : 'Order has no treatment slip from the plan: invoice not available yet.');
  } else if (!slipOk) {
    warnings.push(`Slip invoice not available yet: plan paid (COMPLETED) ${rupiah(paid)} < slip ${rupiah(S)}.`);
  }
  const slipInvoice: SlipInvoice | null = slipLines ? { ref: (slip && slip.ref) || '', lines: slipLines, total: S || 0 } : null;
  return {
    data: { plannedOrderId, planInvoice: products, planOrders: terminOrdersUpTo(plan.filter((x) => !isBlockedStatus(x.status)), ref), planPaidOrders: orders, planPaid: paid, slipInvoice, rule2 },
    warnings,
  };
}

export function fullInvoiceSource(plan: PlanData | null, fullInvoiceOn: boolean): RawPlanProducts | null {
  return plan && plan.rule2 && plan.rule2.done && fullInvoiceOn && plan.planInvoice && plan.planInvoice.plan ? plan.planInvoice : null;
}

export function fullInvoiceBody(src: RawPlanProducts, planPaid: number): DocBody {
  const p = src.plan!;
  const rows = (src.products || []).map((it): DocLine => ({
    title: it.title, quantity: num(it.quantity), price: num(it.price), discount: num(it.discount),
    disc: num(it.discount) * num(it.quantity), amount: num(it.subtotal), sub: '', pid: it.product_id || '', stage: '', exj: !!it.exj,
  }));
  return {
    rows,
    subtotalPrice: num(p.subtotal_price),
    itemDisc: num(p.subtotal_discount),
    subtotal: num(p.subtotal),
    trans: num(p.discount),
    admin: 0,
    dp: num(p.dp_deduction),
    total: num(p.total),
    paid: num(planPaid),
  };
}

export function slipInvoiceBody(slip: SlipInvoice, planPaid: number): DocBody {
  const t = totalsFromRows(slip.lines);
  return { rows: slip.lines, ...t, trans: 0, admin: 0, dp: 0, total: t.subtotal, paid: num(planPaid) };
}

export function terminReceiptBody(orders: readonly RawPlanOrder[]): DocBody {
  const sumO = (k: 'total' | 'admin_fee' | 'discount' | 'voucher_discount' | 'total_payment') => orders.reduce((s, o) => s + num(o[k]), 0);
  const rows = orders.flatMap((o) => {
    const its = o.items || [];
    // Treatment items riding in the same order are not shown; fall back to all items if none is a termin.
    const pay = its.filter((it) => it.poi);
    return (pay.length ? pay : its).map((it): DocLine => ({
      title: it.title, quantity: num(it.quantity), price: num(it.price), discount: num(it.discount),
      disc: num(it.discount) * num(it.quantity) + num(it.voucher_discount), amount: num(it.subtotal),
      sub: `${String(o.ref).toUpperCase()} · ${fmtDate(String(o.sd || '').slice(0, 10))}`, pid: '', stage: '', exj: false,
    }));
  });
  return {
    rows, ...totalsFromRows(rows),
    trans: sumO('discount') + sumO('voucher_discount'),
    admin: sumO('admin_fee'),
    dp: 0,
    total: sumO('total'),
    paid: sumO('total_payment'),
  };
}

/** Slip invoice outstanding never goes below 0; other documents keep the raw difference. */
export const outstandingOf = (total: number, paid: number, isSlip: boolean): number =>
  isSlip ? Math.max(0, total - paid) : total - paid;
