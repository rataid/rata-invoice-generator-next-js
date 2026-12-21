import { useEffect, useRef, useState } from 'react';
import { DocumentSheet } from '@/components/document/DocumentSheet';
import type { DocumentView } from '@/lib/view/view';
import styles from './PreviewPane.module.css';

const PAGE_WIDTH_PX = 794;
const SIDE_PADDING_PX = 24;

export function PreviewPane({ view }: { view: DocumentView | null }) {
  const stage = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setZoom(Math.min(1, Math.max(0, el.clientWidth - SIDE_PADDING_PX) / PAGE_WIDTH_PX) || 1);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={stage} className={styles.stage}>
      {view
        ? <div style={zoom < 1 ? { zoom } : undefined}><DocumentSheet view={view} /></div>
        : <p className={styles.empty}>Enter an order ref and click Get order to see the document.</p>}
    </main>
  );
}
