import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY } from '@/lib/config';
import { CrayonFilter, Sun } from '@/components/Doodles';

export const metadata: Metadata = {
  title: 'Ožívánky – dětská kresba jako pohádka s vypravěčem',
  description: 'Z fotek tří až šesti dětských kreseb uděláme video: postavičky se rozhýbou přesně tak, jak je dítě nakreslilo, a vypravěč přečte pohádku o vaší rodině.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body>
        <CrayonFilter />
        <header className="header">
          <Link href="/" className="brand"><Sun />Ožívánky</Link>
          <nav className="nav" aria-label="Hlavní menu">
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
