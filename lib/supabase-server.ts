import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { User } from '@supabase/supabase-js';

/** Klient s přihlášením zákazníka z cookies (publishable klíč). Data se čtou přes supabaseAdmin s kontrolou vlastníka. */
export async function supabaseAuth() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Chybí SUPABASE_URL nebo SUPABASE_PUBLISHABLE_KEY');
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // V serverové komponentě cookies zapsat nejde; obnovu sezení řeší proxy.ts.
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
  });
}

/** Přihlášený uživatel, nebo null. */
export async function currentUser(): Promise<User | null> {
  try {
    const { data } = await (await supabaseAuth()).auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}
