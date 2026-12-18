import { NextResponse } from 'next/server';
import { supabaseAuth } from '@/lib/supabase-server';
import { safeNext } from '@/lib/accounts';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const form = await req.formData();
  const token = String(form.get('token_hash') || '');
  const next = safeNext(form.get('next'));
  const base = new URL(req.url).origin;
  if (!token) return NextResponse.redirect(`${base}/moje?prihlaseni=chyba`, 303);
  const { error } = await (await supabaseAuth()).auth.verifyOtp({ type: 'email', token_hash: token });
  if (error) return NextResponse.redirect(`${base}/moje?prihlaseni=chyba`, 303);
  return NextResponse.redirect(`${base}${next}`, 303);
}
