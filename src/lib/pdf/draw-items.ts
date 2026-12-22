import type { UserOptions } from 'jspdf-autotable';
import { COLOR, CONTENT_WIDTH, PAGE, drawBox, drawText, drawWatermark, ensureRoom, formatRupiah, setFont, type PdfContext } from './context';

export type AutoTable = (doc: PdfContext['doc'], options: UserOptions) => void;

export function lastTableBottom(ctx: PdfContext): number {
  return (ctx.doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
}

// one rounded border per page the table spans
function outlinePerPage(ctx: PdfContext, startY: number) {
  let first = true;
  return (data: { cursor: { y: number } | null }) => {
    const top = first ? startY : PAGE.margin;
    first = false;
    drawBox(ctx, PAGE.margin, top, CONTENT_WIDTH, (data.cursor?.y ?? top) - top);
  };
}

export function drawItemsTable(ctx: PdfContext, autoTable: AutoTable, fontName: string): void {
  const { view } = ctx;
  const startY = ctx.y;
  autoTable(ctx.doc, {
    startY,
    margin: { left: PAGE.margin, right: PAGE.margin, top: PAGE.margin, bottom: PAGE.tableBottom },
    theme: 'plain',
    styles: { font: fontName, fontSize: 8.5, textColor: COLOR.black, cellPadding: 2, lineColor: COLOR.line, lineWidth: { bottom: 0.25 } },
    headStyles: { fontStyle: 'bold', textColor: COLOR.black },
    willDrawPage: (data) => { if (data.pageNumber > 1) drawWatermark(ctx); },
    didDrawPage: outlinePerPage(ctx, startY),
    head: [['No.', view.nameHeading, 'Qty', 'Unit Price (Rp)', 'Discount (Rp)', 'Amount (Rp)']],
    body: view.rows.map((row, index) => [
      String(index + 1),
      row.sub ? `${row.title}\n${row.sub}` : row.title,
      String(row.quantity),
      formatRupiah(row.price),
      formatRupiah(row.disc),
      formatRupiah(row.amount),
    ]),
    columnStyles: {
      0: { cellWidth: 9 },
      2: { cellWidth: 10, textColor: COLOR.muted },
      3: { halign: 'right', textColor: COLOR.muted },
      4: { halign: 'right', textColor: COLOR.muted },
      5: { halign: 'right' },
    },
    didParseCell: (data) => {
      if (data.section === 'head' && data.column.index >= 3) data.cell.styles.halign = 'right';
      // the rounded border closes the table: a row line on the last row would square off the bottom corners
      if (data.section === 'body' && data.row.index === data.table.body.length - 1) data.cell.styles.lineWidth = 0;
    },
  });
  ctx.y = lastTableBottom(ctx) + 4;
  if (view.fullNote) {
    ensureRoom(ctx, 6);
    setFont(ctx, 'normal', 9.5, COLOR.muted);
    drawText(ctx, view.fullNote, PAGE.margin, ctx.y + 1);
    ctx.y += 7;
  }
}

export function drawAppliedVoucher(ctx: PdfContext): void {
  drawBox(ctx, PAGE.margin, ctx.y, CONTENT_WIDTH, 8);
  setFont(ctx, 'normal', 8);
  drawText(ctx, 'Applied Voucher', PAGE.margin + 4, ctx.y + 5.2);
  ctx.y += 12;
}
