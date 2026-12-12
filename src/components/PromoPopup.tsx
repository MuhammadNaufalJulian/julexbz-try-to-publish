'use client';

import { useEffect, useRef, useState } from 'react';
import type { TemplateId, ThemeId } from '@/lib/content';
import { TEMPLATES } from '@/lib/templates';
import { THEMES } from '@/lib/themes';

const DELAY_MS = 3000;
export type PromoOffer = { code: string; kind: 'percent' | 'fixed' | 'trial'; value: number; final?: number | null };
export const rp = (n: number) => 'Rp' + n.toLocaleString('id-ID');


// Kode unggulan disimpan di cookie 1 jam supaya terbawa lewat daftar, buat situs, sampai halaman bayar.
function rememberPromo(code: string) {
  try {
    document.cookie = `promo_voucher=${encodeURIComponent(code)}; path=/; max-age=3600; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch {
    /* tanpa cookie, kode tetap bisa diketik di halaman bayar */
  }
}

function headline(p: PromoOffer): string {
  if (p.kind === 'trial') return `Coba gratis ${p.value} hari`;
  if (p.kind === 'percent') return p.value >= 100 ? 'Gratis untukmu' : `Diskon ${p.value}%`;
  return `Potongan Rp ${p.value.toLocaleString('id-ID')}`;
}

type Props = {
  href: string;
  promo: PromoOffer | null;
  price: string;
  was: string;
  current: TemplateId;
  theme: ThemeId;
  auto: boolean;
  onTemplate: (id: TemplateId) => void;
  onTheme: (id: ThemeId) => void;
  onAuto: (on: boolean) => void;
  onOpenChange: (open: boolean) => void;
};

export default function PromoPopup({ href, promo, price, was, current, theme, auto, onTemplate, onTheme, onAuto, onOpenChange }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    onOpenChange(open);
  }, [open, onOpenChange]);

  // Muncul 3 detik setiap kali halaman dibuka atau di-refresh. Kalau ditutup, tidak muncul lagi sampai halaman dimuat ulang.
  useEffect(() => {
    const id = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  function close() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open]);

  useEffect(() => {
    if (open) boxRef.current?.focus();
  }, [open]);

  if (!open) return null;
  return (
    <>
      <div className="promo-backdrop" aria-hidden="true" onClick={close} />
      <aside ref={boxRef} tabIndex={-1} className="promo" role="dialog" aria-modal="true" aria-labelledby="promo-t" aria-describedby="promo-d">
        <div className="promo-head">
          <button type="button" className="promo-x" aria-label="Tutup" onClick={close}>&times;</button>
          <span className="promo-badge">Grand Opening</span>
          <h2 id="promo-t">Mau punya personal website seperti ini?</h2>
        </div>
        <div className="promo-body">
          {promo ? (
            <p className="promo-offer" role="note">
              <strong>{headline(promo)}</strong>
              {promo.kind === 'trial'
                ? ' tanpa bayar dulu. Kalau tidak dilanjutkan, situsmu otomatis tertutup setelah masa percobaan, dan kamu bisa melanjutkan kapan saja lewat tawaran saat masuk.'
                : ' khusus yang daftar lewat tombol di bawah.'}
            </p>
          ) : null}
          <ul className="promo-ladder" aria-label="Harga dan promo">
            <li className="was-row"><span>Harga normal<small>per tahun</small></span><b>{was}</b></li>
            <li className="go-row"><span>Diskon Grand Opening<small>hemat 50%</small></span><b>{price.replace(' / tahun', '')}</b></li>
            {promo && promo.kind !== 'trial' && promo.final != null ? (
              <li className="final-row"><span>Pakai kode {promo.code}<small>{headline(promo)}, otomatis saat daftar lewat tombol di bawah</small></span><b>{rp(promo.final)}</b></li>
            ) : null}
          </ul>
          <p id="promo-d" className="promo-desc">Kartu 3D, situs, dan CV dalam satu alamat namamu.julexbz.com. Terbit otomatis setelah bayar lewat GoPay, QRIS, atau transfer bank.</p>
          <p className="promo-try">Coba tampilannya langsung di halaman ini:</p>
          <ul className="promo-tpls" aria-label="Template yang tersedia">
            {TEMPLATES.map((t) => (
              <li key={t.id}>
                <button type="button" aria-pressed={current === t.id} aria-label={`Coba template ${t.label}`} onClick={() => onTemplate(t.id)}>
                  <span className="promo-tpl" style={{ background: t.preview[0], borderColor: t.preview[1] + '33' }} aria-hidden="true">
                    <i style={{ background: t.preview[1], width: '62%' }} />
                    <i style={{ background: t.preview[1], width: '86%', opacity: 0.45 }} />
                    <i style={{ background: t.preview[2], width: '38%' }} />
                  </span>
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="promo-sw" role="group" aria-label="Pilihan warna utama">
            {THEMES.map((t) => (
              <button key={t.id} type="button" style={{ background: t.swatch }} title={t.label} aria-label={`Coba warna ${t.label}`} aria-pressed={theme === t.id} onClick={() => onTheme(t.id)} />
            ))}
            <span>{TEMPLATES.length} template, 6 warna</span>
          </div>
          <p className="promo-hint">Warna berlaku untuk Klasik dan Cerah.{' '}
            <button type="button" className="promo-link" aria-pressed={auto} onClick={() => onAuto(!auto)}>{auto ? 'Jeda pergantian otomatis' : 'Putar semua template'}</button>
          </p>
        </div>
        <div className="promo-foot promo-act">
          {promo ? (
            <>
              <a className="btn primary" href="/daftar" data-track="popup-ambil-promo" onClick={() => { rememberPromo(promo.code); close(); }}>Ambil: {headline(promo)}</a>
              <a className="btn" href={href} onClick={close}>Lihat paket</a>
            </>
          ) : (
            <a className="btn primary" href={href} data-track="popup-lihat-paket" onClick={close}>Lihat paket</a>
          )}
          <button type="button" className="btn" onClick={close}>Nanti saja</button>
        </div>
      </aside>
    </>
  );
}
