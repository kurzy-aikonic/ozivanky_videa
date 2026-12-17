import Link from 'next/link';
import LiveDrawing from '@/components/LiveDrawing';

export const metadata = { title: 'Stránka nenalezena', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="hero">
      <div className="wrap end">
        <div>
          <h1>Tahle stránka tu není</h1>
          <p className="lead" style={{ margin: '24px 0 28px' }}>Odkaz je nejspíš starý nebo v&nbsp;něm chybí písmeno.</p>
          <Link href="/" className="btn">Přejít na úvod</Link>
        </div>
        <LiveDrawing name="vylet" alt="Kresba pastelkami: červené a modré auto na silnici, nad ní oranžová kočka a strom s jablky" sizes="(max-width: 900px) 94vw, 600px" />
      </div>
    </section>
  );
}
