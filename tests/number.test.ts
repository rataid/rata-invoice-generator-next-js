import { describe, expect, it } from 'vitest';
import { formatNumber, nextRunning, suffixFor } from '@/lib/numbering/number';

const december = new Date('2026-12-15T05:00:00Z');

describe('document number', () => {
  it('pads the running number to 6 digits', () => {
    expect(formatNumber('INVOICE', 1, december)).toBe('000001/RATA_FIN/BP/12/2026');
    expect(formatNumber('INVOICE', 123456, december)).toBe('123456/RATA_FIN/BP/12/2026');
  });

  it('uses BP for invoices and KW for receipts', () => {
    expect(suffixFor('INVOICE', december)).toBe('/RATA_FIN/BP/12/2026');
    expect(suffixFor('RECEIPT', december)).toBe('/RATA_FIN/KW/12/2026');
  });

  it('takes the next running number from the last number', () => {
    expect(nextRunning('000009/RATA_FIN/BP/12/2026')).toBe(10);
    expect(nextRunning('000199/RATA_FIN/KW/12/2026')).toBe(200);
  });

  it('starts at 1 when there is no last number', () => {
    expect(nextRunning(null)).toBe(1);
  });

  it('rolls over at 00:30 on 1 January in GMT+7', () => {
    const rollover = new Date('2026-12-31T17:30:00Z');
    expect(suffixFor('INVOICE', rollover)).toBe('/RATA_FIN/BP/01/2027');
    expect(suffixFor('INVOICE', new Date('2026-12-31T16:59:59Z'))).toBe('/RATA_FIN/BP/12/2026');
  });
});
