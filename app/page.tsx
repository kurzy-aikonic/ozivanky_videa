import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import LiveDrawing from '@/components/LiveDrawing';
import { BASE_PRICE_CZK, COMPANY, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, SECONDS_PER_DRAWING, SITE_URL, priceFor, formatCzk, drawingsLabel, XMAS_ORDER_BY, XMAS_TEXT } from '@/lib/config';

export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: '/' } };

const rows = Array.from({ length: MAX_DRAWINGS - MIN_DRAWINGS + 1 }, (_, i) => MIN_DRAWINGS + i);

const CHAPTERS = [
  { id: 'rano', title: 'Ráno doma', text: 'Rodina pod sluníčkem. Vypravěč řekne, kdo je kdo.', alt: 'Kresba pastelkami: maminka, holčička a tatínek na louce, nad nimi sluníčko, srdíčko a mrak' },
  { id: 'vylet', title: 'Výlet ven', text: 'Po silnici jezdí auta, v trávě skáče kočka.', alt: 'Kresba pastelkami: červené a modré auto na silnici, nad ní oranžová kočka a strom s jablky' },
  { id: 'vecer', title: 'Večer', text: 'Všichni zase doma, nad střechou hvězdy.', alt: 'Kresba pastelkami: rodina v domečku s červenou střechou, kolem hvězdy a měsíc' },
];

const jsonLd = {
  '@context': 'https://schema.org', '@type': 'Service', name: 'Ožívánky – animovaná pohádka z dětských kreseb', serviceType: 'Výroba videa z dětských kreseb', url: SITE_URL,
  provider: { '@type': 'Organization', name: COMPANY.name, identifier: COMPANY.ico },
  offers: { '@type': 'AggregateOffer', priceCurrency: 'CZK', lowPrice: BASE_PRICE_CZK, highPrice: priceFor(MAX_DRAWINGS) },
};

