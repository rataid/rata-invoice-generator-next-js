import { COLOR, PAGE, RIGHT, drawText, hexToRgb, setFont, type PdfContext } from './context';

export function drawHeader(ctx: PdfContext): void {
  const { doc, view, assets } = ctx;
  const { logo } = assets;
  if (logo) {
    const logoHeight = 16;
    const logoWidth = Math.min(30, (logoHeight * logo.w) / logo.h);
    doc.addImage(logo.data, 'PNG', PAGE.margin, ctx.y, logoWidth, (logoWidth * logo.h) / logo.w);
  } else {
    setFont(ctx, 'bold', 18, hexToRgb(view.brand.color));
    drawText(ctx, view.brand.name, PAGE.margin, ctx.y + 10);
  }
  setFont(ctx, 'bold', 17);
  drawText(ctx, view.title, RIGHT, ctx.y + 8, { align: 'right' });
  ctx.y += 20;
  if (view.blockedWhy) {
    setFont(ctx, 'bold', 8.5, COLOR.red);
    drawText(ctx, `${view.title} NOT AVAILABLE: ${view.blockedWhy}`, PAGE.margin, ctx.y);
    ctx.y += 6;
  }
}
