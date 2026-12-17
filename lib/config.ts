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
  // Dokud není e-mail v proměnné prostředí, web ho nikde nezobrazí.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
};

// Datum účinnosti obchodních podmínek, např. '1. ledna 2027'. Prázdné = věta se nezobrazí.
export const TERMS_EFFECTIVE = '';

export const SITE_URL = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export function priceFor(drawings: number): number {
  const n = Math.min(Math.max(drawings, MIN_DRAWINGS), MAX_DRAWINGS);
  return BASE_PRICE_CZK + (n - MIN_DRAWINGS) * EXTRA_PRICE_CZK;
}

export function formatCzk(v: number): string {
  return new Intl.NumberFormat('cs-CZ').format(v) + '\u00a0Kč';
}

// 3 kresby, 5 kreseb
export function drawingsLabel(n: number): string {
  return `${n}\u00a0${n === 1 ? 'kresba' : n >= 2 && n <= 4 ? 'kresby' : 'kreseb'}`;
}

export const VOICES = { zena: 'Ženský hlas', muz: 'Mužský hlas' } as const;
export type Voice = keyof typeof VOICES;

// Vánoce: poslední den objednávky, aby video dorazilo do 23. 12. (3 pracovní dny)
export const XMAS_ORDER_BY = new Date('2026-12-18T23:59:59+01:00');
export const XMAS_TEXT = { orderBy: 'pátku 18. prosince', deliverBy: 'středy 23. prosince' };
