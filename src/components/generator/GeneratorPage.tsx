'use client';

import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { Button } from '@/components/ui/Button';
import { availability, hasAlignerItem } from '@/lib/order/availability';
import { buildView } from '@/lib/view/build-view';
import { DEFAULT_BRANDS } from '@/lib/view/brands';
import { orderFacts } from '@/lib/order/order-facts';
import type { LoadedOrder } from '@/lib/metabase/client';
import { DocumentOptions } from './DocumentOptions';
import { DownloadButton } from './DownloadButton';
import { LogoutButton } from './LogoutButton';
import { Messages } from './Messages';
import { NotesForm } from './NotesForm';
import { NumberForm } from './NumberForm';
import { OrderForm } from './OrderForm';
import { PreviewPane } from './PreviewPane';
import { initialState, isSummaryDocument, reducer, viewOptions, type MobilePane } from './state';
import { useGenerate, type Issued } from './useGenerate';
import { useDownload } from './useDownload';
import { useOrder } from './useOrder';
import styles from './GeneratorPage.module.css';

const PANES: { id: MobilePane; label: string }[] = [{ id: 'form', label: 'Form' }, { id: 'preview', label: 'Invoice' }];

export function GeneratorPage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const onLoaded = useCallback((loaded: LoadedOrder) => dispatch({ type: 'orderLoaded', loaded }), []);
  const onRefFound = useCallback((ref: string) => dispatch({ type: 'refChanged', ref }), []);
  const order = useOrder(onLoaded, onRefFound);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) dispatch({ type: 'refChanged', ref: ref.trim() });
  }, []);

  const view = useMemo(() => (state.data ? buildView(state.data, viewOptions(state)) : null), [state]);
  const facts = useMemo(() => (state.data ? orderFacts(state.data) : null), [state.data]);
  const available = facts ? availability(true, facts.type, facts.plan, state.fullInvoiceOn, !!state.data && hasAlignerItem(state.data.order), state.data?.order.order.status ?? null) : null;
  const onIssued = useCallback((issued: Issued) => dispatch({ type: 'numberIssued', ...issued }), []);
  const generate = useGenerate(state.data, state.document, state.notes, state.diagnosis, onIssued);
  const pdf = useDownload(view, state.documentId ? { documentId: state.documentId, isSummary: isSummaryDocument(state) } : null);

  const showNotes = !!view && view.notes !== null && !view.blockedWhy;
  const downloadButton = (className: string) => (
    <DownloadButton className={className} disabled={!view || !!view.blockedWhy || !state.documentNumber} busy={pdf.busy} reason={view ? view.blockedWhy || (state.documentNumber ? '' : 'Generate a number first.') : ''} onDownload={pdf.download} />
  );
  const loaded = state.data ? `Order ${state.data.order.order.ref} loaded (${state.data.order.order.status}).` : '';

  return (
    <div className={styles.root} data-pane={state.pane} style={{ ['--color-primary' as string]: DEFAULT_BRANDS[state.brand].color }}>
      <nav className={styles.panes} aria-label="View">
        {PANES.map((p) => (
          <Button key={p.id} className={state.pane === p.id ? styles.paneOn : undefined} aria-pressed={state.pane === p.id} onClick={() => dispatch({ type: 'paneChosen', pane: p.id })}>
            {p.label}
          </Button>
        ))}
        {downloadButton(styles.paneDownload)}
      </nav>
      <p className={styles.printNotice}>Use Download.</p>
      <div className={styles.app}>
        <aside className={styles.editor}>
          <div className={styles.toolbar}>{downloadButton(styles.toolbarDownload)}<LogoutButton /></div>
          <Messages error={order.error || generate.error || pdf.error} loaded={loaded} warnings={state.loadWarnings} />
          <OrderForm
            orderRef={state.ref}
            invoiceNumber={state.invoiceNumber}
            loading={order.loading}
            onRefChange={(ref) => dispatch({ type: 'refChanged', ref })}
            onInvoiceNumberChange={(invoiceNumber) => dispatch({ type: 'invoiceNumberChanged', invoiceNumber })}
            onSubmit={() => order.load(state.ref, state.invoiceNumber)}
          />
          {state.data && facts && available && (
            <DocumentOptions
              state={state}
              facts={facts}
              available={available}
              view={view}
              onDocument={(document) => dispatch({ type: 'documentChosen', document })}
              onBrand={(brand) => dispatch({ type: 'brandChosen', brand })}
              onAlias={(on) => dispatch({ type: 'aliasSet', on })}
              onFullInvoice={(on) => dispatch({ type: 'fullInvoiceSet', on })}
              onHideDentistFeeItems={(on) => dispatch({ type: 'hideDentistFeeItemsSet', on })}
              onClinic={(clinicId) => dispatch({ type: 'clinicChosen', clinicId })}
            />
          )}
          {showNotes && (
            <NotesForm
              locked={!!state.documentNumber}
              diagnosis={state.diagnosis}
              notes={state.notes}
              onDiagnosis={(diagnosis) => dispatch({ type: 'diagnosisChanged', diagnosis })}
              onNotes={(notes) => dispatch({ type: 'notesChanged', notes })}
            />
          )}
          {state.data && (
            <NumberForm
              documentNumber={state.documentNumber}
              blocked={!view || !!view.blockedWhy}
              generating={generate.busy}
              onGenerate={generate.generate}
            />
          )}
        </aside>
        <PreviewPane view={view} />
      </div>
    </div>
  );
}
