'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MIN_DRAWINGS, MAX_DRAWINGS, WORDS_PER_DRAWING, SECONDS_PER_DRAWING, priceFor, formatCzk, VOICES, Voice } from '@/lib/config';

const STEPS = ['Kresby', 'Pohádka', 'Hlas', 'Kontakt a platba'];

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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [terms, setTerms] = useState(false);
  const [showcase, setShowcase] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState<'' | 'story' | 'pay'>('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [step, setStep] = useState(0);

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
    if (!okCount) m.push(`${MIN_DRAWINGS}–${MAX_DRAWINGS} kresby`);
    if (parts.length !== n || parts.some((p) => p.trim().length < 3)) m.push('text pohádky ke každé kresbě');
    if (!voice) m.push('hlas vypravěče');
    if (!name.trim()) m.push('jméno');
    if (!/^\S+@\S+\.\S+$/.test(email)) m.push('e-mail');
    if (!adult) m.push('potvrzení, že je vám 18 let');
    if (!terms) m.push('souhlas s podmínkami');
    return m;
  }, [okCount, parts, n, voice, name, email, terms, adult]);

  async function pay() {
    if (missing.length) { setError('Ještě chybí: ' + missing.join(', ') + '.'); return; }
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function back() { setError(''); setStep((s) => Math.max(s - 1, 0)); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  return (
    <div>
      {cancelled && <div className="notice" style={{ marginBottom: 20 }}>Platba byla zrušena. Objednávku můžete dokončit znovu, kresby jen nahrajte ještě jednou.</div>}
      <ol className="progress" aria-label="Postup objednávky">
        {STEPS.map((label, i) => (
          <li key={label} className={i < step ? 'done' : i === step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>
            <span className="bar" />{i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="form" aria-labelledby="s1">
          <h2 id="s1" style={{ margin: 0 }}>Nahrajte kresby</h2>
          <p style={{ margin: 0 }}>{MIN_DRAWINGS} až {MAX_DRAWINGS} obrázků v pořadí, v jakém mají jít v pohádce za sebou. Pořadí můžete změnit šipkami.</p>
          <p className="notice" style={{ margin: 0 }}>Foťte shora, za denního světla a celý papír – klidně na výšku i na šířku. Papír pak ořízneme a vybělíme, aby vypadal jako ze skeneru. Ostrý stín ruky nebo telefonu přes kresbu se ale odstranit nedá. Když je obrázek vzhůru nohama nebo na boku, otočte ho tlačítkem ⟳.</p>
          {n > 0 && (
            <div className="thumbs">
              {drawings.map((d, i) => (
                <div className="thumb" key={d.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <div className="thumb-img"><img src={d.url} alt={`Kresba ${i + 1}`} style={{ transform: `rotate(${d.rot}deg)` }} /></div>
                  <div className="tools">
                    <span>{i + 1}.</span>
                    <span style={{ display: 'flex', gap: 4 }}>
                      <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Posunout kresbu ${i + 1} dopředu`}>←</button>
                      <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === n - 1} aria-label={`Posunout kresbu ${i + 1} dozadu`}>→</button>
                      <button type="button" className="icon-btn" onClick={() => rotate(i)} aria-label={`Otočit kresbu ${i + 1}`} title="Otočit">⟳</button>
                      <button type="button" className="icon-btn" onClick={() => remove(i)} aria-label={`Odebrat kresbu ${i + 1}`}>✕</button>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {n < MAX_DRAWINGS && (
            <label className="drop">
              <span style={{ display: 'block', fontWeight: 800, fontSize: 19, marginBottom: 6 }}>{n === 0 ? 'Vyberte fotky kreseb' : 'Přidat další kresbu'}</span>
              <span className="muted" style={{ fontSize: 15, display: 'block' }}>Fotky z telefonu, JPG nebo PNG</span>
              <span className="btn btn-small" style={{ marginTop: 14 }} aria-hidden="true">Vybrat soubory</span>
              <input className="sr-only" type="file" accept="image/*,.heic,.heif" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
            </label>
          )}
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>Nahráno {n} z {MAX_DRAWINGS}{okCount ? ` · video kolem ${n * SECONDS_PER_DRAWING} sekund · ${formatCzk(price)}` : ''}</p>
        </section>
      )}

      {step === 1 && (
        <section className="form" aria-labelledby="s2">
          <h2 id="s2" style={{ margin: 0 }}>O čem bude pohádka</h2>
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
            <div className="form" style={{ gap: 18 }}>
              <p className="notice" style={{ margin: 0 }}>Tohle přečte vypravěč. Přepište cokoli chcete. Ke každé kresbě se hodí nejvýš {WORDS_PER_DRAWING} slov, aby se text vešel do zhruba {SECONDS_PER_DRAWING} sekund.</p>
              {parts.map((p, i) => {
                const w = words(p); const long = w > WORDS_PER_DRAWING + 6;
                return (
                  <div className="part" key={i}>
                    <div className="part-head">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {drawings[i] && <img src={drawings[i].url} alt="" />}
                      <label htmlFor={`part-${i}`} style={{ fontWeight: 800 }}>Kresba {i + 1} <span className="counter" style={{ color: long ? '#9F4116' : undefined }}>· {w} slov{long ? ' – zkraťte prosím' : ''}</span></label>
                    </div>
                    <textarea id={`part-${i}`} className="textarea" style={{ minHeight: 90 }} value={p} maxLength={400}
                      onChange={(e) => setParts((a) => a.map((x, k) => (k === i ? e.target.value : x)))} />
                  </div>
                );
              })}
            </div>
          )}
          {!parts.length && <button type="button" className="btn-link" onClick={() => setParts(Array(n).fill(''))} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--blue)', textDecoration: 'underline', cursor: 'pointer', alignSelf: 'flex-start' }}>Napíšu pohádku vlastními slovy</button>}
        </section>
      )}

      {step === 2 && (
        <section className="form" aria-labelledby="s3">
          <h2 id="s3" style={{ margin: 0 }}>Kdo bude vyprávět</h2>
          <div className="radio-row" role="radiogroup" aria-label="Hlas vypravěče">
            {(Object.keys(VOICES) as Voice[]).map((v) => (
              <label key={v} className={`radio${voice === v ? ' on' : ''}`}>
                <input type="radio" name="voice" checked={voice === v} onChange={() => setVoice(v)} />{VOICES[v]}
              </label>
            ))}
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>Klidný český hlas, který pohádku přečte pomalu a srozumitelně. Pod ním hraje hrací skříňka.</p>
        </section>
      )}

      {step === 3 && (
        <section className="form" aria-labelledby="s4">
          <h2 id="s4" style={{ margin: 0 }}>Kam poslat video</h2>
          <label className="field">Jméno<input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" /></label>
          <label className="field">E-mail <small>sem pošleme odkaz na hotové video</small><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" /></label>
          <div className="recap">
            <dl>
              <dt>Kresby</dt><dd>{n}</dd>
              <dt>Délka videa</dt><dd>kolem {n * SECONDS_PER_DRAWING} sekund</dd>
              <dt>Vypravěč</dt><dd>{voice ? VOICES[voice] : '–'}</dd>
              <dt>Dodání</dt><dd>do 3 pracovních dnů e-mailem</dd>
            </dl>
          </div>
          <label className="check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>Je mi 18 let nebo více. Objednávat mohou jen dospělí.</span></label>
          <label className="check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>Souhlasím s <Link href="/obchodni-podminky" target="_blank">obchodními podmínkami</Link> a beru na vědomí <Link href="/ochrana-osobnich-udaju" target="_blank">zpracování osobních údajů</Link>. Žádám o zahájení výroby hned po zaplacení a beru na vědomí, že video se vyrábí na míru, takže od smlouvy po zahájení výroby nelze odstoupit.</span></label>
          <label className="check"><input type="checkbox" checked={showcase} onChange={(e) => setShowcase(e.target.checked)} />
            <span>Nepovinné: video smíte zveřejnit jako ukázku na webu Ožívánek.</span></label>
        </section>
      )}

      {error && <div className="error" role="alert" style={{ marginTop: 20 }}>{error}</div>}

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
