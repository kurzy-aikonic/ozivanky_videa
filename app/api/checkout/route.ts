import Stripe from 'stripe';
import { supabaseAdmin, DRAWINGS_BUCKET } from '@/lib/supabase';
import { drawingCount, str, isEmail, isUuid, bad } from '@/lib/validate';
import { priceFor, VOICES } from '@/lib/config';
import { allow, clientIp } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!allow('checkout:' + clientIp(req), 20, 60 * 60 * 1000)) return bad('Příliš mnoho pokusů, zkuste to za chvíli.', 429);
  if (!process.env.STRIPE_SECRET_KEY) return bad('Platba kartou zatím není zapnutá.', 503);
  const b = await req.json().catch(() => ({}));
  const draftId = str(b.draftId, 64);
  const count = drawingCount(b.count);
  const name = str(b.name, 120);
  const email = str(b.email, 200).toLowerCase();
  const voice = str(b.voice, 10);
  const brief = str(b.brief, 1500);
  const characters = str(b.characters, 600);
  const parts: string[] = Array.isArray(b.parts) ? b.parts.map((p: unknown) => str(p, 400)) : [];
  if (!isUuid(draftId) || !count) return bad('Chybí kresby.');
  if (!name) return bad('Vyplňte jméno.');
  if (!isEmail(email)) return bad('Zkontrolujte e-mail.');
  if (!(voice in VOICES)) return bad('Vyberte hlas vypravěče.');
  if (parts.length !== count || parts.some((p) => p.length < 3)) return bad('Text pohádky musí mít část ke každé kresbě.');
  if (b.consentAdult !== true) return bad('Objednávat mohou jen osoby starší 18 let.');
  if (b.consentTerms !== true) return bad('Je potřeba souhlasit s obchodními podmínkami.');

  const sb = supabaseAdmin();
  const { data: files, error: listErr } = await sb.storage.from(DRAWINGS_BUCKET).list(`objednavky/${draftId}`);
  if (listErr) return bad('Nepodařilo se ověřit nahrané kresby.', 500);
  const paths = Array.from({ length: count }, (_, i) => `objednavky/${draftId}/kresba-${i + 1}.jpg`);
  const have = new Set((files || []).map((f) => `objednavky/${draftId}/${f.name}`));
  if (!paths.every((p) => have.has(p))) return bad('Některá kresba se nenahrála. Zkuste ji nahrát znovu.');

  const price = priceFor(count);
  const { error: insErr } = await sb.from('orders').upsert({
    id: draftId, status: 'ceka_na_platbu', customer_name: name, customer_email: email, voice,
    drawings_count: count, drawing_paths: paths, story_brief: brief, characters, story_parts: parts,
    price_czk: price, consent_terms: true, consent_showcase: b.consentShowcase === true,
  });
  if (insErr) return bad('Objednávku se nepodařilo uložit.', 500);

  const origin = process.env.SITE_URL || new URL(req.url).origin;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: 'cs',
    customer_email: email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'czk',
        unit_amount: price * 100,
        product_data: { name: `Ožívánky – video z ${count} kreseb`, description: `Pohádka s vypravěčem (${VOICES[voice as keyof typeof VOICES].toLowerCase()})` },
      },
    }],
    // Stripe účet sdílíme s dalším webem: app odliší naše platby, přípona se ukáže na výpisu z karty.
    metadata: { order_id: draftId, app: 'ozivanky' },
    payment_intent_data: { metadata: { order_id: draftId, app: 'ozivanky' }, statement_descriptor_suffix: 'OZIVANKY' },
    success_url: `${origin}/dekujeme?objednavka=${draftId}`,
    cancel_url: `${origin}/objednat?zruseno=1`,
  });
  await sb.from('orders').update({ stripe_session_id: session.id }).eq('id', draftId);
  return Response.json({ url: session.url });
}
