# Ožívánky – web

Next.js web s objednávkou: nahrání 3–6 kreseb, AI návrh pohádky, výběr hlasu, platba kartou přes Stripe. Objednávky a fotky kreseb se ukládají do Supabase.

## Zprovoznění

1. **Supabase**: nový projekt (region eu-central-1), v SQL editoru spusť `supabase/migration.sql`. Z Project Settings → API zkopíruj URL a `service_role` klíč.
2. **Stripe**: Developers → API keys → Secret key. Developers → Webhooks → Add endpoint `https://<web>/api/stripe/webhook`, události `checkout.session.completed` a `checkout.session.async_payment_succeeded`; zkopíruj Signing secret.
3. **Anthropic**: console.anthropic.com → API Keys → nový klíč. Nastav si měsíční limit útraty.
4. **Vercel**: importuj repo, do Environment Variables vlož hodnoty podle `.env.example`. `NEXT_PUBLIC_CONTACT_EMAIL` je e-mail, který se ukáže v patičce a v podmínkách.
5. Nejdřív vyzkoušej celý nákup se Stripe testovacími klíči a testovací kartou 4242 4242 4242 4242, pak přepni na ostré klíče.

## Kde se co mění

- Ceny, počty kreseb, délka, dodací lhůta a datum účinnosti podmínek (`TERMS_EFFECTIVE`): `lib/config.ts`.
- Barvy a písma: začátek `app/globals.css`. Ukázkové kresby a smyčky: `public/kresby` (obrázek `.webp` a video `.mp4` se stejným názvem).
- Pravidla pro psaní pohádky (styl, délka): `app/api/story/route.ts`.
- Obchodní podmínky a ochrana údajů: `app/obchodni-podminky`, `app/ochrana-osobnich-udaju`. Před spuštěním je nech zkontrolovat právníkem.

## Stavy objednávky

`ceka_na_platbu` → `zaplaceno` (webhook Stripe) → `ve_vyrobe` → `ke_schvaleni` → `schvaleno` → `odeslano`. Výrobu dělá agent podle `vyroba/AGENT.md`.
