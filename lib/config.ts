// Ceny a pravidla produktu. Jediné místo, kde se mění.
export const MIN_DRAWINGS = 3;
export const MAX_DRAWINGS = 6;
export const BASE_PRICE_CZK = 249; // za 3 kresby
export const EXTRA_PRICE_CZK = 59; // za každou další kresbu
export const SECONDS_PER_DRAWING = 15;
export const WORDS_PER_DRAWING = 28; // vypravěč mluví zhruba 2 slova za sekundu
export const DELIVERY_TEXT = 'do 3 pracovních dnů';

export const COMPANY = {
  brand: 'Ožívánky',
  name: 'Aikonic training s.r.o.',
  ico: '24472590',
  address: 'Heydukova 115, 572 01 Polička',
  register: 'spisová značka C 56215 vedená u Krajského soudu v Hradci Králové',
  vat: 'Nejsme plátci DPH.',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '[E-MAIL]',
};

export function priceFor(drawings: number): number {
  const n = Math.min(Math.max(drawings, MIN_DRAWINGS), MAX_DRAWINGS);
  return BASE_PRICE_CZK + (n - MIN_DRAWINGS) * EXTRA_PRICE_CZK;
}

export function formatCzk(v: number): string {
  return new Intl.NumberFormat('cs-CZ').format(v) + ' Kč';
}

export const VOICES = { zena: 'Ženský hlas', muz: 'Mužský hlas' } as const;
export type Voice = keyof typeof VOICES;
