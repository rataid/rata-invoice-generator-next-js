import { availability, hasAlignerItem, type Availability } from '@/lib/order/availability';
import { DEFAULT_BRANDS, DEFAULT_FOOTER, DEFAULT_SIGNER } from './brands';
import { clinicByUnitId, clinicForUnit } from './clinics';
import { brandKeyFor, isTanamVinir, readClassification } from '@/lib/order/classify';
import { hiddenItems } from '@/lib/order/hidden-items';
import { DEFAULT_RULES } from '@/lib/order/map-lines';
import { parseOrder } from '@/lib/order/order-lines';
import { buildPlanData, outstandingOf } from '@/lib/order/plan-docs';
import { paymentLines } from '@/lib/order/rata-chain';
import type { PlanData } from '@/lib/order/types';
import { chooseBody } from './view-body';
import type { OrderData, ViewOptions } from './view-input';
import {
  addressText, clinicContact, customerOf, pickHeader, pickSigner,
} from './view-parties';
import { hiddenHint, infoRows, statedWords, summaryRows, viewRows } from './view-sections';
import type { DocumentView } from './view';

const planFor = (data: OrderData, tv: boolean, plannedOrderId: string): PlanData | null =>
  tv && plannedOrderId && data.planOrders
    ? buildPlanData(plannedOrderId, data.order.order.ref, data.planOrders, data.planProducts, data.slip).data
    : null;

export function buildView(data: OrderData, options: ViewOptions): DocumentView {
  const o = data.order.order;
  const kind = options.document;
  const receipt = kind === 'receipt';
  const cls = readClassification(data.classify);
  const type = cls.type;
  const tv = isTanamVinir(type);
  const parsed = parseOrder(data.order);
  const plan = planFor(data, tv, cls.plannedOrderId);
  const av: Availability = availability(true, type, plan, options.fullInvoiceOn, hasAlignerItem(data.order), o.status);

  const chosen = chooseBody({
    kind, type, ref: String(o.ref), parsed, storedTotalPayment: o.total_payment, plan,
    aliasOn: options.aliasOn, fullInvoiceOn: options.fullInvoiceOn, hideDentistFeeItems: options.hideDentistFeeItems,
  });
  const { body } = chosen;
  const paid = body.paid;
  const outstanding = outstandingOf(body.total, paid, chosen.isSlip);

  const brandKey = options.brand || brandKeyFor(type) || 'tanam';
  const brand = (options.brands || DEFAULT_BRANDS)[brandKey];
  const header = pickHeader(data.order.headers, o, data.visit, type);
  const orderDate = String(o.order_date || options.today || '').slice(0, 10);
  const ref = String(o.ref);
  const refUpper = ref.toUpperCase();
  const kindName = receipt ? 'Receipt' : 'Invoice';

  const blocked = av[kind];
  const hidden = receipt && type !== 'RATA' ? null : hiddenItems(type, plan, options.fullInvoiceOn, parsed.lines);
  const isFullDocument = receipt ? tv && options.fullInvoiceOn && !!plan?.planOrders?.length : chosen.isFull;
  const appliedVouchers =chosen.isSlip || chosen.isFull ? [] : (data.order.vouchers || []).filter(Boolean);

  return {
    kind,
    title: receipt ? 'RECEIPT' : 'INVOICE',
    brand: { key: brand.key, name: brand.name, color: brand.color, logoSrc: `/logos/${brand.key}.svg`, watermark: brand.watermark },
    clinic: clinicContact(clinicForUnit(o.unit_id) ?? clinicByUnitId(options.clinicId)),
    documentNumber: options.documentNumber ?? null,
    copyMark: options.copyMark ?? false,
    infoRows: infoRows(kind, {
      documentNumber: options.documentNumber ?? null,
      ref,
      orderDate,
      visitDate: data.visit && data.visit.visit ? String(data.visit.visit).slice(0, 10) : '',
    }),
    customer: customerOf(o, addressText(data.address, data.region)),
    nameHeading: receipt ? 'Product/Service Name' : 'Name',
    rows: viewRows(body.rows),
    fullNote: isFullDocument ? `* This is full ${kindName.toLowerCase()}` : null,
    appliedVouchers,
    summary: summaryRows(kind, body),
    statedAmount: body.total,
    statedWords: statedWords(kind, body.total),
    payment: paymentLines({
      receipt, chain: type === 'RATA' ? data.chain : null, ref, items: parsed.lines, aliasOn: options.aliasOn,
      paid, outstanding, rules: DEFAULT_RULES,
    }),
    notes: !receipt && !chosen.isFull ? { notes: options.notes ?? o.notes ?? '', diagnosis: options.diagnosis ?? '' } : null,
    signature: { label: 'Authorized Signature', ...pickSigner(data.order.signatures, o, data.signature, options.signer || DEFAULT_SIGNER) },
    footer: [...(options.footer || DEFAULT_FOOTER)].filter(Boolean),
    blockedWhy: blocked.ok ? '' : blocked.why,
    hiddenItems: hidden && { ...hidden, hint: hiddenHint(hidden) },
    fileBase: `${kindName}-${brand.name}-${refUpper}`,
    pageTitle: `${kindName} ${refUpper} - ${brand.name}`,
  };
}
