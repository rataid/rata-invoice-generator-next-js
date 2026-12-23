import { availability, firstAvailable, hasAlignerItem, noDocumentWarning } from '@/lib/order/availability';
import { brandKeyFor, isTanamVinir, readClassification } from '@/lib/order/classify';
import { orderFacts } from '@/lib/order/order-facts';
import { parseOrder } from '@/lib/order/order-lines';
import { buildPlanData } from '@/lib/order/plan-docs';
import { chainWarnings } from '@/lib/order/rata-chain';
import type {
  RawAddress, RawChain, RawClassify, RawOrderAnswer, RawPlanOrders, RawPlanProducts, RawRegion, RawSignature, RawSlip,
  RawVisitAndUnit,
} from '@/lib/order/types';
import type { DocumentKind } from '@/lib/view/view';
import type { OrderData } from '@/lib/view/view-input';
import { addressText } from '@/lib/view/view-parties';
import {
  Q_CHAIN, Q_CLASSIFY, Q_CUSTOMER_ADDRESS, Q_ORDER, Q_PLAN_PRODUCTS, Q_PLAN_TERMIN_ORDERS, Q_REGION, Q_SIGNATURE, Q_SLIP_LINES,
  Q_VISIT_AND_UNIT,
} from './questions';
import { MetabaseError, NOT_FOUND, errorText, runQuestion } from './transport';

export { orderErrorMessage } from './transport';

export const REF_PATTERN = /^[A-Za-z0-9]{4,20}$/;

export interface LoadedOrder {
  data: OrderData;
  warnings: string[];
  firstDocument: DocumentKind;
}

// The promise is awaited later; this only stops an early rejection from being reported as unhandled
const started = <T>(p: Promise<T>): Promise<T> => {
  p.catch(() => {});
  return p;
};

async function attempt<T>(call: Promise<T>, warnings: string[], message: (why: string) => string): Promise<T | null> {
  try {
    return await call;
  } catch (err) {
    warnings.push(message(errorText(err)));
    return null;
  }
}

export async function loadOrder(ref: string, preferred?: DocumentKind): Promise<LoadedOrder> {
  const order = await runQuestion<RawOrderAnswer>(Q_ORDER, { ref });
  if (!order) throw new MetabaseError(`Order "${ref}" not found.`, NOT_FOUND);
  const o = order.order;
  const warnings = [...parseOrder(order).warnings];

  const pClassify = started(runQuestion<RawClassify>(Q_CLASSIFY, { ref: o.ref }));
  const pChain = started(runQuestion<RawChain>(Q_CHAIN, { ref: o.ref }));
  const pVisit = started(runQuestion<RawVisitAndUnit>(Q_VISIT_AND_UNIT, { iid: o.interaction_id || '', uid: o.unit_id || '' }));
  const pAddress = started(o.customer_address_id
    ? runQuestion<RawAddress>(Q_CUSTOMER_ADDRESS, { id: o.customer_address_id })
    : Promise.resolve(null));

  const classify = await attempt(pClassify, warnings, (why) => `Order classification failed (${why}). Brand not changed.`);
  const cls = readClassification(classify);
  warnings.push(...cls.warnings);
  const type = cls.type;

  let planOrders: RawPlanOrders | null = null;
  let planProducts: RawPlanProducts | null = null;
  let slip: RawSlip | null = null;
  if (isTanamVinir(type) && cls.plannedOrderId) {
    const pProducts = started(runQuestion<RawPlanProducts>(Q_PLAN_PRODUCTS, { pid: cls.plannedOrderId }));
    const pSlip = started(o.slip_id ? runQuestion<RawSlip>(Q_SLIP_LINES, { id: o.slip_id }) : Promise.resolve(null));
    const plan = await attempt(
      runQuestion<RawPlanOrders>(Q_PLAN_TERMIN_ORDERS, { pid: cls.plannedOrderId, ref: o.ref }),
      warnings, (why) => `Could not get plan payment terms (${why}).`,
    );
    if (plan) {
      planOrders = plan;
      planProducts = await attempt(pProducts, warnings, (why) => `Could not get plan products (${why}).`);
      if (o.slip_id) slip = await attempt(pSlip, warnings, (why) => `Could not get the slip from DB Medical (${why}).`);
      warnings.push(...buildPlanData(cls.plannedOrderId, o.ref, planOrders, planProducts, slip).warnings);
    }
  }

  let chain: RawChain | null = null;
  if (type === 'RATA') {
    chain = await attempt(pChain, warnings, (why) => `Could not get the Rata chain (${why}). Receipt uses this order only.`);
    if (chain) {
      if (!Array.isArray(chain)) chain = [];
      warnings.push(...chainWarnings(chain));
    }
  }

  const [visitResult, addressResult] = await Promise.allSettled([pVisit, pAddress]);
  let visit: RawVisitAndUnit | null = null;
  if (visitResult.status === 'rejected') warnings.push(`Could not get DB Medical data (${errorText(visitResult.reason)}).`);
  else {
    visit = visitResult.value;
    if (!(visit && visit.visit) && !o.interaction_id) warnings.push('Order has no interaction: Visit Date is empty.');
  }

  const headers = order.headers || [];
  const headerSet = (id: string | null | undefined) => (id && headers.find((x) => x.id === id)) || null;
  const setHeader = headerSet(o.invoice_header_id) || headerSet(visit && visit.unit && visit.unit.h);
  const brand = brandKeyFor(type) || 'tanam';
  if (setHeader && setHeader.label && setHeader.label.toUpperCase() !== brand.toUpperCase()) {
    warnings.push(`The invoice header set on the order/unit is ${setHeader.label}, not ${brand.toUpperCase()}. Check the brand.`);
  }

  let signature: RawSignature = null;
  const unitSignatureId = visit && visit.unit && visit.unit.s;
  if (!o.invoice_signature_id && unitSignatureId) {
    signature = await attempt(runQuestion<RawSignature>(Q_SIGNATURE, { id: unitSignatureId }), warnings, (why) => `Could not get the unit signature (${why}).`);
  }

  let address: RawAddress | null = null;
  let region: RawRegion | null = null;
  if (addressResult.status === 'rejected') warnings.push(`Could not get the address from DB Customer (${errorText(addressResult.reason)}).`);
  else if (addressResult.value) {
    address = addressResult.value;
    if (address.r) region = await attempt(runQuestion<RawRegion>(Q_REGION, { id: address.r }), warnings, (why) => `Could not get the region from DB Base (${why}).`);
  }
  if (!addressText(address, region)) warnings.push('Customer address is empty.');

  const data: OrderData = { order, classify, chain, planOrders, planProducts, signature, visit, slip, address, region };
  const facts = orderFacts(data);
  const available = availability(true, facts.type, facts.plan, false, hasAlignerItem(order), order.order.status);
  const noDocument = noDocumentWarning(available);
  if (noDocument) warnings.push(noDocument);
  return { data, warnings, firstDocument: preferred && available[preferred].ok ? preferred : firstAvailable(available) };
}
