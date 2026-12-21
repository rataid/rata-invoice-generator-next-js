export const RECEIPT_GROUPS: ReadonlyArray<readonly [receiptName: string, orderNames: readonly string[]]> = [
  // Tanam
  ['Paket Implant (Pembayaran ke-1)', ['Pembayaran TANAM DP-1']],
  ['Paket Implant (Pembayaran ke-2)', ['Pembayaran TANAM DP-2']],
  ['Paket Implant (Pembayaran ke-3)', ['Pembayaran TANAM DP-3']],
  ['Paket Implant (Pembayaran ke-4)', ['Pembayaran TANAM DP-4']],
  ['Paket Implant (Pembayaran ke-5)', ['Pembayaran TANAM DP-5']],
  ['Paket Implant (Pembayaran ke-6)', ['Pembayaran TANAM DP-6']],
  ['Paket Implant (Pembayaran ke-7)', ['Pembayaran TANAM DP-7']],
  ['Paket Implant (Pelunasan)', ['Pelunasan TANAM']],
  ['Paket Implant Advance', ['Pembayaran TANAM DP-1 (UPSELL)', 'Pembayaran TANAM DP-2 (UPSELL)', 'Pembayaran TANAM DP-3 (UPSELL)', 'Pembayaran TANAM DP-4 (UPSELL)', 'Pembayaran TANAM DP-5 (UPSELL)', 'Pelunasan TANAM (UPSELL)']],
  // Vinir
  ['Paket Veneer', ['DP Veneer 299k', 'Pembayaran VENEER DP-1', 'Pembayaran VENEER DP-2', 'Pembayaran VENEER DP-3', 'Pelunasan VENEER', 'Upgrade Treatment Vinir']],
  ['Paket Veneer Advance', ['Pembayaran VENEER DP-1 (UPSELL)', 'Pelunasan VENEER (UPSELL)', 'Pelunasan VENEER Tambahan']],
  // Braces
  ['Paket Braces', ['Pembayaran BRACES DP-1', 'Pelunasan BRACES']],
  // Other
  ['Treatment Perawatan Gigi', ['Pembayaran Other Treatment']],
];
