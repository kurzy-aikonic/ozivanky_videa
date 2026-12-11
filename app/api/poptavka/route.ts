import { supabaseAdmin } from '@/lib/supabase';
import { str, isEmail, bad } from '@/lib/validate';
import { allow, clientIp } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!allow('inq:' + clientIp(req), 10, 60 * 60 * 1000)) return bad('Příliš mnoho pokusů, zkuste to za chvíli.', 429);
  const b = await req.json().catch(() => ({}));
  const organization = str(b.organization, 200), contact_name = str(b.name, 120), email = str(b.email, 200);
  if (!organization || !contact_name || !isEmail(email)) return bad('Vyplňte prosím název školky, jméno a e-mail.');
  const children = Number(b.children);
  const { error } = await supabaseAdmin().from('inquiries').insert({
    organization, contact_name, email, phone: str(b.phone, 40) || null,
    children_count: Number.isInteger(children) && children > 0 && children < 1000 ? children : null,
    message: str(b.message, 2000) || null,
  });
  if (error) return bad('Poptávku se nepodařilo odeslat.', 500);
  return Response.json({ ok: true });
}
