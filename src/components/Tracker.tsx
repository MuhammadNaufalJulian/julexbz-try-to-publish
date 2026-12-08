'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

function send(body: Record<string, unknown>) {
  try {
    const data = JSON.stringify(body);
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([data], { type: 'application/json' }));
    else void fetch('/api/track', { method: 'POST', body: data, keepalive: true, headers: { 'Content-Type': 'application/json' } });
  } catch {
    // pencatatan gagal tidak boleh mengganggu halaman
  }
}

// Mencatat kunjungan halaman dan klik. Tanpa cookie. Menghormati "Do Not Track" dari browser.
export default function Tracker() {
  const path = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (navigator.doNotTrack === '1') return;
    send({ k: 'view', p: path, r: first.current ? document.referrer : '', f: first.current });
    first.current = false;
  }, [path]);

  useEffect(() => {
    if (navigator.doNotTrack === '1') return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      const tr = t.closest('[data-track]');
      if (tr) send({ k: 'click', l: tr.getAttribute('data-track'), p: location.pathname });
      const a = t.closest('a') as HTMLAnchorElement | null;
      if (a && a.host && a.host !== location.host) send({ k: 'out', l: a.hostname, p: location.pathname });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
