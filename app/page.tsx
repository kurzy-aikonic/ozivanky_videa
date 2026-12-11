import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import { Sun, Star, Heart, Cloud, Arrow, Squiggle, Tape, Pencil, Book, Speaker, Gift, Camera } from '@/components/Doodles';
import { BASE_PRICE_CZK, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, SECONDS_PER_DRAWING, priceFor, formatCzk, XMAS_ORDER_BY, XMAS_TEXT } from '@/lib/config';

export const revalidate = 3600;
const rows = Array.from({ length: MAX_DRAWINGS - MIN_DRAWINGS + 1 }, (_, i) => MIN_DRAWINGS + i);

export default function Home() {
  const xmas = Date.now() < XMAS_ORDER_BY.getTime();
  return (
    <>
      <section className="wrap hero">
        <div style={{ position: 'relative' }}>
          <p className="hand" style={{ fontSize: 28, color: 'var(--orange)', margin: '0 0 6px' }}>z papíru na obrazovku</p>
          <h1>Obrázek z&nbsp;lednice, který se <span className="underline">rozhýbe<Squiggle /></span> a&nbsp;vypráví</h1>
          <p className="lead">Pošlete nám fotky {MIN_DRAWINGS} až {MAX_DRAWINGS} kreseb vašeho dítěte. Postavičky se v nich rozhýbou přesně tak, jak je nakreslilo, a vypravěč k nim přečte pohádku o vaší rodině – se jmény, která znáte jen vy.</p>
          <div className="row">
            <Link href="/objednat" className="btn">Objednat pohádku</Link>
            <Link href="#jak" className="btn btn-ghost">Jak to funguje</Link>
          </div>
        </div>
        <div>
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
            <p><strong>Pod stromeček:</strong> objednávky do {XMAS_TEXT.orderBy} vám pošleme nejpozději do {XMAS_TEXT.deliverBy}. Video se dá pustit babičce na televizi nebo poslat dědovi do telefonu.</p>
          </div>
        </section>
      )}

      <section className="section band">
        <Cloud className="deco" style={{ width: 130, top: 40, right: '6%' }} />
        <div className="wrap">
          <h2>Co se stane s&nbsp;kresbou</h2>
          <p className="muted" style={{ margin: '0 0 40px', maxWidth: 640 }}>Nic nepřekreslujeme a nic nevylepšujeme. Ve videu je pořád ta kresba, kterou máte doma na papíře.</p>
          <div className="features">
            <div className="feature"><Pencil /><h3>Čáry zůstanou dětské</h3><p>Hýbe se přesně ta ruka, co vyrůstá z hlavy, a sluníčko s paprsky jen na jednu stranu.</p></div>
            <div className="feature"><Book /><h3>Pohádka o vaší rodině</h3><p>Napíšete, kdo je na obrázcích – mamka, děda, pes Rex. Pohádka je zavolá jménem a vy si ji přečtete dřív, než zaplatíte.</p></div>
            <div className="feature"><Speaker /><h3>Hlas a hudba</h3><p>Pohádku čte český vypravěč, ženský nebo mužský hlas. Pod ní tiše hraje hrací skříňka.</p></div>
            <div className="feature"><Heart /><h3>Video na památku</h3><p>Soubor MP4, který přehraje telefon, počítač i televize. Pošlete ho rodině nebo si ho schovejte.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Tři obrázky, jeden příběh</h2>
          <p className="muted" style={{ margin: '0 0 40px', maxWidth: 640 }}>Z jedné kresby je jen pár vteřin pohybu. Proto chceme aspoň tři: pohádka pak má začátek, prostředek a konec.</p>
          <div className="story">
            <div className="frame"><span className="num">1.</span><h3>Ráno doma</h3><p>Celá rodina pod sluníčkem. Vypravěč představí, kdo je kdo.</p></div>
            <div className="frame"><span className="num">2.</span><h3>Výlet ven</h3><p>Po silnici jezdí auta, v trávě skáče kočka. Tady se děje to hlavní.</p></div>
            <div className="frame"><span className="num">3.</span><h3>Večer</h3><p>Všichni doma, nad střechou hvězdy. Pohádka klidně skončí.</p></div>
          </div>
          <p className="hand" style={{ fontSize: 24, margin: '26px 0 0', color: 'var(--muted)' }}>…nebo cokoli, co vaše dítě nakreslilo. Pořadí obrázků určujete vy.</p>
        </div>
      </section>

      <section id="jak" className="section sky">
        <Star className="deco" style={{ width: 46, top: 50, right: '10%' }} />
        <Star className="deco" style={{ width: 30, top: 110, right: '16%' }} />
        <div className="wrap">
          <h2 style={{ marginBottom: 40 }}>Jak to funguje</h2>
          <ol className="steps">
            <li><span className="num">1</span><strong>Vyfoťte kresby</strong><span>Mobilem, shora, za denního světla. Celý papír, bez stínu ruky.</span></li>
            <li><span className="num">2</span><strong>Napište, kdo je na nich</strong><span>Pár vět stačí. Pohádka se napíše hned a můžete ji přepsat, jak chcete.</span></li>
            <li><span className="num">3</span><strong>Vyberte hlas a zaplaťte</strong><span>Ženský nebo mužský vypravěč, platba kartou.</span></li>
            <li><span className="num">4</span><strong>Do 3 pracovních dnů</strong><span>Video vám přijde e-mailem jako odkaz ke stažení.</span></li>
          </ol>
        </div>
      </section>

      <section id="cenik" className="section">
        <div className="wrap">
          <h2 style={{ marginBottom: 30 }}>Kolik to stojí</h2>
          <div className="price-card">
            <Sun className="deco" style={{ width: 70, top: -34, right: 26 }} />
            <div style={{ flex: '1 1 340px' }}>
              <h3>Pohádka ze {MIN_DRAWINGS} kreseb</h3>
              <p style={{ margin: 0, fontSize: 17 }}>Vypravěč, hudba a video kolem {MIN_DRAWINGS * SECONDS_PER_DRAWING} sekund. Každá další kresba přidá zhruba {SECONDS_PER_DRAWING} sekund. Když vám v hotovém videu bude něco vadit, jednu opravu uděláme zdarma.</p>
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
          <blockquote className="hand">Panáček s&nbsp;rukama rovnou z&nbsp;hlavy. Pes větší než dům. Takhle kreslí jen pár let.</blockquote>
          <div>
            <p style={{ marginTop: 0 }}>Kresby se z lednice časem stěhují do šuplíku a pak do krabice. Papír vydrží, ale nikdo si už nepamatuje, že ten modrý flek je děda a ta čárka kočka Micka.</p>
            <p style={{ marginBottom: 0 }}>Video si to zapamatuje za vás: jména, příběh i to, jak vaše dítě kreslilo, když mu bylo pět.</p>
          </div>
        </div>
      </section>

      <section id="skolky" className="section">
        <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <h2>Pro školky a&nbsp;školy</h2>
            <p style={{ marginTop: 0 }}>Celá třída nakreslí obrázky na jedno téma, třeba „Moje rodina“ nebo „Zima“. Uděláme z nich video pro každou rodinu a jeden společný film na besídku.</p>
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
    </>
  );
}
