import { drawContact } from './contact';
import { COLOR, PAGE, RIGHT, drawText, setFont, type PdfContext } from './context';

export function drawFooter(ctx: PdfContext): void {
  const { doc, view } = ctx;
  const { margin } = PAGE;
  setFont(ctx, 'normal', 7.5, COLOR.grey);
  const addressLines: string[] = view.clinic.address ? doc.splitTextToSize(view.clinic.address, RIGHT - margin) : [];
  const hasName = Boolean(view.clinic.name);
  const hasContact = Boolean(view.clinic.email || view.clinic.phone);
  const lineCount = (hasName ? 1 : 0) + addressLines.length + (hasContact ? 1 : 0);
  let y = PAGE.height - 10 - (view.footer.length ? view.footer.length * 4 + 1 : 0) - (lineCount - 1) * 3.4;
  doc.setDrawColor(...COLOR.line);
  doc.setLineWidth(0.25);
  doc.line(margin, y - 4, RIGHT, y - 4);
  if (hasName) {
    setFont(ctx, 'bold', 7.5);
    drawText(ctx, view.clinic.name, margin, y);
    y += 3.4;
  }
  setFont(ctx, 'normal', 7.5, COLOR.grey);
  if (addressLines.length) drawText(ctx, addressLines, margin, y);
  y += addressLines.length * 3.4;
  if (hasContact) {
    drawContact(ctx, [['mail', view.clinic.email], ['phone', view.clinic.phone]], margin, y);
    y += 3.4;
  }
  y += 1.6;
  setFont(ctx, 'normal', 7.5, COLOR.footerText);
  view.footer.forEach((line) => {
    drawText(ctx, `(i)  ${line}`, margin, y);
    y += 4;
  });
}
