import { toInt } from './money';

export type VoucherType = 'AMOUNT' | 'MULTIPLE_AMOUNT' | 'PERCENTAGE';

export interface Voucher {
  code?: string;
  type?: VoucherType;
  amount?: number;
  percentage?: number;
  // 0 or missing means uncapped
  max?: number;
}

export interface ProratedVoucher extends Voucher {
  itemIds?: Array<string | number>;
}

export interface OrderItemInput {
  id?: string | number | null;
  title?: string;
  quantity?: number;
  price?: number;
  cost?: number;
  discount?: number;
  vouchers?: Voucher[];
}

export interface PaymentInput {
  balanceType?: 'DEBIT' | 'CREDIT';
  amount?: number;
  status?: string;
}

export interface OrderInput {
  items?: OrderItemInput[];
  adminFee?: number;
  discount?: number;
  // Percentage basis is the order subtotal
  orderVouchers?: Voucher[];
  proratedVouchers?: ProratedVoucher[];
  payments?: PaymentInput[];
  isForMigration?: boolean;
}

export interface CalcItem {
  id: string | number;
  title: string;
  quantity: number;
  price: number;
  cost: number;
  discount: number;
  subtotalCost: number;
  subtotalPrice: number;
  subtotalDiscount: number;
  itemVoucher: number;
  proratedVoucher: number;
  voucherDiscount: number;
  subtotal: number;
}

export interface CalcResult {
  items: CalcItem[];
  itemCount: number;
  itemQuantity: number;
  subtotalCost: number;
  subtotalPrice: number;
  subtotalDiscount: number;
  subtotalVoucherDiscount: number;
  subtotal: number;
  adminFee: number;
  discount: number;
  safeTotal: number;
  voucherDiscount: number;
  total: number;
  totalPayment: number;
  outstanding: number;
  isPaid: boolean;
}

export function voucherValue(v: Voucher | null | undefined, basis: number): number {
  if (!v) return 0;
  const type = v.type || 'AMOUNT';
  if (type === 'AMOUNT' || type === 'MULTIPLE_AMOUNT') return Math.max(0, toInt(v.amount));
  if (type === 'PERCENTAGE') {
    let val = Math.round((basis * (Number(v.percentage) || 0)) / 100 / 100) * 100;
    const max = toInt(v.max);
    if (max > 0) val = Math.min(val, max);
    return Math.max(0, val);
  }
  return 0;
}

const sumVouchers = (list: Voucher[] | undefined, basis: number): number =>
  (list || []).reduce((s, v) => s + voucherValue(v, basis), 0);

type NumericItemKey = {
  [K in keyof CalcItem]: CalcItem[K] extends number ? K : never;
}[keyof CalcItem];

export function calculate(order?: OrderInput | null): CalcResult {
  const o: OrderInput = order || {};

  const items: CalcItem[] = (o.items || []).map((it, idx) => {
    const quantity = Math.max(0, toInt(it.quantity));
    const price = Math.max(0, toInt(it.price));
    const cost = Math.max(0, toInt(it.cost));
    const discount = Math.min(Math.max(0, toInt(it.discount)), price);
    const subtotalCost = cost * quantity;
    const subtotalPrice = price * quantity;
    const subtotalDiscount = discount * quantity;
    // Basis is subtotalPrice, before the item discount.
    const itemVoucher = sumVouchers(it.vouchers, subtotalPrice);
    return {
      id: it.id != null ? it.id : idx,
      title: it.title || '',
      quantity, price, cost, discount,
      subtotalCost, subtotalPrice, subtotalDiscount,
      itemVoucher, proratedVoucher: 0,
      voucherDiscount: 0, subtotal: 0,
    };
  });

  const recalcItem = (r: CalcItem): void => {
    const room = Math.max(0, r.subtotalPrice - r.subtotalDiscount);
    r.voucherDiscount = Math.min(r.itemVoucher + r.proratedVoucher, room);
    r.subtotal = Math.max(0, r.subtotalPrice - r.subtotalDiscount - r.voucherDiscount);
    if (o.isForMigration) r.subtotal = Math.round(r.subtotal / 1000) * 1000;
  };
  items.forEach(recalcItem);

  // AMOUNT only, split by item subtotal, remainder to the last eligible item
  for (const pv of o.proratedVouchers || []) {
    if ((pv.type || 'AMOUNT') !== 'AMOUNT') continue;
    const amount = Math.max(0, toInt(pv.amount));
    const ids = (pv.itemIds || []).map(String);
    const eligible = items.filter((r) => ids.includes(String(r.id)));
    if (!eligible.length || amount === 0) continue;
    const base = eligible.reduce((s, r) => s + r.subtotal, 0);
    let given = 0;
    eligible.forEach((r, i) => {
      let share: number;
      if (i < eligible.length - 1) {
        share = base > 0 ? Math.round((r.subtotal / base) * amount) : 0;
        given += share;
      } else {
        share = amount - given;
      }
      r.proratedVoucher += share;
    });
    eligible.forEach(recalcItem);
  }

  const sum = (k: NumericItemKey): number => items.reduce((s, r) => s + r[k], 0);
  const subtotal = sum('subtotal');
  const adminFee = Math.max(0, toInt(o.adminFee));
  const discount = Math.max(0, toInt(o.discount));
  const safeTotal = Math.max(0, subtotal + adminFee - discount);
  const orderVoucher = sumVouchers(o.orderVouchers, subtotal);
  const voucherDiscount = safeTotal > 0 ? Math.min(orderVoucher, safeTotal) : 0;
  const total = safeTotal - voucherDiscount;

  // UNVALIDATED payments are ignored, CREDIT reduces what was paid
  const valid = (o.payments || []).filter((p) => p.status !== 'UNVALIDATED');
  const paid = (p: PaymentInput) => Math.max(0, toInt(p.amount));
  const debit = valid.filter((p) => p.balanceType !== 'CREDIT').reduce((s, p) => s + paid(p), 0);
  const credit = valid.filter((p) => p.balanceType === 'CREDIT').reduce((s, p) => s + paid(p), 0);
  const totalPayment = debit - credit;
  const outstanding = total - totalPayment;

  return {
    items,
    itemCount: items.length,
    itemQuantity: sum('quantity'),
    subtotalCost: sum('subtotalCost'),
    subtotalPrice: sum('subtotalPrice'),
    subtotalDiscount: sum('subtotalDiscount'),
    subtotalVoucherDiscount: sum('voucherDiscount'),
    subtotal,
    adminFee,
    discount,
    safeTotal,
    voucherDiscount,
    total,
    totalPayment,
    outstanding,
    isPaid: total > 0 ? totalPayment >= total : true,
  };
}
