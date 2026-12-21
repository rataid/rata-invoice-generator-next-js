import { isTanamVinir } from './classify';
import { num } from './num';
import type { DocLine, InvoiceType, OrderLineInfo, PlanData } from './types';

export const hideExcluded = (rows: readonly DocLine[]): DocLine[] => rows.filter((x) => !x.exj);

export interface HiddenInfo { n: number; sum: number; names: string[] }

// Totals stay as stored
export function hiddenItems(type: InvoiceType | null, plan: PlanData | null, fullInvoiceOn: boolean, items: readonly OrderLineInfo[]): HiddenInfo {
  const tv = isTanamVinir(type);
  let list: Array<{ title: string; exj: boolean | null | undefined; amount: number }>;
  if (tv && plan && plan.rule2 && plan.rule2.done && fullInvoiceOn && plan.planInvoice) {
    list = (plan.planInvoice.products || []).map((p) => ({ title: p.title, exj: p.exj, amount: num(p.subtotal) }));
  } else if (tv && plan && plan.slipInvoice) {
    list = plan.slipInvoice.lines;
  } else {
    list = items.map((it) => ({ title: it.title, exj: it.exj, amount: num(it.price) * num(it.quantity) - num(it.discount) * num(it.quantity) }));
  }
  const hid = list.filter((x) => x.exj);
  return { n: hid.length, sum: hid.reduce((s, x) => s + num(x.amount), 0), names: hid.map((x) => x.title) };
}
