import Link from 'next/link';
import { currentUser } from '@/lib/supabase-server';
import { supabaseAdmin } from '@/lib/supabase';
import { drawingsLabel, formatCzk, VOICES, DELIVERY_TEXT } from '@/lib/config';
import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Moje ožívánky', robots: { index: false } };
export const dynamic = 'force-dynamic';

const STATUS: Record<string, string> = {
  zaplaceno: 'Zaplaceno, výroba brzy začne',
  ve_vyrobe: 'Vyrábíme',
  ke_schvaleni: 'Video kontrolujeme',
  schvaleno: 'Hotovo, ke stažení',
  odeslano: 'Hotovo, ke stažení',
  zruseno: 'Zrušeno',
};
const READY = new Set(['schvaleno', 'odeslano']);
const dateFmt = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Europe/Prague' });

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const user = await currentUser();

  if (!user) return (
    <>
      <div className="page-head"><div className="narrow"><h1>Moje ožívánky</h1>
        <p className="lead">Tady najdete své objednávky a hotová videa ke stažení. Přihlásíte se bez hesla, odkazem z e-mailu.</p></div></div>
      <div className="narrow page">
        {sp.prihlaseni === 'chyba' && <p className="error" role="alert" style={{ marginBottom: 24 }}>Odkaz pro přihlášení už neplatí nebo byl použitý. Nechte si poslat nový.</p>}
        <LoginForm />
        <p className="muted" style={{ marginTop: 32 }}>Účet vzniká sám po zaplacení objednávky. Ještě nemáte objednávku? <Link href="/objednat">Objednat pohádku</Link>.</p>
      </div>
    </>
  );

  const { data: orders } = await supabaseAdmin().from('orders')
    .select('id, created_at, paid_at, status, drawings_count, voice, price_czk, story_parts')
    .eq('user_id', user.id).neq('status', 'ceka_na_platbu').order('created_at', { ascending: false });

  return (
    <>
      <div className="page-head"><div className="narrow"><h1>Moje ožívánky</h1>
        <p className="lead">Přihlášeno jako {user.email}. Video vyrábíme {DELIVERY_TEXT} od zaplacení. Až bude hotové, pošleme vám e-mail a stáhnete si ho tady.</p></div></div>
      <div className="narrow page">
        {!orders?.length && <p className="notice">Zatím tu nemáte žádnou zaplacenou objednávku. <Link href="/objednat">Objednat pohádku</Link></p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {orders?.map((o) => (
            <article key={o.id} style={{ background: '#fff', borderRadius: 12, padding: '22px 24px', boxShadow: '0 1px 0 rgba(0,0,0,.06)' }}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Pohádka z {drawingsLabel(o.drawings_count)}</h2>
              <p className="muted">Objednáno {dateFmt.format(new Date(o.paid_at || o.created_at))} · {VOICES[o.voice as keyof typeof VOICES] || o.voice} · {formatCzk(o.price_czk)} · č. {o.id.slice(0, 8)}</p>
              <p style={{ marginTop: 12, fontWeight: 700 }}>{STATUS[o.status] || o.status}</p>
              {o.story_parts?.[0] && <p className="muted" style={{ marginTop: 8 }}>„{o.story_parts[0].slice(0, 140)}{o.story_parts[0].length > 140 ? '…' : ''}“</p>}
              {READY.has(o.status) && <p style={{ marginTop: 16 }}><a className="btn btn-small" href={`/api/video/${o.id}`}>Stáhnout video</a></p>}
            </article>
          ))}
        </div>
        <form method="post" action="/odhlasit" style={{ marginTop: 40 }}><button type="submit" className="btn btn-ghost btn-small">Odhlásit</button></form>
      </div>
    </>
  );
}
