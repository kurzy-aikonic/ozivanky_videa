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
          <p className="lead" style={{ marginTop: 24 }}>Video vám pošleme e-mailem {DELIVERY_TEXT}. Potvrzení o platbě vám přijde od platební brány Stripe.</p>
          <p>Kdyby něco nesedělo, odpovězte na e-mail s&nbsp;videem a&nbsp;domluvíme opravu.</p>
          <Link href="/" className="btn btn-ghost">Zpět na úvod</Link>
        </div>
        <LiveDrawing name="vecer" alt="Kresba pastelkami: rodina v domečku s červenou střechou, kolem hvězdy a měsíc" sizes="(max-width: 900px) 94vw, 600px" />
      </div>
    </section>
  );
}
