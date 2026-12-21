import { COLOR, PAGE, RIGHT, drawBox, drawText, ensureRoom, formatRupiah, setFont, type PdfContext } from './context';

const SUMMARY_WIDTH = 64;

function drawNoteBox(ctx: PdfContext, title: string, body: string, x: number, y: number, width: number): number {
  setFont(ctx, 'normal', 8);
  const lines: string[] = ctx.doc.splitTextToSize(body || '', width - 6);
  const height = Math.max(18, 9 + lines.length * 3.6);
  drawBox(ctx, x, y, width, height);
  setFont(ctx, 'bold', 8.5);
  drawText(ctx, title, x + 3, y + 5);
  setFont(ctx, 'normal', 8);
  if (lines.length) drawText(ctx, lines, x + 3, y + 9.5);
  return height;
}

function drawPaymentBox(ctx: PdfContext, x: number, y: number, width: number): number {
  const { doc, view } = ctx;
  const height = 10 + view.payment.length * 7;
  drawBox(ctx, x, y, width, height);
  setFont(ctx, 'bold', 8.5);
  drawText(ctx, 'Payment Status', x + 3, y + 5);
  let lineY = y + 8;
  view.payment.forEach(({ label, amount, kind }) => {
    doc.setDrawColor(...COLOR.line);
    doc.roundedRect(x + 2, lineY, width - 4, 6, 1, 1, 'S');
    setFont(ctx, kind === 'b' ? 'bold' : 'normal', 8, kind === 'r' ? COLOR.red : COLOR.ink);
    drawText(ctx, label, x + 4, lineY + 4.1);
    drawText(ctx, formatRupiah(amount), x + width - 4, lineY + 4.1, { align: 'right' });
    lineY += 7;
  });
  return height;
}

function drawSummaryBox(ctx: PdfContext, x: number, y: number, height: number): void {
  const { doc, view } = ctx;
  drawBox(ctx, x, y, SUMMARY_WIDTH, height);
  let rowY = y + 1;
  view.summary.forEach(({ label, amount, grand }, index) => {
    setFont(ctx, grand ? 'bold' : 'normal', 8);
    drawText(ctx, label, x + 3, rowY + 4.2);
    drawText(ctx, formatRupiah(amount), RIGHT - 3, rowY + 4.2, { align: 'right' });
    if (index < view.summary.length - 1) {
      doc.setDrawColor(...COLOR.line);
      doc.line(x, rowY + 6, RIGHT, rowY + 6);
    }
    rowY += 6;
  });
}

// label and amount in words share a row; the words wrap under themselves
function drawStatedAmount(ctx: PdfContext, x: number, y: number): number {
  setFont(ctx, 'normal', 7.5);
  drawText(ctx, 'Stated Amount:', x, y);
  const labelWidth = ctx.doc.getTextWidth('Stated Amount: ');
  setFont(ctx, 'bold', 7.5);
  const lines: string[] = ctx.doc.splitTextToSize(ctx.view.statedWords, SUMMARY_WIDTH - labelWidth);
  drawText(ctx, lines, x + labelWidth, y);
  return lines.length * 3.4 + 3;
}

export function drawSummaryAndPayment(ctx: PdfContext): void {
  const { view } = ctx;
  const rightX = RIGHT - SUMMARY_WIDTH;
  const leftWidth = rightX - 5 - PAGE.margin;
  const summaryHeight = view.summary.length * 6 + 2;
  ensureRoom(ctx, summaryHeight + 45);
  const top = ctx.y;
  drawSummaryBox(ctx, rightX, top, summaryHeight);
  let rightY = top + summaryHeight + 4;
  rightY += drawStatedAmount(ctx, rightX, rightY);
  let leftY = top;
  if (view.kind === 'receipt') {
    leftY += drawPaymentBox(ctx, PAGE.margin, leftY, leftWidth) + 4;
  } else {
    if (view.notes) leftY += drawNoteBox(ctx, 'Notes', view.notes.notes, PAGE.margin, leftY, leftWidth) + 4;
    rightY += drawPaymentBox(ctx, rightX, rightY, SUMMARY_WIDTH) + 3;
    if (view.notes) leftY += drawNoteBox(ctx, 'Diagnosis', view.notes.diagnosis, PAGE.margin, leftY, leftWidth) + 4;
  }
  ctx.y = Math.max(leftY, rightY) + 4;
}

export function drawSignature(ctx: PdfContext): void {
  ensureRoom(ctx, 28);
  ctx.y += 18;
  const x = RIGHT - 58;
  ctx.doc.setDrawColor(...COLOR.ink);
  ctx.doc.setLineWidth(0.3);
  ctx.doc.line(x, ctx.y, RIGHT, ctx.y);
  setFont(ctx, 'normal', 7.5, COLOR.muted);
  drawText(ctx, 'Authorized Signature', (x + RIGHT) / 2, ctx.y + 4, { align: 'center' });
}
