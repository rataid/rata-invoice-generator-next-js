import type { BrandKey } from '@/lib/view/brands';
import type { DocumentKind } from '@/lib/view/view';
import type { OrderData, ViewOptions } from '@/lib/view/view-input';
import { orderFacts } from '@/lib/order/order-facts';
import type { LoadedOrder } from '@/lib/metabase/client';

export type MobilePane = 'form' | 'preview';

export interface GeneratorState {
  ref: string;
  invoiceNumber: string;
  data: OrderData | null;
  loadWarnings: string[];
  document: DocumentKind;
  brand: BrandKey;
  aliasOn: boolean;
  fullInvoiceOn: boolean;
  hideDentistFeeItems: boolean;
  clinicId: string | null;
  notes: string;
  diagnosis: string;
  documentNumber: string | null;
  documentId: string | null;
  pane: MobilePane;
}

export type Action =
  | { type: 'refChanged'; ref: string }
  | { type: 'invoiceNumberChanged'; invoiceNumber: string }
  | { type: 'orderLoaded'; loaded: LoadedOrder }
  | { type: 'documentChosen'; document: DocumentKind }
  | { type: 'brandChosen'; brand: BrandKey }
  | { type: 'aliasSet'; on: boolean }
  | { type: 'fullInvoiceSet'; on: boolean }
  | { type: 'hideDentistFeeItemsSet'; on: boolean }
  | { type: 'clinicChosen'; clinicId: string | null }
  | { type: 'notesChanged'; notes: string }
  | { type: 'diagnosisChanged'; diagnosis: string }
  | { type: 'numberIssued'; orderId: string; document: DocumentKind; documentNumber: string; documentId: string; notes: string | null; diagnosis: string | null }
  | { type: 'paneChosen'; pane: MobilePane };

const noDocument = { documentNumber: null, documentId: null };

export const initialState: GeneratorState = {
  ref: '',
  invoiceNumber: '',
  data: null,
  loadWarnings: [],
  document: 'invoice',
  brand: 'tanam',
  aliasOn: true,
  fullInvoiceOn: false,
  hideDentistFeeItems: true,
  clinicId: null,
  notes: '',
  diagnosis: '',
  ...noDocument,
  pane: 'form',
};

export function reducer(state: GeneratorState, action: Action): GeneratorState {
  switch (action.type) {
    case 'refChanged': return { ...state, ref: action.ref };
    case 'invoiceNumberChanged': return { ...state, invoiceNumber: action.invoiceNumber };
    case 'orderLoaded':
      return {
        ...state,
        data: action.loaded.data,
        loadWarnings: action.loaded.warnings,
        document: action.loaded.firstDocument,
        brand: orderFacts(action.loaded.data).defaultBrand,
        aliasOn: true,
        fullInvoiceOn: false,
        hideDentistFeeItems: true,
        clinicId: null,
        notes: action.loaded.data.order.order.notes ?? '',
        diagnosis: '',
        ...noDocument,
        pane: 'preview',
      };
    case 'documentChosen':
      return action.document === state.document ? state : { ...state, document: action.document, ...noDocument };
    case 'numberIssued':
      return state.data && state.data.order.order.id === action.orderId && state.document === action.document
        ? {
          ...state,
          documentNumber: action.documentNumber,
          documentId: action.documentId,
          notes: action.notes ?? state.notes,
          diagnosis: action.diagnosis ?? state.diagnosis,
        }
        : state;
    case 'brandChosen': return { ...state, brand: action.brand };
    case 'aliasSet': return { ...state, aliasOn: action.on };
    case 'fullInvoiceSet': return { ...state, fullInvoiceOn: action.on };
    case 'hideDentistFeeItemsSet': return { ...state, hideDentistFeeItems: action.on };
    case 'clinicChosen': return { ...state, clinicId: action.clinicId };
    case 'notesChanged': return { ...state, notes: action.notes };
    case 'diagnosisChanged': return { ...state, diagnosis: action.diagnosis };
    case 'paneChosen': return { ...state, pane: action.pane };
  }
}

export const isSummaryDocument = (s: GeneratorState) => s.fullInvoiceOn;

export const viewOptions = (s: GeneratorState): ViewOptions => ({
  document: s.document,
  brand: s.brand,
  aliasOn: s.aliasOn,
  fullInvoiceOn: s.fullInvoiceOn,
  hideDentistFeeItems: s.hideDentistFeeItems,
  clinicId: s.clinicId,
  notes: s.notes,
  diagnosis: s.diagnosis,
  documentNumber: s.documentNumber ?? '—',
  today: new Date().toISOString().slice(0, 10),
});
