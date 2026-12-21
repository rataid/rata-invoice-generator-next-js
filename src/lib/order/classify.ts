import type { InvoiceType, RawClassify } from './types';

export const NO_KEYWORD_WARNING =
  'Order has a treatment plan, but its titles have no Tanam/Vinir keyword. Treated as RATA. Check the brand.';

export const isTanamVinir = (type: InvoiceType | null | undefined): boolean => type === 'TANAM' || type === 'VINIR';

export interface Classification {
  type: InvoiceType;
  hasPlan: boolean;
  noKeyword: boolean;
}

// Tanam wins over Vinir/Veneer
export function classifyByTitles(hasPlan: boolean, planTitles: readonly string[]): Classification {
  if (!hasPlan) return { type: 'RATA', hasPlan, noKeyword: false };
  const t = planTitles.join(' | ').toLowerCase();
  if (t.includes('tanam')) return { type: 'TANAM', hasPlan, noKeyword: false };
  if (t.includes('vinir') || t.includes('veneer')) return { type: 'VINIR', hasPlan, noKeyword: false };
  return { type: 'RATA', hasPlan, noKeyword: true };
}

export interface ClassifyResult {
  // Null: type and brand stay unchanged
  type: InvoiceType | null;
  plannedOrderId: string;
  planPrice: number;
  warnings: string[];
}

export function readClassification(raw: RawClassify | null | undefined): ClassifyResult {
  if (!raw || !raw.invoice_type) return { type: null, plannedOrderId: '', planPrice: 0, warnings: [] };
  return {
    type: raw.invoice_type,
    plannedOrderId: raw.planned_order_id || '',
    planPrice: Number(raw.plan_price) || 0,
    warnings: raw.no_keyword ? [NO_KEYWORD_WARNING] : [],
  };
}

export const brandKeyFor = (type: InvoiceType | null): 'rata' | 'tanam' | 'vinir' | null =>
  type ? (type.toLowerCase() as 'rata' | 'tanam' | 'vinir') : null;
