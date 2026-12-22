import type { BrandKey, Clinic, Signer } from './brands';
import type { PayLine } from '@/lib/order/rata-chain';
import type { HiddenInfo } from '@/lib/order/hidden-items';

export type DocumentKind = 'invoice' | 'receipt';

export interface ViewBrand {
  key: BrandKey;
  name: string;
  color: string;
  logoSrc: string;
  watermark: boolean;
}

export interface InfoRow {
  label: string;
  value: string;
}

export interface ViewCustomer {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface ViewRow {
  title: string;
  /** Second line under the title (receipt: termin order and date). */
  sub: string;
  quantity: number;
  price: number;
  /** Discount per unit. */
  discount: number;
  /** Line discount shown in the Discount column. */
  disc: number;
  amount: number;
}

export interface SummaryRow {
  label: string;
  amount: number;
  grand?: boolean;
}

export interface ViewNotes {
  notes: string;
  diagnosis: string;
}

export interface DocumentView {
  kind: DocumentKind;
  /** INVOICE or RECEIPT. */
  title: string;
  brand: ViewBrand;
  clinic: Clinic;
  /** Shown as the first info row ("Invoice No." / "Receipt No.") only when not null. */
  documentNumber: string | null;
  /** True on a reprinted copy. */
  copyMark: boolean;
  infoRows: InfoRow[];
  customer: ViewCustomer;
  /** Heading of the first items column. */
  nameHeading: string;
  rows: ViewRow[];
  /** Disclaimer under the items table of a full invoice or full receipt. */
  fullNote: string | null;
  appliedVouchers: string[];
  summary: SummaryRow[];
  statedAmount: number;
  statedWords: string;
  payment: PayLine[];
  /** Null on a receipt and on the full Tanam/Vinir invoice. */
  notes: ViewNotes | null;
  signature: Signer & { label: string };
  footer: string[];
  /** Why this document cannot be created; empty when it can. */
  blockedWhy: string;
  /** What the dentist fee switch hides; null on a receipt. */
  hiddenItems: (HiddenInfo & { hint: string }) | null;
  fileBase: string;
  pageTitle: string;
}
