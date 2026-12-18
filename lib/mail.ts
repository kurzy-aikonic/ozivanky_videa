import { Lettermint } from 'lettermint';
import { COMPANY, SITE_URL, VOICES, drawingsLabel, formatCzk } from './config';

// E-maily přes Lettermint. Bez LETTERMINT_PROJECT_TOKEN se nic neodešle (jen zápis do logu).
const FROM = process.env.MAIL_FROM || 'Ožívánky <ahoj@ozivanky.cz>';
const REPLY_TO = process.env.MAIL_REPLY_TO || COMPANY.email;
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || COMPANY.email;

let client: Lettermint | null = null;
function lettermint(): Lettermint | null {
  const token = process.env.LETTERMINT_PROJECT_TOKEN;
  if (!token) return null;
  return (client ??= new Lettermint({ sendingToken: token }));
}

export type Mail = { to: string; subject: string; html: string; text: string; tag: string; idempotencyKey?: string };

/** Odešle e-mail. Chybu nevyhazuje, vrací false, aby kvůli e-mailu nespadla platba. */
export async function sendMail(m: Mail): Promise<boolean> {
  const lm = lettermint();
  if (!lm) { console.warn(`[mail] chybí LETTERMINT_PROJECT_TOKEN, neodesláno: ${m.tag}`); return false; }
  try {
    await lm.emails.send({
      from: FROM, to: [m.to], reply_to: REPLY_TO ? [REPLY_TO] : undefined,
      subject: m.subject, html: m.html, text: m.text, tag: m.tag,
    }, m.idempotencyKey ? { idempotencyKey: m.idempotencyKey } : undefined);
    return true;
  } catch (e) {
    console.error(`[mail] ${m.tag} se nepodařilo odeslat`, e);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function layout(title: string, paragraphs: string[], button?: { href: string; label: string }) {
  const btn = button ? `<p style="margin:28px 0"><a href="${esc(button.href)}" style="background:#D9381E;color:#fff;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:700;display:inline-block">${esc(button.label)}</a></p>` : '';
  const html = `<!doctype html><html lang="cs"><body style="margin:0;background:#FFF8E7;font-family:Arial,Helvetica,sans-serif;color:#1F2340">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:22px;font-weight:700;margin:0 0 24px">Ožívánky</p>
<h1 style="font-size:24px;line-height:1.25;margin:0 0 16px">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="font-size:16px;line-height:1.55;margin:0 0 14px">${p}</p>`).join('\n')}
${btn}
<p style="font-size:13px;line-height:1.5;color:#5B6078;margin-top:32px">${esc(COMPANY.name)}, IČO ${esc(COMPANY.ico)}, ${esc(COMPANY.address)}</p>
</div></body></html>`;
  const strip = (s: string) => s.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const text = [title, '', ...paragraphs.map(strip), ...(button ? ['', `${button.label}: ${button.href}`] : []), '', 'Ožívánky'].join('\n\n').replace(/\n{3,}/g, '\n\n');
  return { html, text };
}

const accountUrl = () => `${SITE_URL}/moje`;

type OrderInfo = { id: string; customer_name: string; customer_email: string; drawings_count: number; price_czk: number; voice: string };

/** Zákazníkovi po zaplacení: potvrzení a informace o účtu. */
export function orderPaidMail(o: OrderInfo): Mail {
  const voice = VOICES[o.voice as keyof typeof VOICES] || o.voice;
  const { html, text } = layout('Děkujeme, objednávka je zaplacená', [
    `Dobrý den${o.customer_name ? `, ${esc(o.customer_name)}` : ''},`,
    `objednávku jsme přijali: video z ${drawingsLabel(o.drawings_count)}, ${esc(voice.toLowerCase())}, ${formatCzk(o.price_czk)}. Číslo objednávky: ${o.id.slice(0, 8)}.`,
    `Video vyrábíme na míru, trvá to do 3&nbsp;pracovních dnů. Proto jsme vám k objednávce založili účet na Ožívánkách. Uvidíte v něm, jak výroba pokračuje, a až bude video hotové, stáhnete si ho tam. Pošleme vám o tom e-mail.`,
    `Do účtu se přihlásíte bez hesla: na stránce níže zadáte tento e-mail a přijde vám odkaz pro přihlášení.`,
  ], { href: accountUrl(), label: 'Moje ožívánky' });
  return { to: o.customer_email, subject: 'Objednávka Ožívánek je zaplacená', html, text, tag: 'objednavka-zaplacena', idempotencyKey: `paid-${o.id}` };
}

/** Zákazníkovi, když je video schválené: jen odkaz do účtu, soubor ne. */
export function videoReadyMail(o: Pick<OrderInfo, 'id' | 'customer_name' | 'customer_email'>): Mail {
  const { html, text } = layout('Vaše pohádka z kreseb je hotová', [
    `Dobrý den${o.customer_name ? `, ${esc(o.customer_name)}` : ''},`,
    `video je hotové a čeká na vás ke stažení v účtu na Ožívánkách. Přihlásíte se odkazem, který vám po zadání e-mailu přijde.`,
    `Video si prosím stáhněte a uložte, v účtu je k dispozici 30 dní. Kdyby vám v něm něco vadilo, odpovězte na tento e-mail a jednu opravu uděláme zdarma.`,
  ], { href: accountUrl(), label: 'Stáhnout video' });
  return { to: o.customer_email, subject: 'Vaše pohádka z kreseb je hotová', html, text, tag: 'video-hotove' };
}

/** Přihlašovací odkaz (platí 1 hodinu, jen jednou). */
export function loginMail(to: string, link: string): Mail {
  const { html, text } = layout('Přihlášení do Ožívánek', [
    'Kliknutím na tlačítko se přihlásíte do svého účtu. Odkaz platí hodinu a jde použít jen jednou.',
    'Pokud jste o přihlášení nežádali, e-mail klidně ignorujte.',
  ], { href: link, label: 'Přihlásit se' });
  return { to, subject: 'Přihlášení do Ožívánek', html, text, tag: 'prihlaseni' };
}

/** Provozovateli: nová zaplacená objednávka. */
export function adminNewOrderMail(o: OrderInfo): Mail | null {
  if (!ADMIN_EMAIL) return null;
  const { html, text } = layout(`Nová objednávka: ${formatCzk(o.price_czk)}`, [
    `${esc(o.customer_name)} (${esc(o.customer_email)}) zaplatil(a) video z ${drawingsLabel(o.drawings_count)}.`,
    `Číslo objednávky: ${o.id}`,
  ]);
  return { to: ADMIN_EMAIL, subject: `Nová objednávka Ožívánek: ${o.customer_name}`, html, text, tag: 'admin-objednavka', idempotencyKey: `admin-paid-${o.id}` };
}

/** Provozovateli: nová poptávka školky. */
export function adminInquiryMail(q: { organization: string; contact_name: string; email: string; phone: string | null; children_count: number | null; message: string | null }): Mail | null {
  if (!ADMIN_EMAIL) return null;
  const { html, text } = layout(`Poptávka: ${q.organization}`, [
    `${esc(q.contact_name)}, ${esc(q.email)}${q.phone ? `, ${esc(q.phone)}` : ''}`,
    q.children_count ? `Počet dětí: ${q.children_count}` : '',
    q.message ? esc(q.message).replace(/\n/g, '<br>') : '',
  ].filter(Boolean));
  return { to: ADMIN_EMAIL, subject: `Poptávka školky: ${q.organization}`, html, text, tag: 'admin-poptavka' };
}
