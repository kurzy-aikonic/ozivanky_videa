import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import { Heart, Arrow, Tape, Pencil, Book, Speaker, Gift, Camera } from '@/components/Doodles';
import { BASE_PRICE_CZK, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, SECONDS_PER_DRAWING, priceFor, formatCzk, XMAS_ORDER_BY, XMAS_TEXT } from '@/lib/config';

export const revalidate = 3600;
const rows = Array.from({ length: MAX_DRAWINGS - MIN_DRAWINGS + 1 }, (_, i) => MIN_DRAWINGS + i);

export default function Home() {
  const xmas = Date.now() < XMAS_ORDER_BY.getTime();
  return (
    <>
      <section className="wrap hero">
        <div className="hero-text">
          <h1>Kresby vašeho dítěte jako animovaná pohádka s&nbsp;vypravěčem</h1>
          <p className="lead">Nahrajete fotky {MIN_DRAWINGS}–{MAX_DRAWINGS} kreseb a napíšete, kdo je na nich. Do 3 pracovních dnů dostanete video: postavy z kreseb se hýbou a vypravěč čte pohádku s jejich jmény.</p>
          <div className="row">
            <Link href="/objednat" className="btn">Objednat od {formatCzk(BASE_PRICE_CZK)}</Link>
            <Link href="#jak" className="btn btn-ghost">Jak to funguje</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="beforeafter">
            <div className="sheet left">
              <Tape className="tape" />
              <div className="slot"><span className="hand label">kresba<br />na papíře</span><span className="muted" style={{ fontSize: 14 }}>ukázka brzy</span></div>
            </div>
            <Arrow className="ba-arrow" />
            <div className="sheet right">
              <div className="slot"><span className="hand label" style={{ color: '#F5EBD3' }}>a tady<br />ožije</span><span style={{ fontSize: 14, color: '#B9C2D8' }}>video brzy</span></div>
            </div>
          </div>
          <div className="ba-caption hand"><span>předtím</span><span>potom</span></div>
        </div>
      </section>

      {xmas && (
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <div className="xmas">
            <Gift />
            <p><strong>Vánoce:</strong> když objednáte do {XMAS_TEXT.orderBy}, video vám pošleme nejpozději do {XMAS_TEXT.deliverBy}.</p>
          </div>
        </section>
      )}

      <section className="section band">
                <div className="wrap">
          <h2>Co dostanete</h2>
          <div className="features" style={{ marginTop: 34 }}>
            <div className="feature"><Pencil /><h3>Původní kresby</h3><p>Kresby nepřekreslujeme. Ve videu se hýbou čáry z vaší fotky, tak jak je dítě nakreslilo.</p></div>
            <div className="feature"><Book /><h3>Pohádku se jmény</h3><p>Text napíše AI z toho, co vyplníte. Před zaplacením ho uvidíte celý a můžete ho přepsat.</p></div>
            <div className="feature"><Speaker /><h3>Českého vypravěče</h3><p>Vyberete ženský, nebo mužský hlas. Pod vyprávěním hraje tichá hudba.</p></div>
            <div className="feature"><Heart /><h3>Video MP4</h3><p>Přehrajete ho na telefonu, počítači i televizi a můžete ho komukoli poslat.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Proč nejméně 3 kresby</h2>
          <p className="muted" style={{ margin: '0 0 40px', maxWidth: 640 }}>Jedna kresba vydá zhruba na {SECONDS_PER_DRAWING} sekund. Ze tří a více kreseb už se dá vyprávět děj se začátkem a koncem, například takhle:</p>
          <div className="story">
            <div className="frame"><span className="num">1.</span><h3>Ráno doma</h3><p>Rodina pod sluníčkem. Vypravěč řekne, kdo je kdo.</p></div>
            <div className="frame"><span className="num">2.</span><h3>Výlet ven</h3><p>Po silnici jezdí auta, v trávě skáče kočka.</p></div>
            <div className="frame"><span className="num">3.</span><h3>Večer</h3><p>Všichni zase doma, nad střechou hvězdy.</p></div>
          </div>
          <p className="muted" style={{ fontSize: 17, margin: '26px 0 0' }}>Témata i pořadí kreseb určujete vy.</p>
        </div>
      </section>

      <section id="jak" className="section sky">
                <div className="wrap">
          <h2 style={{ marginBottom: 40 }}>Jak to funguje</h2>
          <ol className="steps">
            <li><span className="num">1</span><strong>Vyfoťte kresby</strong><span>Mobilem, shora, za denního světla. Celý papír, bez stínu ruky.</span></li>
            <li><span className="num">2</span><strong>Napište, kdo je na nich</strong><span>Jména a pár slov ke každé kresbě. Text pohádky se napíše hned a můžete ho upravit.</span></li>
            <li><span className="num">3</span><strong>Vyberte hlas a zaplaťte</strong><span>Ženský nebo mužský vypravěč, platba kartou.</span></li>
            <li><span className="num">4</span><strong>Do 3 pracovních dnů</strong><span>Video vám přijde e-mailem jako odkaz ke stažení.</span></li>
          </ol>
        </div>
      </section>

      <section id="cenik" className="section">
        <div className="wrap">
          <h2 style={{ marginBottom: 30 }}>Cena</h2>
          <div className="price-card">
                        <div style={{ flex: '1 1 340px' }}>
              <h3>Pohádka ze {MIN_DRAWINGS} kreseb</h3>
              <p style={{ margin: 0, fontSize: 17 }}>Video kolem {MIN_DRAWINGS * SECONDS_PER_DRAWING} sekund s vypravěčem a hudbou. Každá další kresba přidá zhruba {SECONDS_PER_DRAWING} sekund. Jedna oprava hotového videa je v ceně.</p>
            </div>
            <div>
              <div className="price">{formatCzk(BASE_PRICE_CZK)}</div>
              <div className="muted" style={{ fontSize: 16, marginTop: 8 }}>každá další kresba +{formatCzk(EXTRA_PRICE_CZK)}</div>
            </div>
          </div>
          <div style={{ overflowX: 'auto', marginTop: 26 }}>
            <table className="table">
              <thead><tr><th>Kresby</th><th>Délka videa</th><th>Cena</th></tr></thead>
              <tbody>{rows.map((n) => <tr key={n}><td>{n}</td><td>kolem {n * SECONDS_PER_DRAWING} s</td><td><strong>{formatCzk(priceFor(n))}</strong></td></tr>)}</tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 15, margin: '14px 0 0' }}>Ceny jsou konečné, nejsme plátci DPH.</p>
          <div style={{ marginTop: 28 }}><Link href="/objednat" className="btn">Objednat pohádku</Link></div>
        </div>
      </section>

      <section className="section band">
        <div className="wrap memory">
          <h2 style={{ margin: 0 }}>Na památku</h2>
          <div>
            <p style={{ marginTop: 0 }}>Papír se časem pomačká nebo ztratí a za pár let si nikdo nevzpomene, kdo je na kresbě kdo.</p>
            <p style={{ marginBottom: 0 }}>Ve videu zůstanou kresby i jména, která jim dítě dalo. Uložíte si ho do telefonu nebo na disk.</p>
          </div>
        </div>
      </section>

      <section id="skolky" className="section">
        <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <h2>Pro školky a&nbsp;školy</h2>
            <p style={{ marginTop: 0 }}>Děti z jedné třídy nakreslí obrázky na stejné téma, třeba „Moje rodina“. Uděláme z nich video pro každou rodinu a jeden společný film na besídku.</p>
            <p>Cenu připravíme podle počtu dětí. Napište nám a ozveme se.</p>
            <Camera style={{ width: 64, height: 64, marginTop: 10 }} />
          </div>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}><InquiryForm /></div>
        </div>
      </section>

      <section className="section band">
        <div className="narrow">
          <h2 style={{ marginBottom: 24 }}>Na co se rodiče ptají</h2>
          <div className="faq">
            <details><summary>Musí to být nejméně {MIN_DRAWINGS} kresby?</summary><p>Ano. Z jedné kresby vznikne jen pár vteřin pohybu, příběh potřebuje aspoň tři obrázky. Nejvíc jich do jednoho videa dáme {MAX_DRAWINGS}.</p></details>
            <details><summary>Co se na obrázku může hýbat?</summary><p>Postavy, zvířata, sluníčko, mraky, auta, srdíčka. Domy, stromy a silnice zůstávají na místě.</p></details>
            <details><summary>Moje dítě kreslí postavičky bez nohou. Vadí to?</summary><p>Nevadí. Postavy s rukama i nohama skáčou a mávají, postavičky bez nohou se pohupují. Kresbu kvůli pohybu nedeformujeme.</p></details>
            <details><summary>Stačí fotka z mobilu?</summary><p>Ano. Foťte shora za denního světla a hlídejte, aby přes obrázek nepadal stín ruky nebo telefonu. Stín by byl vidět i ve videu.</p></details>
            <details><summary>Kdo píše pohádku?</summary><p>Návrh napíše umělá inteligence podle toho, co o kresbách napíšete. Před zaplacením ho uvidíte celý a můžete ho libovolně přepsat.</p></details>
            <details><summary>Co se stane s fotkami kreseb?</summary><p>Použijeme je jen na výrobu vašeho videa a 90 dní po dodání je smažeme. Jako ukázku na webu je zveřejníme jen tehdy, když nám to výslovně povolíte.</p></details>
          </div>
        </div>
      </section>
      <div className="mobile-cta">
        <span style={{ fontWeight: 800 }}>od {formatCzk(BASE_PRICE_CZK)}</span>
        <Link href="/objednat" className="btn">Objednat</Link>
      </div>
      <div style={{ height: 70 }} className="mobile-cta-spacer" />
    </>
  );
}
