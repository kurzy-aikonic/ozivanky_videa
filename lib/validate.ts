import { MIN_DRAWINGS, MAX_DRAWINGS } from './config';

export function str(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/\u0000/g, '').trim().slice(0, max);
}
export function isEmail(v: string): boolean {
  return /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(v);
}
export function isUuid(v: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}
export function drawingCount(v: unknown): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= MIN_DRAWINGS && n <= MAX_DRAWINGS ? n : null;
}
export function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