export default function Home() {
  const xmas = Date.now() < XMAS_ORDER_BY.getTime();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero">
        <div className="wrap hero-in">
          <h1>Kresby vašeho dítěte jako animovaná pohádka s&nbsp;vypravěčem</h1>
          <div className="hero-sheet">
            <LiveDrawing name="uvod" alt="Kresba pastelkami: domeček, holčička s culíky a oranžová kočka na louce, nad nimi sluníčko, srdíčko a mrak" sizes="(max-width: 900px) 94vw, 720px" priority toggle />
            <p className="note">Kresby na webu jsme připravili jako ukázku. Přehrává se bez zvuku.</p>
          </div>
          <div className="hero-text">
            <p className="lead">Nahrajete fotky {MIN_DRAWINGS}–{MAX_DRAWINGS} kreseb a&nbsp;napíšete, kdo je na nich. Do 3&nbsp;pracovních dnů dostanete video: postavy z&nbsp;kreseb se hýbou a&nbsp;vypravěč čte pohádku s&nbsp;jejich jmény.</p>
            <div className="row">
              <Link href="/objednat" className="btn">Objednat od {formatCzk(BASE_PRICE_CZK)}</Link>
              <a href="#jak" className="btn-line">Jak to funguje</a>
            </div>
          </div>
        </div>
      </section>

      {xmas && (
        <section className="xmas" aria-label="Dodání do Vánoc">
          <div className="wrap"><Image src="/kresby/hvezda.webp" alt="" width={160} height={150} sizes="44px" /><p><strong>Vánoce:</strong> když objednáte do {XMAS_TEXT.orderBy}, video vám pošleme nejpozději do {XMAS_TEXT.deliverBy}.</p></div>
        </section>
      )}

      <section id="ukazka" className="section intro">
        <div className="wrap">
          <h2>Proč nejméně 3&nbsp;kresby</h2>
          <p>Jedna kresba vydá zhruba na {SECONDS_PER_DRAWING}&nbsp;sekund. Ze tří a&nbsp;více kreseb už se dá vyprávět děj se začátkem a&nbsp;koncem, například takhle:</p>
        </div>
      </section>
      <div className="chapters">
        {CHAPTERS.map((c, i) => (
          <section key={c.id} className={`chapter ${c.id}`} aria-labelledby={`k-${c.id}`}>
            <div className="wrap chapter-in">
              <div className="chapter-text">
                <span className="chapter-num" aria-hidden="true">{i + 1}</span>
                <h3 id={`k-${c.id}`}>{c.title}</h3>
                <p>{c.text}</p>
                {i === 2 && <p>Témata i&nbsp;pořadí kreseb určujete vy.</p>}
              </div>
              <LiveDrawing name={c.id} alt={c.alt} sizes="(max-width: 900px) 94vw, 760px" />
            </div>
          </section>
        ))}
      </div>

      <section className="section">
        <div className="wrap split">
          <h2>Co dostanete</h2>
          <dl className="rows">
            <div><dt>Původní kresby</dt><dd>Kresby nepřekreslujeme. Ve videu se hýbou čáry z&nbsp;vaší fotky, tak jak je dítě nakreslilo.</dd></div>
            <div><dt>Pohádku se jmény</dt><dd>Text napíše AI z&nbsp;toho, co vyplníte. Před zaplacením ho uvidíte celý a&nbsp;můžete ho přepsat.</dd></div>
            <div><dt>Českého vypravěče</dt><dd>Vyberete ženský, nebo mužský hlas. Pod vyprávěním hraje tichá hudba.</dd></div>
            <div><dt>Video MP4</dt><dd>Přehrajete ho na telefonu, počítači i&nbsp;televizi a&nbsp;můžete ho komukoli poslat.</dd></div>
          </dl>
        </div>
      </section>

      <section className="memory">
        <div className="wrap memory-in">
          <Image src="/kresby/kocka.webp" alt="" width={460} height={282} sizes="(max-width: 900px) 200px, 360px" />
          <div>
            <h2>Na památku</h2>
            <p className="big">Papír se časem pomačká nebo ztratí a&nbsp;za pár let si nikdo nevzpomene, kdo je na kresbě kdo.</p>
            <p>Ve videu zůstanou kresby i&nbsp;jména, která jim dítě dalo. Uložíte si ho do telefonu nebo na disk.</p>
          </div>
        </div>
      </section>

      <section id="jak" className="section">
        <div className="wrap">
          <h2>Jak to funguje</h2>
          <div className="road" aria-hidden="true"><Image src="/kresby/auto.webp" alt="" width={420} height={241} sizes="150px" /></div>
          <ol className="steps">
            <li><h3>Vyfoťte kresby</h3><p>Mobilem, shora, za denního světla. Celý papír, bez stínu ruky.</p></li>
            <li><h3>Napište, kdo je na nich</h3><p>Jména a&nbsp;pár slov ke každé kresbě. Text pohádky se napíše hned a&nbsp;můžete ho upravit.</p></li>
            <li><h3>Vyberte hlas a&nbsp;zaplaťte</h3><p>Ženský nebo mužský vypravěč, platba kartou.</p></li>
            <li><h3>Do 3&nbsp;pracovních dnů</h3><p>Až bude video hotové, pošleme vám e-mail a stáhnete si ho ve svém účtu.</p></li>
          </ol>
        </div>
      </section>

      <section id="cenik" className="section price">
        <div className="wrap split">
          <div>
            <h2>Cena</h2>
            <p>V&nbsp;ceně je pohádka, kterou si před zaplacením upravíte, vypravěč, hudba a&nbsp;jedna oprava hotového videa.</p>
            <p>Základ jsou {drawingsLabel(MIN_DRAWINGS)}, každá další stojí {formatCzk(EXTRA_PRICE_CZK)} a&nbsp;přidá zhruba {SECONDS_PER_DRAWING}&nbsp;sekund.</p>
          </div>
          <div>
            <table className="prices">
              <thead><tr><th scope="col">Kresby</th><th scope="col">Délka videa</th><th scope="col">Cena</th></tr></thead>
              <tbody>{rows.map((n) => <tr key={n}><th scope="row">{drawingsLabel(n)}</th><td>kolem {n * SECONDS_PER_DRAWING}&nbsp;s</td><td>{formatCzk(priceFor(n))}</td></tr>)}</tbody>
            </table>
            <div className="row price-cta"><Link href="/objednat" className="btn">Objednat pohádku</Link><span>Ceny jsou konečné, nejsme plátci DPH.</span></div>
          </div>
        </div>
      </section>

      <section id="skolky" className="section school">
        <div className="wrap split">
          <div>
            <h2>Pro školky a&nbsp;školy</h2>
            <p>Děti z&nbsp;jedné třídy nakreslí obrázky na stejné téma, třeba „Moje rodina“. Uděláme z&nbsp;nich video pro každou rodinu a&nbsp;jeden společný film na besídku.</p>
            <p>Cenu připravíme podle počtu dětí. Napište nám a&nbsp;ozveme se.</p>
          </div>
          <InquiryForm />
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <h2>Na co se rodiče ptají</h2>
          <div className="faq">
            <details><summary>Musí to být nejméně {drawingsLabel(MIN_DRAWINGS)}?</summary><p>Ano. Z&nbsp;jedné kresby vznikne jen pár vteřin pohybu, příběh potřebuje aspoň tři obrázky. Nejvíc jich do jednoho videa dáme {MAX_DRAWINGS}.</p></details>
            <details><summary>Co se na obrázku může hýbat?</summary><p>Postavy, zvířata, sluníčko, mraky, auta, srdíčka. Domy, stromy a&nbsp;silnice zůstávají na místě.</p></details>
            <details><summary>Moje dítě kreslí postavičky bez nohou. Vadí to?</summary><p>Nevadí. Postavy s&nbsp;rukama i&nbsp;nohama skáčou a&nbsp;mávají, postavičky bez nohou se pohupují. Kresbu kvůli pohybu nedeformujeme.</p></details>
            <details><summary>Stačí fotka z&nbsp;mobilu?</summary><p>Ano. Foťte shora za denního světla a&nbsp;hlídejte, aby přes obrázek nepadal stín ruky nebo telefonu. Stín by byl vidět i&nbsp;ve videu.</p></details>
            <details><summary>Kdo píše pohádku?</summary><p>Návrh napíše umělá inteligence podle toho, co o&nbsp;kresbách napíšete. Před zaplacením ho uvidíte celý a&nbsp;můžete ho libovolně přepsat.</p></details>
            <details><summary>Co se stane s&nbsp;fotkami kreseb?</summary><p>Použijeme je jen na výrobu vašeho videa a&nbsp;90&nbsp;dní po dodání je smažeme. Jako ukázku na webu je zveřejníme jen tehdy, když nám to výslovně povolíte.</p></details>
          </div>
        </div>
      </section>

      <div className="mobile-cta"><span>od {formatCzk(BASE_PRICE_CZK)}</span><Link href="/objednat" className="btn">Objednat</Link></div>
    </>
  );
}
