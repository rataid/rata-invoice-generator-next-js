import { COLOR, setFont, drawText, type PdfContext } from './context';

export type ContactKind = 'mail' | 'phone';

// the PDF font has no envelope or phone symbols, so a plain drawn icon stands in when the image failed to load
function drawMailIcon(ctx: PdfContext, x: number, baseline: number): void {
  const w = 2.8;
  const h = 2;
  const { doc } = ctx;
  doc.setDrawColor(...COLOR.grey);
  doc.setLineWidth(0.2);
  doc.rect(x, baseline - h, w, h);
  doc.line(x, baseline - h, x + w / 2, baseline - h * 0.4);
  doc.line(x + w, baseline - h, x + w / 2, baseline - h * 0.4);
}

function drawPhoneIcon(ctx: PdfContext, x: number, baseline: number): void {
  const { doc } = ctx;
  doc.setDrawColor(...COLOR.grey);
  doc.setLineWidth(0.2);
  doc.roundedRect(x + 0.5, baseline - 2.5, 1.8, 2.7, 0.35, 0.35);
  doc.line(x + 1.05, baseline - 0.25, x + 1.75, baseline - 0.25);
}

export function drawContact(
  ctx: PdfContext,
  items: [ContactKind, string][],
  startX: number,
  baseline: number,
): void {
  let x = startX;
  setFont(ctx, 'normal', 7.5, COLOR.grey);
  items.filter(([, value]) => value).forEach(([kind, value]) => {
    const icon = kind === 'mail' ? ctx.assets.mail : ctx.assets.phone;
    if (icon) {
      const iconHeight = kind === 'mail' ? 2.1 : 2.5;
      const iconWidth = (iconHeight * icon.w) / icon.h;
      ctx.doc.addImage(icon.data, 'PNG', x + (2.8 - iconWidth) / 2, baseline - iconHeight + 0.1, iconWidth, iconHeight);
    } else if (kind === 'mail') drawMailIcon(ctx, x, baseline);
    else drawPhoneIcon(ctx, x, baseline);
    drawText(ctx, value, x + 3.8, baseline);
    x += 3.8 + ctx.doc.getTextWidth(value) + 5;
  });
}
