import { drawContact } from './contact';
import { COLOR, CONTENT_WIDTH, PAGE, drawBox, drawText, setFont, type PdfContext } from './context';

export function drawCustomerAndInfo(ctx: PdfContext): void {
  const { doc, view } = ctx;
  const { margin } = PAGE;
  const half = CONTENT_WIDTH * 0.55;
  setFont(ctx, 'normal', 7.5);
  const addressLines: string[] = doc.splitTextToSize(view.customer.address || '', half - 8);
  const hasContact = Boolean([view.customer.phone, view.customer.email].filter(Boolean).length);
  const infoRowCount = Math.ceil(view.infoRows.length / 2);
  const boxHeight = Math.max(8 + infoRowCount * 10, 16 + addressLines.length * 3.4 + (hasContact ? 4 : 0));
  const top = ctx.y;
  drawBox(ctx, margin, top, CONTENT_WIDTH, boxHeight);

  setFont(ctx, 'normal', 6.5, COLOR.muted);
  drawText(ctx, 'CUSTOMER', margin + 4, top + 5);
  setFont(ctx, 'bold', 9.5);
  drawText(ctx, view.customer.name || '', margin + 4, top + 10);
  setFont(ctx, 'normal', 7.5, COLOR.grey);
  if (addressLines.length) drawText(ctx, addressLines, margin + 4, top + 14);
  if (hasContact) {
    drawContact(ctx, [['phone', view.customer.phone], ['mail', view.customer.email]], margin + 4, top + 14 + addressLines.length * 3.4);
  }

  const infoX = margin + half + 4;
  const infoWidth = CONTENT_WIDTH - half - 8;
  view.infoRows.forEach(({ label, value }, index) => {
    const right = index % 2 === 1;
    const x = right ? infoX + infoWidth : infoX;
    const align = right ? 'right' : 'left';
    const y = top + 6 + Math.floor(index / 2) * 10;
    setFont(ctx, 'normal', 6.5, COLOR.muted);
    drawText(ctx, label.toUpperCase(), x, y, { align });
    setFont(ctx, 'bold', 8.5);
    drawText(ctx, value, x, y + 4.2, { align });
  });
  ctx.y += boxHeight + 5;
}
