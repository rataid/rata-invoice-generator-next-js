import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { CLINICS, clinicForUnit } from '@/lib/view/clinics';
import { Tabs } from '@/components/ui/Tabs';
import { isTanamVinir } from '@/lib/order/classify';
import type { Availability } from '@/lib/order/availability';
import { DEFAULT_BRANDS, type BrandKey } from '@/lib/view/brands';
import type { OrderFacts } from '@/lib/order/order-facts';
import type { DocumentKind, DocumentView } from '@/lib/view/view';
import { Section } from './Section';
import styles from './DocumentOptions.module.css';
import type { GeneratorState } from './state';

interface Props {
  state: GeneratorState;
  facts: OrderFacts;
  available: Availability;
  view: DocumentView | null;
  onDocument: (document: DocumentKind) => void;
  onBrand: (brand: BrandKey) => void;
  onAlias: (on: boolean) => void;
  onFullInvoice: (on: boolean) => void;
  onHideDentistFeeItems: (on: boolean) => void;
  onClinic: (clinicId: string | null) => void;
}

const CLINIC_OPTIONS = [
  { value: '', label: 'Empty' },
  ...CLINICS.map((c) => ({ value: c.unitId, label: c.location })),
];

const BRAND_TABS =(Object.keys(DEFAULT_BRANDS) as BrandKey[]).map((key) => ({ id: key, label: DEFAULT_BRANDS[key].name }));

export function DocumentOptions(p: Props) {
  const { state, facts, available } = p;
  const invoice = state.document !== 'receipt';
  const documentTabs = [
    { id: 'invoice', label: available.invoice.ok ? 'Invoice' : 'Invoice (not available)', disabled: !available.invoice.ok },
    { id: 'receipt', label: available.receipt.ok ? 'Receipt' : 'Receipt (not available)', disabled: !available.receipt.ok },
  ];
  const ref = state.data ? String(state.data.order.order.ref).toUpperCase() : '';

  return (
    <Section title="2. Choose document">
      <div className={styles.summary}>
        Order <b>{ref}</b> · type <b>{facts.type || '-'}</b>
        {facts.chainCount > 0 && ` · Rata chain: ${facts.chainCount} earlier order(s)`}
      </div>
      <div className={styles.group}>
        <div className={styles.optionLabel}>Document</div>
        <Tabs label="Document" items={documentTabs} value={state.document} onChange={(id) => p.onDocument(id as DocumentKind)} />
        {!available.invoice.ok && available.invoice.why && <div className={styles.hint}>Invoice: {available.invoice.why}</div>}
        {!available.receipt.ok && available.receipt.why && <div className={styles.hint}>Receipt: {available.receipt.why}</div>}
      </div>

      <div className={styles.option}>
        <div className={styles.optionText}>
          <div className={styles.optionLabel}>Alias</div>
          <div className={styles.hint}>On: alias. Off: real product name.</div>
        </div>
        <Switch label="Alias" checked={state.aliasOn} onChange={(e) => p.onAlias(e.target.checked)} />
      </div>

      {!invoice && isTanamVinir(facts.type) && (
        <div className={styles.option}>
          <div className={styles.optionText}>
            <div className={styles.optionLabel}>Full receipt</div>
            <div className={styles.hint}>On: every payment up to this order. Off: only this order&apos;s last payment.</div>
          </div>
          <Switch label="Full receipt"checked={state.fullInvoiceOn} onChange={(e) => p.onFullInvoice(e.target.checked)} />
        </div>
      )}

      {invoice && isTanamVinir(facts.type) && (
        <div className={styles.option}>
          <div className={styles.optionText}>
            <div className={styles.optionLabel}>Full invoice</div>
            <div className={styles.hint}>
              {facts.fullInvoiceReady
                ? "On: all plan products and plan totals. Off: this order's slip treatment."
                : 'Available when every plan product is done.'}
            </div>
          </div>
          <Switch
            label="Full invoice"
            checked={facts.fullInvoiceReady && state.fullInvoiceOn}
            disabled={!facts.fullInvoiceReady}
            onChange={(e) => p.onFullInvoice(e.target.checked)}
          />
        </div>
      )}

      {(invoice || facts.type === 'RATA') && (
        <div className={styles.option}>
          <div className={styles.optionText}>
            <div className={styles.optionLabel}>Hide dentist fee items</div>
            {p.view && p.view.hiddenItems && <div className={styles.hint}>{p.view.hiddenItems.hint}</div>}
          </div>
          <Switch label="Hide dentist fee items" checked={state.hideDentistFeeItems} onChange={(e) => p.onHideDentistFeeItems(e.target.checked)} />
        </div>
      )}

      <div className={styles.group}>
        <div className={styles.optionLabel}>Brand</div>
        <Tabs label="Brand" items={BRAND_TABS} value={state.brand} onChange={(id) => p.onBrand(id as BrandKey)} />
        <div className={styles.hint}>Automatic, can be changed.</div>
      </div>

      {state.data && !clinicForUnit(state.data.order.order.unit_id) && (
        <div className={styles.group}>
          <div className={styles.optionLabel}>Clinic</div>
          <Select
            label="Clinic"
            hideLabel
            value={state.clinicId ?? ''}
            options={CLINIC_OPTIONS}
            onChange={(e) => p.onClinic(e.target.value || null)}
          />
          <div className={styles.hint}>This order&apos;s unit is not in the clinic list.</div>
        </div>
      )}
    </Section>
  );
}
