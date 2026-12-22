import type { BrandKey, BrandTable, Signer } from './brands';
import type { DocumentKind } from './view';
import type {
  RawAddress, RawChain, RawClassify, RawOrderAnswer, RawPlanOrders, RawPlanProducts, RawRegion, RawSignature, RawSlip,
  RawVisitAndUnit,
} from '@/lib/order/types';

/** Raw answers of the saved questions for one order; null where a call was not made or failed. */
export interface OrderData {
  order: RawOrderAnswer;
  classify: RawClassify | null;
  chain: RawChain | null;
  planOrders: RawPlanOrders | null;
  planProducts: RawPlanProducts | null;
  signature: RawSignature;
  visit: RawVisitAndUnit | null;
  slip: RawSlip | null;
  address: RawAddress | null;
  region: RawRegion | null;
}

export interface ViewOptions {
  document: DocumentKind;
  /** Defaults to the brand of the order type, else Tanam. */
  brand?: BrandKey;
  brands?: BrandTable;
  aliasOn: boolean;
  fullInvoiceOn: boolean;
  hideDentistFeeItems: boolean;
  /** unitId of the clinic picked when the order's own unit is not in the clinic list. */
  clinicId?: string | null;
  /** Defaults to the order's own notes. */
  notes?: string;
  diagnosis?: string;
  footer?: readonly string[];
  signer?: Signer;
  documentNumber?: string | null;
  copyMark?: boolean;
  /** Fallback order date (yyyy-mm-dd) when the order has none. */
  today?: string;
}
