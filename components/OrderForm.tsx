'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { MIN_DRAWINGS, MAX_DRAWINGS, WORDS_PER_DRAWING, SECONDS_PER_DRAWING, priceFor, formatCzk, drawingsLabel, VOICES, Voice } from '@/lib/config';

const STEPS = ['Kresby', 'Pohádka', 'Hlas', 'Kontakt a platba'];

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

type Drawing = { id: string; file: File; url: string; rot: number };

// Zmenší fotku na rozumnou velikost a převede ji na JPEG (zvládne i HEIC z iPhonu v Safari).
async function toJpeg(file: File, rot = 0, maxSide = 3000): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) throw new Error('Tento obrázek se nedá načíst. Zkuste fotku ve formátu JPG nebo PNG.');
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const side = rot % 180 !== 0;
  const c = document.createElement('canvas');
  c.width = side ? h : w; c.height = side ? w : h;
  const g = c.getContext('2d')!;
  g.translate(c.width / 2, c.height / 2); g.rotate((rot * Math.PI) / 180);
  g.drawImage(bmp, -w / 2, -h / 2, w, h);
  return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Převod obrázku selhal.'))), 'image/jpeg', 0.9));
}
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export default function OrderForm({ cancelled }: { cancelled: boolean }) {
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [characters, setCharacters] = useState('');
  const [brief, setBrief] = useState('');
  const [parts, setParts] = useState<string[]>([]);
  const [voice, setVoice] = useState<Voice | ''>('');
  const [playing, setPlaying] = useState<Voice | ''>('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  function playSample(v: Voice) {
    const cur = audioRef.current;
    if (cur) { cur.pause(); audioRef.current = null; }
    if (playing === v) { setPlaying(''); return; }
    const a = new Audio(`/hlasy/${v}.mp3`);
    a.onended = () => { setPlaying(''); audioRef.current = null; };
    a.onerror = () => { setPlaying(''); audioRef.current = null; };
    audioRef.current = a; setPlaying(v);
    a.play().catch(() => { setPlaying(''); audioRef.current = null; });
  }
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [terms, setTerms] = useState(false);
  const [showcase, setShowcase] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState<'' | 'story' | 'pay'>('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [step, setStep] = useState(0);
  // ukázka hlasu se zastaví při přechodu na jiný krok i při odchodu ze stránky
  useEffect(() => {
    audioRef.current?.pause(); audioRef.current = null; setPlaying('');
  }, [step]);
  useEffect(() => () => { audioRef.current?.pause(); audioRef.current = null; }, []);
  const [tried, setTried] = useState(false);
  const top = useRef<HTMLOListElement>(null);

  const n = drawings.length;
  const okCount = n >= MIN_DRAWINGS && n <= MAX_DRAWINGS;
  const price = priceFor(Math.max(n, MIN_DRAWINGS));
  useEffect(() => () => drawings.forEach((d) => URL.revokeObjectURL(d.url)), []); // eslint-disable-line
  useEffect(() => { setParts((p) => (p.length ? Array.from({ length: n }, (_, i) => p[i] || '') : p)); }, [n]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    setError('');
    const room = MAX_DRAWINGS - drawings.length;
    const files = Array.from(list).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (files.length > room) setError(`Do jednoho videa se vejde nejvýš ${MAX_DRAWINGS} kreseb.`);
    const add = files.slice(0, Math.max(room, 0)).map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), rot: 0 }));
    setDrawings((d) => [...d, ...add]);
  }
  function move(i: number, dir: -1 | 1) {
    setDrawings((d) => { const a = [...d]; const j = i + dir; if (j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j], a[i]]; return a; });
    setParts((p) => { if (!p.length) return p; const a = [...p]; const j = i + dir; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return a; });
  }
  function rotate(i: number) {
    setDrawings((d) => d.map((x, k) => (k === i ? { ...x, rot: (x.rot + 90) % 360 } : x)));
  }
  function remove(i: number) {
    setDrawings((d) => { URL.revokeObjectURL(d[i].url); return d.filter((_, k) => k !== i); });
    setParts((p) => p.filter((_, k) => k !== i));
  }

  async function writeStory() {
    setError('');
    if (!okCount) { setError(`Nejdřív nahrajte ${MIN_DRAWINGS} až ${MAX_DRAWINGS} kreseb.`); return; }
    if (brief.trim().length < 10) { setError('Napište pár vět o tom, co je na obrázcích.'); return; }
    setBusy('story');
    const res = await fetch('/api/story', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ count: n, brief, characters }) }).catch(() => null);
    const j = await res?.json().catch(() => null);
    setBusy('');
    if (!res?.ok) { setError(j?.error || 'Pohádku se nepodařilo napsat.'); if (!parts.length) setParts(Array(n).fill('')); return; }
    setParts(j.parts);
  }

  const missing = useMemo(() => {
    const m: string[] = [];
    if (!okCount) m.push(`${MIN_DRAWINGS} až ${MAX_DRAWINGS} kreseb`);
    if (parts.length !== n || parts.some((p) => p.trim().length < 3)) m.push('text pohádky ke každé kresbě');
    if (!voice) m.push('hlas vypravěče');
    if (!name.trim()) m.push('jméno');
    if (!/^\S+@\S+\.\S+$/.test(email)) m.push('e-mail');
    if (!adult) m.push('potvrzení, že je vám 18 let');
    if (!terms) m.push('souhlas s podmínkami');
    return m;
  }, [okCount, parts, n, voice, name, email, terms, adult]);

  async function pay() {
    setTried(true);
    if (missing.length) {
      setError('Ještě chybí: ' + missing.join(', ') + '.');
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
      return;
    }
    setError(''); setBusy('pay');
    try {
      setProgress('Připravuji nahrání kreseb…');
      const up = await fetch('/api/upload', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ count: n }) });
      const uj = await up.json();
      if (!up.ok) throw new Error(uj.error);
      for (let i = 0; i < n; i++) {
        setProgress(`Nahrávám kresbu ${i + 1} z ${n}…`);
        const blob = await toJpeg(drawings[i].file, drawings[i].rot);
        const r = await fetch(uj.uploads[i].url, { method: 'PUT', headers: { 'content-type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
        if (!r.ok) throw new Error(`Kresbu ${i + 1} se nepodařilo nahrát. Zkuste to prosím znovu.`);
      }
      setProgress('Přesměrovávám na platbu…');
      const co = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: uj.draftId, count: n, name, email, voice, brief, characters, parts, consentTerms: terms, consentAdult: adult, consentShowcase: showcase }) });
      const cj = await co.json();
      if (!co.ok || !cj.url) throw new Error(cj.error || 'Platbu se nepodařilo spustit.');
      window.location.href = cj.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Něco se pokazilo. Zkuste to prosím znovu.');
      setBusy(''); setProgress('');
    }
  }

  const storyOk = parts.length === n && parts.every((p) => p.trim().length >= 3);
  const stepError = [
    okCount ? '' : n < MIN_DRAWINGS ? `Nahrajte ještě ${MIN_DRAWINGS - n} ${MIN_DRAWINGS - n === 1 ? 'kresbu' : 'kresby'}.` : '',
    storyOk ? '' : 'Nechte napsat pohádku nebo ji napište sami – ke každé kresbě aspoň jednu větu.',
    voice ? '' : 'Vyberte hlas vypravěče.',
    '',
  ];
  function next() {
    if (stepError[step]) { setError(stepError[step]); return; }
    setError('');
    if (step === 1 && !parts.length) setParts(Array(n).fill(''));
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    toTop();
  }
  function back() { setError(''); setStep((s) => Math.max(s - 1, 0)); toTop(); }
  function toTop() { requestAnimationFrame(() => { top.current?.scrollIntoView(); document.getElementById('krok')?.focus({ preventScroll: true }); }); }
  const bad = { name: tried && !name.trim(), email: tried && !/^\S+@\S+\.\S+$/.test(email), adult: tried && !adult, terms: tried && !terms };

  return (
    <div>
      {cancelled && <div className="notice" style={{ marginBottom: 28 }}>Platba byla zrušena. Objednávku můžete dokončit znovu, kresby jen nahrajte ještě jednou.</div>}
      <ol className="progress" aria-label="Postup objednávky" ref={top}>
        {STEPS.map((label, i) => (
          <li key={label} className={i < step ? 'done' : i === step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>
            {i + 1}.<span> {label}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="form" aria-labelledby="krok">
          <h2 id="krok" tabIndex={-1}>Nahrajte kresby</h2>
          <p>{MIN_DRAWINGS} až {MAX_DRAWINGS} obrázků v pořadí, v jakém mají jít v pohádce za sebou. Pořadí můžete změnit šipkami.</p>
          <p className="notice">Foťte shora, za denního světla a&nbsp;celý papír, klidně na výšku i&nbsp;na šířku. Papír pak ořízneme a&nbsp;vybělíme, aby vypadal jako ze skeneru. Ostrý stín ruky nebo telefonu přes kresbu se ale odstranit nedá.</p>
          {n > 0 && <p>Je kresba na boku nebo vzhůru nohama? Otočte ji tlačítkem s&nbsp;kulatou šipkou.</p>}
          {n > 0 && (
            <div className="thumbs">
              {drawings.map((d, i) => (
                <div className="thumb" key={d.id}>
                  <div className="thumb-img">{/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.url} alt={`Kresba ${i + 1}`} style={{ transform: `rotate(${d.rot}deg)` }} /></div>
                  <div className="tools">
                    <span>{i + 1}.</span>
                    <span>
                      <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Posunout kresbu ${i + 1} dopředu`}><Icon d="M15 5l-7 7 7 7" /></button>
                      <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === n - 1} aria-label={`Posunout kresbu ${i + 1} dozadu`}><Icon d="M9 5l7 7-7 7" /></button>
                      <button type="button" className="icon-btn" onClick={() => rotate(i)} aria-label={`Otočit kresbu ${i + 1}`} title="Otočit"><Icon d="M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5" /></button>
                      <button type="button" className="icon-btn" onClick={() => remove(i)} aria-label={`Odebrat kresbu ${i + 1}`}><Icon d="M6 6l12 12M18 6L6 18" /></button>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {n < MAX_DRAWINGS && (
            <label className="drop">
              <strong>{n === 0 ? 'Vyberte fotky kreseb' : 'Přidat další kresbu'}</strong>
              <span>Fotky z&nbsp;telefonu, JPG nebo PNG</span><br />
              <span className="btn btn-small" aria-hidden="true">Vybrat soubory</span>
              <input className="sr-only" type="file" accept="image/*,.heic,.heif" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
            </label>
          )}
          <p className="muted" aria-live="polite">Nahráno {n} z {MAX_DRAWINGS}{okCount ? ` · video kolem ${n * SECONDS_PER_DRAWING} sekund · ${formatCzk(price)}` : ''}</p>
        </section>
      )}

      {step === 1 && (
        <section className="form" aria-labelledby="krok">
          <h2 id="krok" tabIndex={-1}>O čem bude pohádka</h2>
          <label className="field">Kdo je na obrázcích
            <small>Jména, jak jim doma říkáte. Třeba: mamka, taťka, Eliška, děda Franta, pes Rex</small>
            <input className="input" value={characters} onChange={(e) => setCharacters(e.target.value)} maxLength={600} />
          </label>
          <label className="field">Co se na obrázcích děje
            <small>Pár slov ke každé kresbě, v pořadí. Třeba: „1. Celá rodina doma. 2. Jedeme autem k babičce. 3. Večer koukáme na hvězdy.“</small>
            <textarea className="textarea" value={brief} onChange={(e) => setBrief(e.target.value)} maxLength={1500} />
          </label>
          <div><button type="button" className="btn btn-ghost" onClick={writeStory} disabled={busy !== ''}>
            {busy === 'story' ? 'Píšu pohádku…' : parts.some((p) => p.trim()) ? 'Napsat pohádku znovu' : 'Napsat pohádku'}</button></div>
          {(parts.length > 0) && (
            <div className="form">
              <p className="notice">Tohle přečte vypravěč. Přepište cokoli chcete. Ke každé kresbě se hodí nejvýš {WORDS_PER_DRAWING} slov, aby se text vešel do zhruba {SECONDS_PER_DRAWING} sekund.</p>
              {parts.map((p, i) => {
                const w = words(p); const long = w > WORDS_PER_DRAWING + 6;
                return (
                  <div className="part" key={i}>
                    <div className="part-head">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {drawings[i] && <img src={drawings[i].url} alt="" style={{ transform: `rotate(${drawings[i].rot}deg)` }} />}
                      <label htmlFor={`part-${i}`}>Kresba {i + 1} <span className={`counter${long ? ' long' : ''}`}>· {w} slov{long ? ' – zkraťte prosím' : ''}</span></label>
                    </div>
                    <textarea id={`part-${i}`} className="textarea" value={p} maxLength={400}
                      onChange={(e) => setParts((a) => a.map((x, k) => (k === i ? e.target.value : x)))} />
                  </div>
                );
              })}
            </div>
          )}
          {!parts.length && <button type="button" className="btn-link" onClick={() => setParts(Array(n).fill(''))}>Napíšu pohádku vlastními slovy</button>}
        </section>
      )}

      {step === 2 && (
        <section className="form" aria-labelledby="krok">
          <h2 id="krok" tabIndex={-1}>Kdo bude vyprávět</h2>
          <div className="radio-row" role="radiogroup" aria-label="Hlas vypravěče">
            {(Object.keys(VOICES) as Voice[]).map((v) => (
              <div key={v} className={`radio voice-opt${voice === v ? ' on' : ''}`}>
                <label className="voice-pick">
                  <input type="radio" name="voice" checked={voice === v} onChange={() => setVoice(v)} />{VOICES[v]}
                </label>
                <button type="button" className="voice-play" onClick={() => playSample(v)}
                  aria-label={playing === v ? `Zastavit ukázku: ${VOICES[v]}` : `Poslechnout ukázku: ${VOICES[v]}`}>
                  {playing === v ? '■ Zastavit' : '▶ Poslechnout'}
                </button>
              </div>
            ))}
          </div>
          <p className="muted">Klidný český hlas, který pohádku přečte pomalu a srozumitelně. Pod ním hraje hrací skříňka. Ukázka je krátká věta, ve videu hlas čte vaši pohádku.</p>
        </section>
      )}

      {step === 3 && (
        <section className="form" aria-labelledby="krok">
          <h2 id="krok" tabIndex={-1}>Kam poslat video</h2>
          <label className="field">Jméno<input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" aria-invalid={bad.name} />{bad.name && <span className="field-error">Vyplňte jméno.</span>}</label>
          <label className="field">E-mail <small>Video se vyrábí do 3&nbsp;pracovních dnů, proto vám k objednávce po zaplacení založíme účet. V něm uvidíte, jak výroba pokračuje, a stáhnete si hotové video. Přihlásíte se bez hesla, odkazem na tento e-mail.</small><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" aria-invalid={bad.email} />{bad.email && <span className="field-error">Zkontrolujte e-mail, k němu založíme účet s videem.</span>}</label>
          <dl className="recap">
            <div><dt>Kresby</dt><dd>{n}</dd></div>
            <div><dt>Délka videa</dt><dd>kolem {n * SECONDS_PER_DRAWING}&nbsp;sekund</dd></div>
            <div><dt>Vypravěč</dt><dd>{voice ? VOICES[voice] : '–'}</dd></div>
            <div><dt>Dodání</dt><dd>ke stažení v účtu do 3&nbsp;pracovních dnů</dd></div>
          </dl>
          <label className="check"><input type="checkbox" checked={adult} aria-invalid={bad.adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>Je mi 18 let nebo více. Objednávat mohou jen dospělí.{bad.adult && <><br /><span className="field-error">Bez potvrzení věku nejde objednat.</span></>}</span></label>
          <label className="check"><input type="checkbox" checked={terms} aria-invalid={bad.terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>Souhlasím s <Link href="/obchodni-podminky" target="_blank">obchodními podmínkami</Link> a beru na vědomí <Link href="/ochrana-osobnich-udaju" target="_blank">zpracování osobních údajů</Link>. Žádám o zahájení výroby hned po zaplacení a beru na vědomí, že video se vyrábí na míru, takže od smlouvy po zahájení výroby nelze odstoupit.{bad.terms && <><br /><span className="field-error">Bez souhlasu nejde objednat.</span></>}</span></label>
          <label className="check"><input type="checkbox" checked={showcase} onChange={(e) => setShowcase(e.target.checked)} />
            <span>Nepovinné: video smíte zveřejnit jako ukázku na webu Ožívánek.</span></label>
        </section>
      )}

      {error && <div className="error" role="alert" style={{ marginTop: 24 }}>{error}</div>}

      <div className="wizard-nav">
        <div>{step > 0 ? <button type="button" className="btn btn-ghost btn-small" onClick={back} disabled={busy !== ''}>Zpět</button> : <span />}</div>
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn" onClick={next} disabled={busy !== ''}>Pokračovat</button>
        ) : (
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <span className="total">{formatCzk(price)}</span>
            <button type="button" className="btn" onClick={pay} disabled={busy !== ''}>{busy === 'pay' ? (progress || 'Pracuji…') : 'Zaplatit kartou'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
