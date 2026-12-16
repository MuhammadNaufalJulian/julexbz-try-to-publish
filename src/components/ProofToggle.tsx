'use client';

import { useState } from 'react';

// Pilihan di dashboard: tampilkan atau sembunyikan namamu (disamarkan) di notifikasi pelanggan baru di beranda.
export default function ProofToggle({ initialHide }: { initialHide: boolean }) {
  const [hide, setHide] = useState(initialHide);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function change(next: boolean) {
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/proof', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hide: next }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Gagal.');
      setHide(next);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="proof-toggle">
      <input type="checkbox" checked={hide} disabled={busy} onChange={(e) => change(e.target.checked)} />
      <span>Sembunyikan namaku dari notifikasi &quot;baru berlangganan&quot; di beranda julexbz.com</span>
      {err ? <em role="alert"> {err}</em> : null}
    </label>
  );
}
