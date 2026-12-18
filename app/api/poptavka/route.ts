import { supabaseAdmin } from '@/lib/supabase';
import { str, isEmail, bad } from '@/lib/validate';
import { allow, clientIp } from '@/lib/ratelimit';
import { sendMail, adminInquiryMail } from '@/lib/mail';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!allow('inq:' + clientIp(req), 10, 60 * 60 * 1000)) return bad('Příliš mnoho pokusů, zkuste to za chvíli.', 429);
  const b = await req.json().catch(() => ({}));
  const organization = str(b.organization, 200), contact_name = str(b.name, 120), email = str(b.email, 200);
  if (!organization || !contact_name || !isEmail(email)) return bad('Vyplňte prosím název školky, jméno a e-mail.');
  const children = Number(b.children);
  const row = {
    organization, contact_name, email, phone: str(b.phone, 40) || null,
    children_count: Number.isInteger(children) && children > 0 && children < 1000 ? children : null,
    message: str(b.message, 2000) || null,
  };
  const { error } = await supabaseAdmin().from('inquiries').insert(row);
  if (error) return bad('Poptávku se nepodařilo odeslat.', 500);
  const admin = adminInquiryMail(row);
  if (admin) await sendMail(admin);
  return Response.json({ ok: true });
}
