import type { DocumentView } from '@/lib/view/view';
import { loadPdfAssets, registerFont } from './assets';
import { drawDocument } from './draw-document';
import type { AutoTable } from './draw-items';

export async function buildPdf(view: DocumentView): Promise<Blob> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
  const fontName = await registerFont(doc);
  const assets = await loadPdfAssets(view.brand.logoSrc, view.copyMark);
  drawDocument(doc, autoTableModule.default as AutoTable, fontName, view, assets);
  return doc.output('blob');
}
