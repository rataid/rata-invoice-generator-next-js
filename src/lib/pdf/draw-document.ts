import type { DocumentView } from '@/lib/view/view';
import type { PdfAssets } from './assets';
import { PAGE, drawWatermark, ensureRoom, type PdfContext } from './context';
import { drawFooter } from './draw-footer';
import { drawHeader } from './draw-header';
import { drawCustomerAndInfo } from './draw-info';
import { drawAppliedVoucher, drawItemsTable, type AutoTable } from './draw-items';
import { drawSignature, drawSummaryAndPayment } from './draw-summary';

export function drawDocument(
  doc: PdfContext['doc'],
  autoTable: AutoTable,
  fontName: string,
  view: DocumentView,
  assets: PdfAssets,
): void {
  const ctx: PdfContext = { doc, fontName, view, assets, y: PAGE.margin };
  drawWatermark(ctx);
  drawHeader(ctx);
  drawCustomerAndInfo(ctx);
  drawItemsTable(ctx, autoTable, fontName);
  ensureRoom(ctx, 10);
  drawAppliedVoucher(ctx);
  drawSummaryAndPayment(ctx);
  drawSignature(ctx);
  for (let page = 1; page <= doc.getNumberOfPages(); page++) {
    doc.setPage(page);
    drawFooter(ctx);
  }
}
