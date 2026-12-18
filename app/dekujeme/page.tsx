import Link from 'next/link';
import LiveDrawing from '@/components/LiveDrawing';
import { DELIVERY_TEXT } from '@/lib/config';

export const metadata = { title: 'Děkujeme', robots: { index: false } };

export default function Page() {
  return (
    <section className="hero">
      <div className="wrap end">
        <div>
          <h1>Děkujeme, objednávka je zaplacená</h1>
          <p className="lead" style={{ marginTop: 24 }}>Video vyrobíme {DELIVERY_TEXT}. Protože to chvíli trvá, založili jsme vám k objednávce účet na e-mail, který jste zadali. V něm uvidíte, jak výroba pokračuje, a až bude video hotové, stáhnete si ho tam. Dáme vám vědět e-mailem.</p>
          <p>Do účtu se přihlásíte bez hesla, odkazem z e-mailu. Potvrzení objednávky už máte ve schránce, potvrzení o platbě přijde od platební brány Stripe.</p>
          <div className="row"><Link href="/moje" className="btn">Moje ožívánky</Link><Link href="/" className="btn btn-ghost">Zpět na úvod</Link></div>
        </div>
        <LiveDrawing name="vecer" alt="Kresba pastelkami: rodina v domečku s červenou střechou, kolem hvězdy a měsíc" sizes="(max-width: 900px) 94vw, 600px" />
      </div>
    </section>
  );
}
