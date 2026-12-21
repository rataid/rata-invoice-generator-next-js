import type { jsPDF } from 'jspdf';
import { rupiah } from '@/lib/money/money';
import type { DocumentView } from '@/lib/view/view';
import type { PdfAssets } from './assets';

export type Rgb = [number, number, number];

export const PAGE = { width: 210, height: 297, margin: 14, tableBottom: 40 } as const;
export const RIGHT = PAGE.width - PAGE.margin;
export const CONTENT_WIDTH = RIGHT - PAGE.margin;

export const COLOR = {
  ink: [17, 17, 17] as Rgb,
  muted: [107, 114, 128] as Rgb,
  grey: [85, 85, 85] as Rgb,
  footerText: [68, 68, 68] as Rgb,
  line: [229, 231, 235] as Rgb,
  red: [220, 38, 38] as Rgb,
  black: [0, 0, 0] as Rgb,
};

export interface PdfContext {
  doc: jsPDF;
  fontName: string;
  view: DocumentView;
  assets: PdfAssets;
  y: number;
}

export function hexToRgb(hex: string): Rgb {
  let digits = String(hex || '#000000').replace('#', '');
  if (digits.length === 3) digits = digits.split('').map((c) => c + c).join('');
  const n = parseInt(digits, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function formatRupiah(amount: number): string {
  return rupiah(amount);
}

export function setFont(ctx: PdfContext, style: 'normal' | 'bold', size: number, color: Rgb = COLOR.ink): void {
  ctx.doc.setFont(ctx.fontName, style);
  ctx.doc.setFontSize(size);
  ctx.doc.setTextColor(...color);
}

export function drawText(
  ctx: PdfContext,
  value: string | string[],
  x: number,
  y: number,
  options: { align?: 'left' | 'center' | 'right' } = {},
): void {
  ctx.doc.text(value, x, y, options);
}

export function drawBox(ctx: PdfContext, x: number, y: number, w: number, h: number): void {
  ctx.doc.setDrawColor(...COLOR.line);
  ctx.doc.setLineWidth(0.25);
  ctx.doc.roundedRect(x, y, w, h, 2, 2, 'S');
}

export function drawWatermark(ctx: PdfContext): void {
  const { logo, copyMark } = ctx.assets;
  const drawLogo = ctx.view.brand.watermark && logo;
  const drawCopy = ctx.view.copyMark && copyMark;
  if (!drawLogo && !drawCopy) return;
  const { doc } = ctx;
  const COPY_GAP = 4;
  let copyTop = PAGE.height * 0.55;
  if (drawLogo) {
    doc.saveGraphicsState();
    const GState = doc.GState as unknown as new (parameters: { opacity: number }) => unknown;
    doc.setGState(new GState({ opacity: 0.12 }) as never);
    const w = PAGE.width * 0.55;
    const h = (w * logo.h) / logo.w;
    const top = (PAGE.height - h) / 2 - 10;
    doc.addImage(logo.data, 'PNG', (PAGE.width - w) / 2, top, w, h);
    doc.restoreGraphicsState();
    copyTop = top + h + COPY_GAP;
  }
  if (drawCopy) {
    const w = PAGE.width * 0.4;
    const h = (w * copyMark.h) / copyMark.w;
    doc.addImage(copyMark.data, 'PNG', (PAGE.width - w) / 2, copyTop, w, h);
  }
}

export function ensureRoom(ctx: PdfContext, height: number): void {
  if (ctx.y + height > PAGE.height - PAGE.tableBottom) {
    ctx.doc.addPage();
    drawWatermark(ctx);
    ctx.y = PAGE.margin;
  }
}
