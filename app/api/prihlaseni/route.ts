import { isEmail, str, bad } from '@/lib/validate';
import { allow, clientIp } from '@/lib/ratelimit';
import { userIdByEmail, loginLink, safeNext } from '@/lib/accounts';
import { sendMail, loginMail } from '@/lib/mail';

export const runtime = 'nodejs';

// Pošle přihlašovací odkaz e-mailem. Odpověď je stejná, ať účet existuje nebo ne.
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!allow('login:' + ip, 10, 60 * 60 * 1000)) return bad('Příliš mnoho pokusů, zkuste to za chvíli.', 429);
  const b = await req.json().catch(() => ({}));
  const email = str(b.email, 200).toLowerCase();
  if (!isEmail(email)) return bad('Zkontrolujte e-mail.');
  if (!allow('login-mail:' + email, 5, 60 * 60 * 1000)) return bad('Odkaz jsme už poslali několikrát, zkontrolujte prosím schránku.', 429);
  try {
    if (await userIdByEmail(email)) {
      const ok = await sendMail(loginMail(email, await loginLink(email, safeNext(b.next))));
      if (!ok) return bad('E-mail se nepodařilo odeslat, zkuste to prosím za chvíli.', 502);
    }
  } catch (e) {
    console.error('[prihlaseni]', e);
    return bad('Přihlášení teď nefunguje, zkuste to prosím za chvíli.', 500);
  }
  return Response.json({ ok: true });
}
