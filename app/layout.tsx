import '@fontsource-variable/fraunces/soft.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { COMPANY, SITE_URL } from '@/lib/config';
import SiteNav from '@/components/SiteNav';

const description = 'Z fotek 3 až 6 dětských kreseb vyrobíme video. Postavy z kreseb se hýbou a vypravěč čte pohádku s jejich jmény. Od 249 Kč, do 3 pracovních dnů.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Ožívánky – dětské kresby jako animovaná pohádka', template: '%s – Ožívánky' },
  description,
  openGraph: { type: 'website', locale: 'cs_CZ', siteName: 'Ožívánky', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Ožívánky: dětské kresby jako animovaná pohádka s vypravěčem' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#FFCB2E' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body>
        <a className="skip" href="#obsah">Přejít na obsah</a>
        <header className="header">
          <div className="wrap header-in">
            <Link href="/" className="brand"><Image src="/kresby/slunicko.webp" alt="" width={240} height={243} sizes="48px" loading="eager" />Ožívánky</Link>
            <SiteNav />
          </div>
        </header>
        <main id="obsah">{children}</main>
        <footer className="footer">
          <div className="wrap footer-in">
            <span className="brand">Ožívánky</span>
            <p>Provozuje {COMPANY.name}<br />IČO {COMPANY.ico}, {COMPANY.address}<br />{COMPANY.vat}</p>
            <ul>
              {COMPANY.email && <li><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>}
              <li><Link href="/moje">Moje ožívánky</Link></li>
              <li><Link href="/obchodni-podminky">Obchodní podmínky</Link></li>
              <li><Link href="/ochrana-osobnich-udaju">Ochrana osobních údajů</Link></li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
