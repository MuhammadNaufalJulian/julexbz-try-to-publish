'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type Props = { domain: string; templates: number; swatches: string[]; price: string; was: string };

const AUTO_MS = 5500;

// Slideshow fitur di halaman paket. Semua slide ada di HTML (terbaca mesin pencari dan pembaca layar),
// autoplay berhenti saat disentuh atau difokus, dan mati bila pengguna meminta gerakan dikurangi.
export default function PaketSlides({ domain, templates, swatches, price, was }: Props) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const x0 = useRef<number | null>(null);

  const slides: { key: string; title: string; text: string; chips: string[]; vis: React.ReactNode }[] = [
    {
      key: 'situs',
      title: 'Situs pribadi di alamat namamu',
      text: `Satu alamat untukmu: namamu.${domain}. Terbit otomatis setelah pembayaran berhasil, tanpa coding.`,
      chips: ['Terbit otomatis', 'Tanpa coding'],
      vis: (
        <div className="sl-browser" aria-hidden="true">
          <div className="sl-bar"><i /><i /><i /><span>namamu.{domain}</span></div>
          <div className="sl-page">
            <div className="sl-av" />
            <div className="sl-ln w60" /><div className="sl-ln w40 soft" />
            <div className="sl-tags"><b /><b /><b /></div>
            <div className="sl-ln w90 soft" /><div className="sl-ln w75 soft" />
          </div>
        </div>
      ),
    },
    {
      key: 'kartu',
      title: 'Kartu nama 3D yang bisa dibalik',
      text: 'Depan dan belakang, bisa ditarik dan dibalik. Bagikan lewat satu tautan atau kode QR untuk kartu cetak.',
      chips: ['Satu tautan', 'Kode QR'],
      vis: (
        <div className="sl-stage" aria-hidden="true">
          <div className="sl-flip">
            <div className="sl-face f"><div className="sl-av sm" /><div className="sl-ln w60 dk" /><div className="sl-ln w40 dk soft" /></div>
            <div className="sl-face b"><div className="sl-qr" /></div>
          </div>
        </div>
      ),
    },
    {
      key: 'tampil',
      title: `${templates} template dan ${swatches.length} warna`,
      text: 'Dari klasik sampai playful, ada juga untuk gamer, streamer, kreator konten, dan profesi tertentu. Mode gelap mengikuti perangkat pengunjung.',
      chips: [`${templates} template`, `${swatches.length} warna`, 'Mode gelap'],
      vis: (
        <div className="sl-swatches" aria-hidden="true">
          {swatches.map((c, k) => (
            <span key={c} style={{ background: c, animationDelay: `${k * 90}ms` }} />
          ))}
        </div>
      ),
    },
    {
      key: 'cv',
      title: 'CV siap unduh, selalu terbaru',
      text: 'Ekspor profilmu ke PDF kapan saja. Ada gaya satu kolom tanpa foto yang mudah dibaca mesin, dan judul bagian dalam bahasa Indonesia atau English.',
      chips: ['PDF kapan saja', 'Gaya satu kolom', 'ID atau English'],
      vis: (
        <div className="sl-sheetwrap" aria-hidden="true">
          <div className="sl-sheet">
            <div className="sl-ln w55 dk" /><div className="sl-ln w80 soft" /><div className="sl-ln w90 soft" />
            <div className="sl-ln w30 or" /><div className="sl-ln w85 soft" /><div className="sl-ln w70 soft" />
            <div className="sl-ln w30 or" /><div className="sl-ln w80 soft" />
          </div>
          <span className="sl-pdf">PDF</span>
        </div>
      ),
    },
    {
      key: 'tahu',
      title: 'Tahu siapa yang datang, dan terima pesan',
      text: 'Lihat kunjungan, asal pengunjung, dan tombol yang diklik. Pengunjung juga bisa mengirim pesan lewat formulir, langsung ke emailmu.',
      chips: ['Statistik situs', 'Formulir kontak', 'Simpan kontak'],
      vis: (
        <div className="sl-dual" aria-hidden="true">
          <div className="sl-chart">{[34, 52, 40, 68, 58, 84, 100].map((h, k) => <i key={k} style={{ height: `${h}%`, animationDelay: `${k * 70}ms` }} />)}</div>
          <div className="sl-form"><u /><u /><u className="t" /><b>Kirim pesan</b></div>
        </div>
      ),
    },
    {
      key: 'cari',
      title: 'Dibuat supaya mudah ditemukan',
      text: 'Judul memuat nama lengkapmu, lengkap dengan deskripsi dan data terstruktur, plus daftar periksa SEO di editor. Peringkat di Google tidak bisa dijamin, tapi fondasinya siap.',
      chips: ['Judul dari namamu', 'Daftar periksa SEO', 'Rapi di HP'],
      vis: (
        <div className="sl-serp" aria-hidden="true">
          <div className="sl-serpbar" />
          <small>namamu.{domain}</small>
          <b>Nama Lengkapmu | Profesi</b>
          <p>Perkenalan singkat tentang kamu, keahlian, dan proyek yang pernah kamu kerjakan.</p>
        </div>
      ),
    },
    {
      key: 'bayar',
      title: 'Mulai sekarang, bayar sesukamu',
      text: 'GoPay, QRIS, atau transfer bank. Punya kode promo? Masukkan saat pembayaran.',
      chips: ['GoPay', 'QRIS', 'Transfer bank'],
      vis: (
        <div className="sl-buy" aria-hidden="true">
          <s>{was}</s>
          <b>{price}</b>
          <span>per tahun</span>
        </div>
      ),
    },
  ];
  const n = slides.length;

  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setStill(true);
  }, []);

  useEffect(() => {
    if (paused || still) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, paused, still, n]);

  return (
    <section
      className="slides"
      aria-roledescription="carousel"
      aria-label="Fitur yang kamu dapat"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }}
    >
      <div
        className="sl-view"
        onPointerDown={(e) => { x0.current = e.clientX; setPaused(true); }}
        onPointerUp={(e) => {
          if (x0.current !== null) {
            const dx = e.clientX - x0.current;
            if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
          }
          x0.current = null;
          setPaused(false);
        }}
        onPointerCancel={() => { x0.current = null; setPaused(false); }}
      >
        <div className="sl-track" style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s, k) => (
            <article key={s.key} className={`sl ${k === i ? 'on' : ''}`} aria-roledescription="slide" aria-label={`${k + 1} dari ${n}`} aria-hidden={k !== i}>
              <div className="sl-vis">{s.vis}</div>
              <div className="sl-txt">
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <ul className="sl-chips">{s.chips.map((c) => <li key={c}>{c}</li>)}</ul>
                {s.key === 'bayar' ? (
                  <Link className="btn primary lg sl-go" href="/daftar" data-track="paket-slide-buat" tabIndex={k === i ? 0 : -1}>Buat situs kamu sekarang</Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="sl-ctl">
        <button type="button" className="sl-arrow" aria-label="Slide sebelumnya" onClick={() => go(i - 1)}>&lsaquo;</button>
        <div className="sl-dots" role="group" aria-label="Pilih slide">
          {slides.map((s, k) => (
            <button key={s.key} type="button" className={k === i ? 'on' : ''} aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === i ? 'true' : undefined} onClick={() => go(k)}>
              <i style={k === i && !paused && !still ? { animationDuration: `${AUTO_MS}ms` } : undefined} />
            </button>
          ))}
        </div>
        <button type="button" className="sl-arrow" aria-label="Slide berikutnya" onClick={() => go(i + 1)}>&rsaquo;</button>
      </div>
    </section>
  );
}
