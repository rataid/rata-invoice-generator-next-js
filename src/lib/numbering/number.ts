export type DocumentType = 'INVOICE' | 'RECEIPT';

const GMT_PLUS_7_MS = 7 * 60 * 60 * 1000;
const LABELS: Record<DocumentType, string> = { INVOICE: 'BP', RECEIPT: 'KW' };
const RUNNING_LENGTH = 6;

export function suffixFor(type: DocumentType, date: Date): string {
  const local = new Date(date.getTime() + GMT_PLUS_7_MS);
  const month = String(local.getUTCMonth() + 1).padStart(2, '0');
  return `/RATA_FIN/${LABELS[type]}/${month}/${local.getUTCFullYear()}`;
}

export function formatNumber(type: DocumentType, running: number, date: Date): string {
  return `${String(running).padStart(RUNNING_LENGTH, '0')}${suffixFor(type, date)}`;
}

export function nextRunning(lastNumber: string | null): number {
  if (!lastNumber) return 1;
  const head = lastNumber.slice(0, RUNNING_LENGTH);
  if (!/^\d{6}$/.test(head)) throw new Error('Malformed document number');
  return Number(head) + 1;
}
