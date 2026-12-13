'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Memuat ulang data halaman admin tiap 30 detik selama tab terlihat, dan menampilkan kapan terakhir diperbarui.
export default function AutoRefresh({ at, every = 30 }: { at: string; every?: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [at]);
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') {
        setBusy(true);
        router.refresh();
      }
    };
    const id = setInterval(tick, every * 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [router, every]);
  return (
    <p className="adm-live" role="status">
      <span className={busy ? 'dot busy' : 'dot'} aria-hidden="true" />
      Diperbarui {at} WIB, otomatis tiap {every} detik.{' '}
      <button type="button" className="btn sm" onClick={() => { setBusy(true); router.refresh(); }}>Muat ulang</button>
    </p>
  );
}
