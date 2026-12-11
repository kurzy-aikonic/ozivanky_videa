import Link from 'next/link';
import { DELIVERY_TEXT } from '@/lib/config';

export const metadata = { title: 'Děkujeme – Ožívánky' };

export default function Page() {
  return (
    <section className="section">
      <div className="narrow">
        <h1 style={{ fontSize: 44 }}>Děkujeme, objednávka je zaplacená</h1>
        <p className="lead">Video vám pošleme e-mailem {DELIVERY_TEXT}. Potvrzení o platbě vám přijde od platební brány Stripe.</p>
        <p>Kdyby něco nesedělo, odpovězte na e-mail s videem a domluvíme opravu.</p>
        <Link href="/" className="btn btn-ghost">Zpět na úvod</Link>
      </div>
    </section>
  );
}
