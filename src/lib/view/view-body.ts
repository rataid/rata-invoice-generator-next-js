import { isTanamVinir } from '@/lib/order/classify';
import { aliasTitle, applyAlias, DEFAULT_RULES, receiptName, stageName } from '@/lib/order/map-lines';
import { hideExcluded } from '@/lib/order/hidden-items';
import { orderBody, type ParsedOrder } from '@/lib/order/order-lines';
import {
  fullInvoiceBody, fullInvoiceSource, slipInvoiceBody, terminReceiptBody, totalsFromRows,
} from '@/lib/order/plan-docs';
import type { DocBody, InvoiceType, PlanData } from '@/lib/order/types';
import type { DocumentKind } from './view';

export interface ChosenBody {
  body: DocBody;
  /** Slip layout: outstanding never goes below 0. */
  isSlip: boolean;
  isFull: boolean;
}

interface Args {
  kind: DocumentKind;
  type: InvoiceType | null;
  ref: string;
  parsed: ParsedOrder;
  storedTotalPayment: number;
  plan: PlanData | null;
  aliasOn: boolean;
  fullInvoiceOn: boolean;
  hideDentistFeeItems: boolean;
}

export function chooseBody(a: Args): ChosenBody {
  const receipt = a.kind === 'receipt';
  const tv = isTanamVinir(a.type);
  const plan = a.plan;
  let body = orderBody(a.parsed, a.storedTotalPayment);
  if (receipt && plan && plan.planOrders && plan.planOrders.length) {
    const own = plan.planOrders.filter((x) => String(x.ref).toLowerCase() === a.ref.toLowerCase());
    body = terminReceiptBody(a.fullInvoiceOn || !own.length ? plan.planOrders : own);
  }

  const full = !receipt && tv ? fullInvoiceSource(plan, a.fullInvoiceOn) : null;
  const slip = !receipt && tv && !full && plan && plan.slipInvoice ? plan.slipInvoice : null;
  if (full && plan) body = fullInvoiceBody(full, plan.planPaid);
  else if (slip && plan) body = slipInvoiceBody(slip, plan.planPaid);

  let rows = body.rows;
  if (a.hideDentistFeeItems && (!receipt || a.type === 'RATA')) rows = hideExcluded(rows);
  if (receipt && a.aliasOn) {
    rows = rows.map((x) => {
      const aliased = tv ? x.title : aliasTitle(x, DEFAULT_RULES);
      return { ...x, title: stageName(x.stage, aliased !== x.title ? aliased : receiptName(x.title, DEFAULT_RULES), DEFAULT_RULES) };
    });
  }
  if (!receipt && a.aliasOn) {
    const products = (plan && plan.planInvoice && plan.planInvoice.products) || [];
    rows = applyAlias(rows, products, tv && a.type ? a.type : 'RATA', true, DEFAULT_RULES);
    if (slip) {
      const t = totalsFromRows(rows);
      body = { ...body, ...t, total: t.subtotal };
    }
  }
  return { body: { ...body, rows }, isSlip: !!slip, isFull: !!full };
}
