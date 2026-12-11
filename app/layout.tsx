import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Ožívánky – dětská kresba jako pohádka s vypravěčem',
  description: 'Z fotek dětských kreseb uděláme krátké video: postavičky se hýbou a český vypravěč čte pohádku. Kresba zůstane taková, jak ji dítě nakreslilo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <header className="header">
          <Link href="/" className="brand">Ožívánky</Link>
          <nav className="nav" aria-label="Hlavní menu">
            <Link href="/#ukazka">Ukázka</Link>
            <Link href="/#jak">Jak to funguje</Link>
            <Link href="/#cenik">Ceník</Link>
            <Link href="/#skolky">Pro školky</Link>
            <Link href="/objednat" className="btn btn-small">Objednat</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <span className="brand" style={{ fontSize: 18 }}>Ožívánky</span>
          <span>Provozuje {COMPANY.name}, IČO {COMPANY.ico}, {COMPANY.address}. {COMPANY.vat}</span>
          <span>{COMPANY.email}</span>
          <Link href="/obchodni-podminky">Obchodní podmínky</Link>
          <Link href="/ochrana-osobnich-udaju">Ochrana osobních údajů</Link>
        </footer>
      </body>
    </html>
  );
}
