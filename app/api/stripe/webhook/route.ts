import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';
import { isUuid } from '@/lib/validate';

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
      const { error } = await supabaseAdmin().from('orders')
        .update({ status: 'zaplaceno', paid_at: new Date().toISOString() })
        .eq('id', orderId).eq('status', 'ceka_na_platbu');
      if (error) return new Response('db error', { status: 500 });
    }
  }
  return Response.json({ received: true });
}
