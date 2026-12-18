'use client';
import { useRef } from 'react';
import Link from 'next/link';

const LINKS = [['/#ukazka', 'Ukázka'], ['/#jak', 'Jak to funguje'], ['/#cenik', 'Ceník'], ['/#skolky', 'Pro školky'], ['/moje', 'Moje ožívánky']] as const;

export default function SiteNav() {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => { if (menu.current) menu.current.open = false; };
  return (
    <>
      <nav className="nav" aria-label="Hlavní menu">
        {LINKS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <Link href="/objednat" className="btn btn-small">Objednat</Link>
      </nav>
      <details className="menu" ref={menu} onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
        <summary>Menu</summary>
        <nav aria-label="Menu v mobilu">
          {LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
          <Link href="/objednat" onClick={close}>Objednat pohádku</Link>
        </nav>
      </details>
    </>
  );
}
