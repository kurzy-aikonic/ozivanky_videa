import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';
import { isUuid } from '@/lib/validate';
import { ensureCustomer } from '@/lib/accounts';
import { sendMail, orderPaidMail, adminNewOrderMail } from '@/lib/mail';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!secret || !key) return new Response('not configured', { status: 503 });
  const stripe = new Stripe(key);
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, req.headers.get('stripe-signature') || '', secret);
  } catch {
    return new Response('bad signature', { status: 400 });
  }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object as Stripe.Checkout.Session;
    const orderId = s.metadata?.order_id || '';
    // Stripe účet je sdílený s jiným webem: cizí platby jen potvrdíme a nic s nimi neděláme.
    if (s.metadata?.app !== 'ozivanky' || !isUuid(orderId)) return Response.json({ received: true, ignored: true });
    if (s.payment_status === 'paid') {
      const sb = supabaseAdmin();
      const { data: rows, error } = await sb.from('orders')
        .update({ status: 'zaplaceno', paid_at: new Date().toISOString() })
        .eq('id', orderId).eq('status', 'ceka_na_platbu')
        .select('id, customer_name, customer_email, drawings_count, price_czk, voice');
      if (error) return new Response('db error', { status: 500 });
      const o = rows?.[0];
      // Jen při prvním zaplacení (opakovaná zpráva od Stripu už nic nezmění): účet zákazníka a e-maily.
      if (o) {
        try {
          const userId = await ensureCustomer(o.customer_email, o.customer_name);
          await sb.from('orders').update({ user_id: userId }).eq('id', o.id);
        } catch (e) { console.error('[webhook] účet zákazníka', o.id, e); }
        await sendMail(orderPaidMail(o));
        const admin = adminNewOrderMail(o);
        if (admin) await sendMail(admin);
      }
    }
  }
  return Response.json({ received: true });
}
