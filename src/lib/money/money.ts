export function toInt(v: unknown): number {
  const n = Math.round(Number(v) || 0);
  return Number.isFinite(n) ? n : 0;
}

export function rupiah(n: unknown): string {
  const v = toInt(n);
  const s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (v < 0 ? '-Rp' : 'Rp') + s;
}

const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
const SCALES: ReadonlyArray<readonly [number, string]> = [
  [1e15, 'kuadriliun'],
  [1e12, 'triliun'],
  [1e9, 'miliar'],
  [1e6, 'juta'],
  [1e3, 'ribu'],
];

function words(n: number): string {
  if (n < 12) return SATUAN[n];
  if (n < 20) return words(n - 10) + ' belas';
  if (n < 100) return words(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + words(n % 10) : '');
  if (n < 200) return 'seratus' + (n % 100 ? ' ' + words(n % 100) : '');
  if (n < 1000) return words(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + words(n % 100) : '');
  if (n < 2000) return 'seribu' + (n % 1000 ? ' ' + words(n % 1000) : '');
  for (const [val, name] of SCALES) {
    if (n >= val) {
      const head = Math.floor(n / val);
      const rest = n % val;
      return words(head) + ' ' + name + (rest ? ' ' + words(rest) : '');
    }
  }
  return '';
}

export function terbilang(n: unknown): string {
  const v = toInt(n);
  if (v === 0) return 'Nol rupiah';
  const s = (v < 0 ? 'minus ' : '') + words(Math.abs(v)) + ' rupiah';
  return s.charAt(0).toUpperCase() + s.slice(1);
}
