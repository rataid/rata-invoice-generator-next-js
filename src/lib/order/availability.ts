import { rupiah } from '@/lib/money/money';
import { isTanamVinir } from './classify';
import { blockedStatusWhy, isBlockedStatus } from './order-status';
import type { InvoiceType, PlanData, RawOrderAnswer } from './types';

export interface DocAvailability {
  ok: boolean;
  why: string;
}

export interface Availability {
  loaded: boolean;
  invoice: DocAvailability;
  receipt: DocAvailability;
}

const NOT_LOADED: DocAvailability = { ok: false, why: 'Get an order first.' };
const OK: DocAvailability = { ok: true, why: '' };

const NO_ALIGNER_INVOICE: DocAvailability = { ok: false, why: 'Aligner orders have no invoice.' };

export const hasAlignerItem = (order: RawOrderAnswer): boolean => !!order.items?.some((i) => String(i.ptype ?? '').toUpperCase() === 'ALIGNER');

// Paid means COMPLETED orders only; already applied when plan.rule2.paid is built
export function availability(
  loaded: boolean, type: InvoiceType | null, plan: PlanData | null, fullInvoiceOn: boolean, hasAligner: boolean, status: string | null
): Availability {
  if (!loaded) return { loaded: false, invoice: NOT_LOADED, receipt: NOT_LOADED };
  if (isBlockedStatus(status)) {
    const blocked: DocAvailability = { ok: false, why: blockedStatusWhy(status) };
    return { loaded: true, invoice: blocked, receipt: blocked };
  }
  if (!isTanamVinir(type)) return { loaded: true, invoice: hasAligner ? NO_ALIGNER_INVOICE : OK, receipt: OK };

  const r2 = plan && plan.rule2;
  const hasSlip = !!(plan && plan.slipInvoice && plan.slipInvoice.lines.length);
  let invoice: DocAvailability;
  if (!r2) invoice = { ok: false, why: 'Treatment plan data is incomplete.' };
  else if (r2.done && fullInvoiceOn) invoice = { ok: true, why: 'Full invoice (switch on): whole treatment plan.' };
  else if (r2.slipOk) invoice = { ok: true, why: `Slip ${rupiah(r2.S)} ≤ paid plan ${rupiah(r2.paid)}.` };
  else {
    invoice = {
      ok: false,
      why: !hasSlip
        ? (r2.done ? 'No treatment slip from the plan in this order. Turn on Full invoice.' : 'No treatment slip from the plan in this order.')
        : `Paid plan (COMPLETED) ${rupiah(r2.paid)} < slip ${rupiah(r2.S)}.`,
    };
  }

  const n = plan && plan.planOrders ? plan.planOrders.length : 0;
  const receipt: DocAvailability = n
    ? { ok: true, why: `${n} payment term(s) up to this order.` }
    : { ok: false, why: 'This order is not a payment term of the plan.' };
  return { loaded: true, invoice: hasAligner ? NO_ALIGNER_INVOICE : invoice, receipt };
}

export function firstAvailable(av: Availability): 'invoice' | 'receipt' {
  return av.invoice.ok ? 'invoice' : av.receipt.ok ? 'receipt' : 'invoice';
}

export const noDocumentWarning = (av: Availability): string | null =>
  !av.invoice.ok && !av.receipt.ok ? 'No document can be created for this order.' : null;
