import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import { BASE_PRICE_CZK, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, SECONDS_PER_DRAWING, DELIVERY_TEXT, priceFor, formatCzk } from '@/lib/config';

const rows = Array.from({ length: MAX_DRAWINGS - MIN_DRAWINGS + 1 }, (_, i) => MIN_DRAWINGS + i);

export default function Home() {
  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>Dětská kresba, která se rozhýbe a vypráví pohádku</h1>
          <p className="lead">Nahrajte fotky {MIN_DRAWINGS} až {MAX_DRAWINGS} kreseb a napište, co na nich je. Do 3 pracovních dnů dostanete video: postavičky skáčou, sluníčko se točí a český vypravěč čte pohádku, kterou si předem přečtete a upravíte.</p>
          <div className="row">
            <Link href="/objednat" className="btn">Objednat video</Link>
            <Link href="#jak" className="btn btn-ghost">Jak to funguje</Link>
          </div>
        </div>
        <div id="ukazka">
          <div className="placeholder">Ukázkové video připravujeme</div>
        </div>
      </section>

      <section className="section white">
        <div className="wrap">
          <h2>Co dostanete</h2>
          <div className="grid">
            <div className="card"><h3>Kresba zůstane dětská</h3><p>Nic nepřekreslujeme ani nevylepšujeme. Ve videu se hýbou přesně ty čáry, které dítě nakreslilo.</p></div>
            <div className="card"><h3>Pohádka podle vás</h3><p>Napíšete, kdo je na obrázcích a co dělají. Z toho vznikne pohádka, kterou si před zaplacením přečtete a můžete ji přepsat.</p></div>
            <div className="card"><h3>Vypravěč a hudba</h3><p>Pohádku čte český vypravěč, ženský nebo mužský hlas podle vašeho výběru. Pod ní hraje melodie hrací skříňky.</p></div>
            <div className="card"><h3>Video ke stažení</h3><p>Soubor MP4, který přehraje každý telefon i televize. Můžete ho poslat babičce nebo sdílet na sociálních sítích.</p></div>
          </div>
          <p style={{ margin: '26px 0 0', fontSize: 17 }}><strong>Navíc zdarma:</strong> když vám v hotovém videu bude něco vadit, jednu opravu uděláme bez příplatku.</p>
        </div>
      </section>

      <section id="jak" className="section soft">
        <div className="wrap">
          <h2>Jak to funguje</h2>
          <ol className="steps">
            <li><span className="num">1</span><strong>Nahrajte fotky kreseb</strong><span>{MIN_DRAWINGS} až {MAX_DRAWINGS} obrázků v pořadí, v jakém mají jít za sebou. Fotit shora, za denního světla, celý papír.</span></li>
            <li><span className="num">2</span><strong>Napište, o čem to je</strong><span>Kdo je na obrázcích a co dělají. Pohádka se napíše hned a vy ji můžete upravit.</span></li>
            <li><span className="num">3</span><strong>Vyberte hlas a zaplaťte</strong><span>Ženský nebo mužský vypravěč. Platba kartou online.</span></li>
            <li><span className="num">4</span><strong>Video {DELIVERY_TEXT}</strong><span>Pošleme vám ho e-mailem jako odkaz ke stažení.</span></li>
          </ol>
        </div>
      </section>

      <section id="cenik" className="section">
        <div className="wrap">
          <h2>Ceník</h2>
          <div className="price-box">
            <div style={{ flex: '1 1 320px' }}>
              <h3>Video z {MIN_DRAWINGS} kreseb</h3>
              <p style={{ margin: 0, fontSize: 17 }}>Pohádka s vypravěčem a hudbou, video kolem {MIN_DRAWINGS * SECONDS_PER_DRAWING} sekund. Každá další kresba přidá zhruba {SECONDS_PER_DRAWING} sekund.</p>
            </div>
            <div>
              <div className="price">{formatCzk(BASE_PRICE_CZK)}</div>
              <div className="muted" style={{ fontSize: 16, marginTop: 6 }}>každá další kresba +{formatCzk(EXTRA_PRICE_CZK)}</div>
            </div>
          </div>
          <div style={{ overflowX: 'auto', marginTop: 22 }}>
            <table className="table">
              <thead><tr><th>Počet kreseb</th><th>Délka videa</th><th>Cena</th></tr></thead>
              <tbody>
                {rows.map((n) => (
                  <tr key={n}><td>{n}</td><td>kolem {n * SECONDS_PER_DRAWING} s</td><td><strong>{formatCzk(priceFor(n))}</strong></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 16, margin: '16px 0 0' }}>Ceny jsou konečné, nejsme plátci DPH.</p>
          <div style={{ marginTop: 26 }}><Link href="/objednat" className="btn">Objednat video</Link></div>
        </div>
      </section>

      <section id="skolky" className="section white">
        <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <h2>Pro školky a školy</h2>
            <p style={{ marginTop: 0 }}>Pošlete kresby celé třídy na jedno téma, třeba „Moje rodina“ nebo „Zima“. Uděláme z nich videa pro rodiče i společný film třídy, který můžete pustit na besídce.</p>
            <p>Cenu připravíme podle počtu dětí a kreseb. Napište nám a ozveme se.</p>
          </div>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <InquiryForm />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="narrow faq">
          <h2 style={{ marginBottom: 6 }}>Časté otázky</h2>
          <div><strong>Proč nejméně {MIN_DRAWINGS} kresby?</strong><span>Z jednoho obrázku vznikne jen pár vteřin pohybu. Se třemi a více kresbami má pohádka začátek, děj a konec.</span></div>
          <div><strong>Co se na obrázku může hýbat?</strong><span>Postavy, zvířátka, sluníčko, mraky, auta nebo srdíčka. Domy, stromy a silnice zůstávají na místě.</span></div>
          <div><strong>Co když postavička nemá nohy?</strong><span>Postavy s rukama i nohama skáčou a mávají. Postavičku bez nohou necháme pohupovat, aby se kresba nedeformovala.</span></div>
          <div><strong>Stačí fotka z mobilu?</strong><span>Ano. Fotte shora za denního světla a dejte pozor, aby přes obrázek nepadal stín ruky nebo telefonu. Stín by byl vidět i ve videu.</span></div>
          <div><strong>Kdo píše pohádku?</strong><span>Pohádku napíše umělá inteligence podle toho, co vyplníte. Před zaplacením ji uvidíte celou a můžete ji libovolně přepsat.</span></div>
          <div><strong>Co se stane s fotkami kreseb?</strong><span>Použijeme je jen na výrobu vašeho videa. Ukázku na webu zveřejníme jen tehdy, když nám to v objednávce výslovně povolíte.</span></div>
        </div>
      </section>
    </>
  );
}
