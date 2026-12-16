'use client';

import { useEffect, useState } from 'react';
import { agoLabel } from '@/lib/proofCore';

type Buyer = { name: string; paidAt: string };

const FIRST_MS = 6000;
const SHOW_MS = 5000;
const GAP_MS = 14000;
const MAX_SHOWN = 5;

// Notifikasi kecil pelanggan terbaru. Data asli dari pesanan berbayar, tidak dibuat-buat.
// Ditahan selama popup promo terbuka, tidak muncul bila pengguna meminta gerakan dikurangi, dan bisa ditutup.
export default function SocialProofToast({ buyers, paused }: { buyers: Buyer[]; paused: boolean }) {
  const [idx, setIdx] = useState<number | null>(null);
  const [off, setOff] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setOff(true);
  }, []);

  useEffect(() => {
    if (off || paused || buyers.length === 0) {
      setIdx(null);
      return;
    }
    let shown = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = (delay: number) => {
      timer = setTimeout(() => {
        if (shown >= MAX_SHOWN) return;
        setIdx(shown % buyers.length);
        shown += 1;
        timer = setTimeout(() => {
          setIdx(null);
          next(GAP_MS);
        }, SHOW_MS);
      }, delay);
    };
    next(FIRST_MS);
    return () => clearTimeout(timer);
  }, [buyers, paused, off]);

  if (off || idx === null || !buyers[idx]) return null;
  const b = buyers[idx];
  return (
    <div className="proof" role="status" aria-live="polite">
      <span className="proof-dot" aria-hidden="true" />
      <div>
        <strong>{b.name}</strong> baru berlangganan
        <small>{agoLabel(b.paidAt)}</small>
      </div>
      <button type="button" aria-label="Tutup notifikasi" onClick={() => setOff(true)}>&times;</button>
    </div>
  );
}
