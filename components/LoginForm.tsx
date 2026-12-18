'use client';
import { useState } from 'react';

export default function LoginForm({ next = '/moje' }: { next?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'sent'>('');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setState('busy');
    const r = await fetch('/api/prihlaseni', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, next }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) { setError(j.error || 'Něco se nepovedlo, zkuste to prosím znovu.'); setState(''); return; }
    setState('sent');
  }

  if (state === 'sent') return (
    <div className="notice" role="status">
      Pokud k adrese <strong>{email}</strong> patří objednávka, poslali jsme na ni odkaz pro přihlášení. Platí hodinu.
      Nic nepřišlo? Podívejte se i do složky Hromadné nebo Spam.
    </div>
  );
  return (
    <form className="form" onSubmit={submit}>
      <label className="field">E-mail, na který jste objednávali
        <input className="input" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {error && <div className="error" role="alert">{error}</div>}
      <div><button type="submit" className="btn" disabled={state === 'busy'}>{state === 'busy' ? 'Posílám…' : 'Poslat odkaz pro přihlášení'}</button></div>
    </form>
  );
}
