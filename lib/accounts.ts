import { supabaseAdmin } from './supabase';
import { SITE_URL } from './config';

/** Bezpečná cesta pro přesměrování po přihlášení: jen relativní cesta na tomto webu. */
export function safeNext(v: unknown, fallback = '/moje'): string {
  return typeof v === 'string' && /^\/(?!\/)[\w\-/?=&.%]*$/.test(v) ? v : fallback;
}

/** ID účtu podle e-mailu, nebo null. */
export async function userIdByEmail(email: string): Promise<string | null> {
  const { data, error } = await supabaseAdmin().rpc('user_id_by_email', { p_email: email });
  if (error) throw error;
  return (data as string | null) ?? null;
}

/** Vrátí účet zákazníka, a když neexistuje, založí ho (e-mail je ověřený zaplacením přes odkaz v e-mailu). */
export async function ensureCustomer(email: string, name: string): Promise<string> {
  const existing = await userIdByEmail(email);
  if (existing) return existing;
  const { data, error } = await supabaseAdmin().auth.admin.createUser({ email, email_confirm: true, user_metadata: { name } });
  if (data?.user) return data.user.id;
  const again = await userIdByEmail(email); // souběh dvou webhooků
  if (again) return again;
  throw error || new Error('Účet se nepodařilo založit');
}

/** Jednorázový přihlašovací odkaz pro existující účet (platí 1 hodinu). */
export async function loginLink(email: string, next: string): Promise<string> {
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({ type: 'magiclink', email });
  if (error || !data?.properties?.hashed_token) throw error || new Error('Odkaz se nepodařilo vytvořit');
  const q = new URLSearchParams({ token_hash: data.properties.hashed_token, next: safeNext(next) });
  return `${SITE_URL}/auth/confirm?${q}`;
}
