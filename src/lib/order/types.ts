export type InvoiceType = 'TANAM' | 'VINIR' | 'RATA';

export interface DocLine {
  title: string;
  quantity: number;
  price: number;
  discount: number;
  // Item discount plus voucher share
  disc: number;
  amount: number;
  sub: string;
  pid: string;
  // Set only on Rata aligner items
  stage: string;
  exj: boolean;
}

export interface PlanProduct {
  product_id: string;
  quantity: number;
  price: number;
  discount: number;
  subtotal: number;
}


export type OrderStatus = string; // DRAFT, WF_PAYMENT, NEW, COMPLETED, PAYMENT_TROUBLED, CANCELED

export interface RawOrder {
  id: string;
  ref: string;
  order_date: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  notes: string | null;
  status: OrderStatus;
  interaction_id: string | null;
  unit_id: string | null;
  customer_address_id: string | null;
  invoice_header_id: string | null;
  invoice_signature_id: string | null;
  slip_id: string | null;
  subtotal_price: number;
  subtotal_discount: number;
  subtotal_voucher_discount: number;
  subtotal: number;
  admin_fee: number;
  discount: number;
  voucher_discount: number;
  total: number;
  total_payment: number;
}

export interface RawOrderItem {
  id: string;
  product_id: string | null;
  // Only when the item has an aligner_order_id
  stage_id: string | null;
  exj: boolean | null;
  title: string;
  quantity: number;
  price: number;
  discount: number;
  voucher_discount: number | null;
  subtotal: number;
}

export interface RawOrderPayment {
  date: string | null;
  type: 'DEBIT' | 'CREDIT' | string;
  debit: number | null;
  credit: number | null;
  status: string | null;
  is_canceled: boolean | null;
}

export interface RawHeader {
  id: string;
  label: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean | null;
}

export interface RawSignatureRow {
  id: string;
  label: string | null;
  name: string | null;
  sip: string | null;
  is_primary?: boolean | null;
}

export interface RawOrderAnswer {
  order: RawOrder;
  items: RawOrderItem[] | null;
  vouchers: string[] | null;
  payments: RawOrderPayment[] | null;
  headers: RawHeader[] | null;
  signatures: RawSignatureRow[] | null;
}

export interface RawClassify {
  invoice_type: InvoiceType;
  planned_order_id: string | null;
  no_keyword: boolean;
  plan_price: number | null;
}

export interface RawChainOrder {
  ref: string;
  created_at: string;
  status: OrderStatus;
  total: number;
  total_payment: number;
  title: string | null;
  stage_id: string | null;
}
export type RawChain = RawChainOrder[];

// sd is the scheduled date (yyyy-mm-dd)
export interface RawPlanOrderItem {
  poi: string | null;
  title: string;
  quantity: number;
  price: number;
  discount: number;
  voucher_discount: number | null;
  subtotal: number;
}
export interface RawPlanOrder {
  ref: string;
  status: OrderStatus;
  total: number;
  total_payment: number;
  admin_fee: number;
  discount: number;
  voucher_discount: number;
  sd: string | null;
  created_at: string;
  items: RawPlanOrderItem[] | null;
}
export type RawPlanOrders = RawPlanOrder[];

export interface RawPlanProduct extends PlanProduct {
  id: string;
  title: string;
  status: string;
  exj: boolean | null;
}
export interface RawPlanTotals {
  ref: string;
  subtotal_price: number;
  subtotal_discount: number;
  subtotal: number;
  discount: number;
  dp_deduction: number;
  total: number;
  termins: number;
  termins_paid: number;
}
export interface RawPlanProducts {
  plan: RawPlanTotals | null;
  products: RawPlanProduct[] | null;
}

export type RawSignature = RawSignatureRow | null;

export interface RawVisitAndUnit {
  visit: string | null;
  unit: { h: string | null; s: string | null; n: string | null; a: string | null; pc: string | null } | null;
}

// pop is the planned_order_product id (null = not linked to the plan)
export interface RawSlipLine {
  pop: string | null;
  title: string;
  quantity: number;
  price: number;
  discount: number;
  subtotal: number;
}
export interface RawSlip {
  ref: string | null;
  lines: RawSlipLine[] | null;
}

export interface RawAddress { a: string | null; r: string | null }

export interface RawRegion { s: string | null; ct: string | null; c: string | null; p: string | null; pc: string | null }


export interface OrderLineInfo {
  id: string;
  product_id: string;
  stage: string;
  exj: boolean;
  title: string;
  quantity: number;
  price: number;
  discount: number;
}

export interface DocTotals {
  subtotalPrice: number;
  itemDisc: number;
  subtotal: number;
  // Transaction discount
  trans: number;
  admin: number;
  // Only the full invoice has one
  dp: number;
  total: number;
}

export interface DocBody extends DocTotals {
  rows: DocLine[];
  paid: number;
}

export interface SlipInvoice {
  ref: string;
  lines: DocLine[];
  total: number;
}

// S is the slip total, null without a slip
export interface PlanRule {
  S: number | null;
  paid: number;
  done: boolean;
  slipOk: boolean;
}

export interface PlanData {
  plannedOrderId: string;
  planInvoice: RawPlanProducts | null;
  // Null when this order is not in the plan
  planOrders: RawPlanOrder[] | null;
  planPaidOrders: RawPlanOrder[];
  planPaid: number;
  slipInvoice: SlipInvoice | null;
  rule2: PlanRule | null;
}
