'use client';

import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Content } from '@/lib/content';
import StoryCard from './StoryCard';

const W = 360;
const H = 640;
const SCALE = 3; // 360x640 -> 1080x1920

async function ready(node: HTMLElement) {
  try {
    await document.fonts.ready;
  } catch {}
  const imgs = Array.from(node.querySelectorAll('img'));
  await Promise.all(imgs.map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => undefined))));
  await new Promise((r) => setTimeout(r, 120));
}

// Membuat gambar kartu (1080x1920) dari tampilan asli template, lalu membukanya di menu bagikan bawaan HP
// (Instagram Story, TikTok, WhatsApp, dan lain-lain). Di komputer atau browser tanpa menu itu, gambar diunduh.
export default function StoryShareButton({ c, label = 'Bagikan ke story', className = 'btn lg' }: { c: Content; label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function run() {
    if (busy) return;
    setBusy(true);
    setMsg('');
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = `position:fixed;left:-10000px;top:0;width:${W}px;height:${H}px;pointer-events:none;overflow:hidden`;
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      flushSync(() => root.render(<StoryCard c={c} host={window.location.host} />));
      const node = host.firstElementChild as HTMLElement | null;
      if (!node) throw new Error('kosong');
      await ready(node);
      const { toBlob } = await import('html-to-image');
      const opt = { width: W, height: H, pixelRatio: SCALE, cacheBust: false };
      await toBlob(node, opt); // panggilan pertama memuat font dan gambar. Hasil yang dipakai adalah yang kedua.
      const blob = await toBlob(node, opt);
      if (!blob) throw new Error('gagal');
      const url = new URL('/kartu', window.location.href).href;
      const file = new File([blob], `kartu-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nama'}.png`, { type: 'image/png' });
      // Tautan disalin lebih dulu supaya bisa ditempel lewat stiker Link di story.
      let copied = false;
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {}
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `Kartu nama ${c.name}` });
          setMsg(copied ? 'Tautan kartu sudah tersalin. Tempel lewat stiker Link di story.' : '');
          return;
        } catch (e) {
          if ((e as { name?: string } | null)?.name === 'AbortError') return;
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      setMsg(copied ? 'Gambar diunduh. Tautan kartu tersalin untuk stiker Link.' : 'Gambar diunduh.');
    } catch {
      setMsg('Gagal membuat gambar. Coba lagi, atau tangkap layar kartunya.');
    } finally {
      root.unmount();
      host.remove();
      setBusy(false);
      setTimeout(() => setMsg(''), 6000);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={run} disabled={busy}>
        {busy ? 'Menyiapkan gambar...' : label}
      </button>
      {msg ? (
        <span className="note" role="status" style={{ overflowWrap: 'anywhere' }}>
          {msg}
        </span>
      ) : null}
    </>
  );
}
