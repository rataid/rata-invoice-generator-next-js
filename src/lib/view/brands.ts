export type BrandKey = 'tanam' | 'rata' | 'vinir';

export interface Clinic {
  name: string;
  address: string;
  email: string;
  phone: string;
}

export interface BrandConfig {
  key: BrandKey;
  name: string;
  color: string;
  watermark: boolean;
  clinic: Clinic;
}

export type BrandTable = Readonly<Record<BrandKey, BrandConfig>>;

export interface Signer {
  name: string;
  sip: string;
}

const brand = (key: BrandKey, name: string, color: string, email: string, phone: string): BrandConfig => ({
  key, name, color, watermark: true, clinic: { name: '-', address: '-', email, phone },
});

export const DEFAULT_BRANDS: BrandTable = {
  tanam: brand('tanam', 'Tanam', '#1C7C70', 'cs@tanamgigi.id', '+62 852-1007-2062'),
  rata: brand('rata', 'Rata', '#BE0D1E', 'hello@rata.id', '+62 852-1007-2081'),
  vinir: brand('vinir', 'Vinir', '#0047F9', 'hello@vinir.id', '+62 852-1160-6718'),
};

export const DEFAULT_SIGNER: Signer = { name: 'Vani Dwi Vidiani', sip: 'SIP: 001/SIP/12/10/2026' };

export const DEFAULT_FOOTER: readonly string[] = [
  'Invalid if a newer invoice or treatment plan change exists.',
  'This invoice is proof of receipt of payment.',
];
