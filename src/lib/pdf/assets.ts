import type { jsPDF } from 'jspdf';

export interface ImageAsset {
  data: string;
  w: number;
  h: number;
}

export interface PdfAssets {
  logo: ImageAsset | null;
  copyMark: ImageAsset | null;
  mail: ImageAsset | null;
  phone: ImageAsset | null;
}

const LOGO_WIDTH_PX = 2400;
const ICON_WIDTH_PX = 256;
const FALLBACK_FONT = 'helvetica';
const FONT_NAME = 'PlusJakartaSans';

async function fontBase64(src: string): Promise<string> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`font ${src} ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export async function registerFont(doc: jsPDF): Promise<string> {
  try {
    const [regular, bold] = await Promise.all([
      fontBase64('/fonts/PlusJakartaSans-Regular.ttf'),
      fontBase64('/fonts/PlusJakartaSans-Bold.ttf'),
    ]);
    doc.addFileToVFS('PlusJakartaSans-Regular.ttf', regular);
    doc.addFont('PlusJakartaSans-Regular.ttf', FONT_NAME, 'normal');
    doc.addFileToVFS('PlusJakartaSans-Bold.ttf', bold);
    doc.addFont('PlusJakartaSans-Bold.ttf', FONT_NAME, 'bold');
    return FONT_NAME;
  } catch (error) {
    console.warn('PDF font fallback to Helvetica', error);
    return FALLBACK_FONT;
  }
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function decodeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

// jsPDF cannot place SVG: draw it on a wide canvas so the logo stays sharp, even as the watermark
async function loadImage(src: string, svgWidth: number): Promise<ImageAsset | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const blob = await response.blob();
    const data = await readAsDataUrl(blob);
    const image = await decodeImage(data);
    if (/svg/i.test(blob.type) || /\.svg$/i.test(src)) {
      const naturalWidth = image.naturalWidth || 174;
      const naturalHeight = image.naturalHeight || 100;
      const h = Math.round((svgWidth * naturalHeight) / naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = svgWidth;
      canvas.height = h;
      const context = canvas.getContext('2d');
      if (!context) return null;
      context.drawImage(image, 0, 0, svgWidth, h);
      return { data: canvas.toDataURL('image/png'), w: svgWidth, h };
    }
    return { data, w: image.naturalWidth || 1, h: image.naturalHeight || 1 };
  } catch {
    return null;
  }
}

export async function loadPdfAssets(logoSrc: string, withCopyMark: boolean): Promise<PdfAssets> {
  const [logo, copyMark, mail, phone] = await Promise.all([
    loadImage(logoSrc, LOGO_WIDTH_PX),
    withCopyMark ? loadImage('/marks/COPY.svg', LOGO_WIDTH_PX) : null,
    loadImage('/icons/email.svg', ICON_WIDTH_PX),
    loadImage('/icons/phone.svg', ICON_WIDTH_PX),
  ]);
  return { logo, copyMark, mail, phone };
}
