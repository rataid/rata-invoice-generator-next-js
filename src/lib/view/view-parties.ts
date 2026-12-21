import type { Clinic, Signer } from './brands';
import type {
  InvoiceType, RawAddress, RawHeader, RawOrder, RawRegion, RawSignature, RawSignatureRow, RawVisitAndUnit,
} from '@/lib/order/types';
import type { ViewCustomer } from './view';

const clean = (v: unknown): string => String(v == null ? '' : v).trim();
const phoneFmt = (p: unknown): string => (p ? (String(p).startsWith('62') ? '+' + p : String(p)) : '');

export function addDays(iso: string, days: number): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Order, then unit, then the header whose label is the order type, then the primary one. */
export function pickHeader(headers: readonly RawHeader[] | null, o: RawOrder, visit: RawVisitAndUnit | null, type: InvoiceType | null): RawHeader | null {
  const list = headers || [];
  const byId = (id: string | null | undefined) => (id && list.find((x) => x.id === id)) || null;
  const unit = visit && visit.unit;
  return byId(o.invoice_header_id) || byId(unit && unit.h)
    || (type ? list.find((x) => String(x.label || '').toUpperCase() === type) : null) || list.find((x) => x.is_primary) || null;
}

const FIVE_DIGIT_POSTCODE_AT_END = /\b\d{5}\.?$/;

function unitAddress(unit: NonNullable<RawVisitAndUnit['unit']>): string {
  const address = clean(unit.a).replace(/\*[^*]*\*/g, '').replace(/\s{2,}/g, ' ').trim();
  const postcode = clean(unit.pc);
  return address && postcode && !FIVE_DIGIT_POSTCODE_AT_END.test(address) ? `${address} ${postcode}` : address;
}

export function clinicContact(clinic: Clinic, header: RawHeader | null, visit: RawVisitAndUnit | null): Clinic {
  const unit = visit && visit.unit;
  return {
    ...clinic,
    name: (unit && clean(unit.n)) || clinic.name,
    address: (unit && unitAddress(unit)) || clinic.address,
    email: (header && clean(header.email)) || clinic.email,
    phone: (header && phoneFmt(clean(header.phone))) || clinic.phone,
  };
}

/** Order signature, else the unit signature (question 1967, only asked when the order has none), else the primary one. */
export function pickSigner(
  signatures: readonly RawSignatureRow[] | null, o: RawOrder, unitSignature: RawSignature, fallback: Signer,
): Signer {
  const list = signatures || [];
  const own = o.invoice_signature_id ? list.find((x) => x.id === o.invoice_signature_id) : null;
  let sig = own || list.find((x) => x.is_primary) || null;
  if (!o.invoice_signature_id && unitSignature) sig = unitSignature;
  return sig ? { name: clean(sig.name) || clean(sig.label), sip: clean(sig.sip) } : fallback;
}

export function addressText(address: RawAddress | null, region: RawRegion | null): string {
  if (!address) return '';
  let regionText = '';
  if (address.r && region) {
    const city = [clean(region.ct), clean(region.c)].filter(Boolean).join(' ');
    regionText = [clean(region.s), city, clean(region.p)].filter(Boolean).join(', ') + (region.pc ? ' ' + clean(region.pc) : '');
  }
  return [clean(address.a), regionText].filter(Boolean).join('\n');
}

export function customerOf(o: RawOrder, address: string): ViewCustomer {
  return { name: o.customer_name || '', address, phone: phoneFmt(o.customer_phone), email: o.customer_email || '' };
}
