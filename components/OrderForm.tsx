'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MIN_DRAWINGS, MAX_DRAWINGS, WORDS_PER_DRAWING, SECONDS_PER_DRAWING, priceFor, formatCzk, VOICES, Voice } from '@/lib/config';

type Drawing = { id: string; file: File; url: string };

// Zmenší fotku na rozumnou velikost a převede ji na JPEG (zvládne i HEIC z iPhonu v Safari).
async function toJpeg(file: File, maxSide = 2400): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error('Tento obrázek se nedá načíst. Zkuste fotku ve formátu JPG nebo PNG.');
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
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
  const [busy, setBusy] = useState<'' | 'story' | 'pay'>('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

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
    const add = files.slice(0, Math.max(room, 0)).map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setDrawings((d) => [...d, ...add]);
  }
  function move(i: number, dir: -1 | 1) {
    setDrawings((d) => { const a = [...d]; const j = i + dir; if (j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j], a[i]]; return a; });
    setParts((p) => { if (!p.length) return p; const a = [...p]; const j = i + dir; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return a; });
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
    if (!terms) m.push('souhlas s podmínkami');
    return m;
  }, [okCount, parts, n, voice, name, email, terms]);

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
        const blob = await toJpeg(drawings[i].file);
        const r = await fetch(uj.uploads[i].url, { method: 'PUT', headers: { 'content-type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
        if (!r.ok) throw new Error(`Kresbu ${i + 1} se nepodařilo nahrát. Zkuste to prosím znovu.`);
      }
      setProgress('Přesměrovávám na platbu…');
      const co = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: uj.draftId, count: n, name, email, voice, brief, characters, parts, consentTerms: terms, consentShowcase: showcase }) });
      const cj = await co.json();
      if (!co.ok || !cj.url) throw new Error(cj.error || 'Platbu se nepodařilo spustit.');
      window.location.href = cj.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Něco se pokazilo. Zkuste to prosím znovu.');
      setBusy(''); setProgress('');
    }
  }

  return (
    <div className="form">
      {cancelled && <div className="notice">Platba byla zrušena. Objednávku můžete dokončit znovu.</div>}

      <section className="form" aria-labelledby="s1">
        <h2 id="s1" style={{ margin: 0, fontSize: 28 }}>1. Fotky kreseb</h2>
        <p style={{ margin: 0 }}>Nahrajte {MIN_DRAWINGS} až {MAX_DRAWINGS} kreseb v pořadí, v jakém mají jít ve videu za sebou. Fotte shora, za denního světla, celý papír a bez stínu přes obrázek.</p>
        {n > 0 && (
          <div className="thumbs">
            {drawings.map((d, i) => (
              <div className="thumb" key={d.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.url} alt={`Kresba ${i + 1}`} />
                <div className="tools">
                  <span>Kresba {i + 1}</span>
                  <span style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Posunout kresbu ${i + 1} dopředu`}>←</button>
                    <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === n - 1} aria-label={`Posunout kresbu ${i + 1} dozadu`}>→</button>
                    <button type="button" className="icon-btn" onClick={() => remove(i)} aria-label={`Odebrat kresbu ${i + 1}`}>✕</button>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        {n < MAX_DRAWINGS && (
          <label className="drop">
            <span style={{ display: 'block', fontWeight: 700, marginBottom: 8 }}>{n === 0 ? 'Vybrat fotky kreseb' : 'Přidat další kresbu'}</span>
            <span className="muted" style={{ fontSize: 15, display: 'block' }}>JPG, PNG nebo fotka z telefonu</span>
            <span className="btn btn-small" style={{ marginTop: 14 }} aria-hidden="true">Vybrat soubory</span>
            <input className="sr-only" type="file" accept="image/*,.heic,.heif" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </label>
        )}
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>Nahráno {n} z {MAX_DRAWINGS}. {n > 0 && n < MIN_DRAWINGS ? `Potřebujete ještě ${MIN_DRAWINGS - n}.` : ''}</p>
      </section>

      <section className="form" aria-labelledby="s2">
        <h2 id="s2" style={{ margin: '20px 0 0', fontSize: 28 }}>2. O čem je pohádka</h2>
        <label className="field">Kdo je na obrázcích
          <small>Jména postav a zvířátek, třeba: mamka, taťka, Eli, pejsek Tea</small>
          <input className="input" value={characters} onChange={(e) => setCharacters(e.target.value)} maxLength={600} />
        </label>
        <label className="field">Co se na obrázcích děje
          <small>Pár vět ke každé kresbě, v pořadí. Třeba: „1. Celá rodina doma, svítí sluníčko. 2. Jdeme ven, po silnici jezdí auta. 3. U domečku potkáme kočičku a kačku.“</small>
          <textarea className="textarea" value={brief} onChange={(e) => setBrief(e.target.value)} maxLength={1500} />
        </label>
        <div><button type="button" className="btn btn-ghost" onClick={writeStory} disabled={busy !== ''}>
          {busy === 'story' ? 'Píšu pohádku…' : parts.length ? 'Napsat pohádku znovu' : 'Napsat pohádku'}</button></div>
        {parts.length > 0 && (
          <div className="form" style={{ gap: 16 }}>
            <p className="notice" style={{ margin: 0 }}>Tohle přečte vypravěč. Upravte cokoli chcete. Ke každé kresbě se hodí nejvýš {WORDS_PER_DRAWING} slov, aby se text vešel do zhruba {SECONDS_PER_DRAWING} sekund.</p>
            {parts.map((p, i) => {
              const w = words(p);
              return (
                <div className="part" key={i}>
                  <label htmlFor={`part-${i}`}>Kresba {i + 1} <span className="counter" style={{ color: w > WORDS_PER_DRAWING + 6 ? '#A2431A' : undefined }}>· {w} slov{w > WORDS_PER_DRAWING + 6 ? ' – zkraťte prosím' : ''}</span></label>
                  <textarea id={`part-${i}`} className="textarea" style={{ minHeight: 90 }} value={p} maxLength={400}
                    onChange={(e) => setParts((a) => a.map((x, k) => (k === i ? e.target.value : x)))} />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="form" aria-labelledby="s3">
        <h2 id="s3" style={{ margin: '20px 0 0', fontSize: 28 }}>3. Hlas vypravěče</h2>
        <div className="radio-row" role="radiogroup" aria-label="Hlas vypravěče">
          {(Object.keys(VOICES) as Voice[]).map((v) => (
            <label key={v} className={`radio${voice === v ? ' on' : ''}`}>
              <input type="radio" name="voice" checked={voice === v} onChange={() => setVoice(v)} />{VOICES[v]}
            </label>
          ))}
        </div>
      </section>

      <section className="form" aria-labelledby="s4">
        <h2 id="s4" style={{ margin: '20px 0 0', fontSize: 28 }}>4. Kontakt</h2>
        <label className="field">Jméno<input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" /></label>
        <label className="field">E-mail <small>sem pošleme hotové video</small><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" /></label>
        <label className="check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>Souhlasím s <Link href="/obchodni-podminky" target="_blank">obchodními podmínkami</Link> a beru na vědomí <Link href="/ochrana-osobnich-udaju" target="_blank">zpracování osobních údajů</Link>. Žádám o zahájení výroby hned po zaplacení a beru na vědomí, že video se vyrábí na míru, takže od smlouvy po zahájení výroby nelze odstoupit.</span></label>
        <label className="check"><input type="checkbox" checked={showcase} onChange={(e) => setShowcase(e.target.checked)} />
          <span>Nepovinné: video smíte zveřejnit jako ukázku na webu Ožívánek.</span></label>
      </section>

      <div className="summary">
        <div>
          <div style={{ fontWeight: 700 }}>{okCount ? `Video z ${n} kreseb, kolem ${n * SECONDS_PER_DRAWING} s` : `Video z ${MIN_DRAWINGS}–${MAX_DRAWINGS} kreseb`}</div>
          <div className="price" style={{ fontSize: 34 }}>{formatCzk(price)}</div>
        </div>
        <button type="button" className="btn" onClick={pay} disabled={busy !== ''}>{busy === 'pay' ? (progress || 'Pracuji…') : `Zaplatit ${formatCzk(price)} kartou`}</button>
      </div>
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  );
}
