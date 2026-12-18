import { NextResponse } from 'next/server';
import { supabaseAuth } from '@/lib/supabase-server';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  await (await supabaseAuth()).auth.signOut();
  return NextResponse.redirect(`${new URL(req.url).origin}/moje`, 303);
}
