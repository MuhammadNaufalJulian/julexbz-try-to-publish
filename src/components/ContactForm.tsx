'use client';

import { useState } from 'react';

// Formulir kontak di situs. Kolom "website" disembunyikan sebagai jebakan bot.
export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [err, setErr] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('busy');
    setErr('');
    try {
      const res = await fetch('/api/inbox', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: f.get('name'), email: f.get('email'), body: f.get('body'), website: f.get('website') }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Gagal mengirim.');
      setState('done');
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Gagal mengirim.');
      setState('idle');
    }
  }

  if (state === 'done') return <p className="cf-done" role="status">Terkirim. Terima kasih, pesanmu sudah diteruskan.</p>;
  return (
    <form className="cf" onSubmit={submit}>
      <label>Nama<input name="name" required maxLength={80} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
      <label>Pesan<textarea name="body" required minLength={10} maxLength={2000} rows={4} /></label>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {err ? <p className="cf-err" role="alert">{err}</p> : null}
      <button className="btn primary" type="submit" disabled={state === 'busy'} data-track="kirim-pesan">{state === 'busy' ? 'Mengirim…' : 'Kirim pesan'}</button>
      <small>Pesanmu dikirim ke email pemilik situs ini. Jangan kirim data sensitif.</small>
    </form>
  );
}
