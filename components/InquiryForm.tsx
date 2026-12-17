'use client';
import { useState } from 'react';

export default function InquiryForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(''); setState('sending');
    const f = new FormData(e.currentTarget);
    const res = await fetch('/api/poptavka', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(f.entries())) }).catch(() => null);
    if (res?.ok) { setState('done'); return; }
    const j = await res?.json().catch(() => null);
    setError(j?.error || 'Poptávku se nepodařilo odeslat.'); setState('idle');
  }
  if (state === 'done') return <div className="notice" role="status">Děkujeme, poptávka dorazila. Ozveme se vám e-mailem.</div>;
  return (
    <form className="form" onSubmit={submit}>
      <label className="field">Školka nebo škola<input className="input" name="organization" required maxLength={200} /></label>
      <label className="field">Vaše jméno<input className="input" name="name" required maxLength={120} autoComplete="name" /></label>
      <label className="field">E-mail<input className="input" type="email" name="email" required maxLength={200} autoComplete="email" /></label>
      <label className="field">Telefon <small>nepovinné</small><input className="input" type="tel" name="phone" maxLength={40} autoComplete="tel" /></label>
      <label className="field">Počet dětí <small>nepovinné</small><input className="input" type="number" name="children" inputMode="numeric" min={1} max={999} /></label>
      <label className="field">Zpráva <small>nepovinné</small><textarea className="textarea" name="message" maxLength={2000} /></label>
      {error && <div className="error" role="alert">{error}</div>}
      <div><button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Odesílám…' : 'Poslat poptávku'}</button></div>
    </form>
  );
}
