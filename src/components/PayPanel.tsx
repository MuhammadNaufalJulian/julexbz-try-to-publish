'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Props = { price: number; listPrice: number; siteHref: string; initialVoucher: string; resumeOrder?: string; backed?: boolean };
type View =
  | { kind: 'form' }
  | { kind: 'loading' }
  | { kind: 'qr'; orderId: string; qrUrl: string; amount: number }
  | { kind: 'wait'; orderId: string }
  | { kind: 'paid'; trialDays?: number }
  | { kind: 'expired' }
  | { kind: 'error'; msg: string };
type Applied = { code: string; lines: { code: string; discount: number }[]; discount: number; final: number; trialDays: number | null };

const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

export default function PayPanel({ price, listPrice, siteHref, initialVoucher, resumeOrder, backed }: Props) {
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [polled, setPolled] = useState(false);
  const [v, setV] = useState<View>(resumeOrder ? { kind: 'wait', orderId: resumeOrder } : { kind: 'form' });
  const [code, setCode] = useState(initialVoucher);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [vmsg, setVmsg] = useState('');
  const [checking, setChecking] = useState(false);
  const auto = useRef(false);

  const trial = applied?.trialDays ?? null;
  const total = trial ? 0 : applied ? applied.final : price;

  const apply = useCallback(async (raw: string) => {
    const c = raw.trim();
    if (!c) {
      setApplied(null);
      setVmsg('');
      return;
    }
    setChecking(true);
    setVmsg('');
    try {
      const res = await fetch('/api/pay/voucher', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voucher: c }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) {
        setApplied(null);
        setVmsg(d.error || 'Voucher gagal dicek.');
      } else {
        setApplied({ code: d.code, lines: d.lines ?? [{ code: d.code, discount: d.discount }], discount: d.discount, final: d.final, trialDays: d.trialDays ?? null });
        setVmsg('');
      }
    } catch {
      setVmsg('Tidak ada koneksi. Coba lagi.');
    } finally {
      setChecking(false);
    }
  }, []);

  // Kode dari tautan promo (?voucher=KODE) langsung dicek.
  useEffect(() => {
    if (auto.current || !initialVoucher) return;
    auto.current = true;
    apply(initialVoucher);
  }, [initialVoucher, apply]);

  const create = useCallback(async (voucher: string | null, method: 'semua' | 'qris' = 'semua') => {
    setV({ kind: 'loading' });
    try {
      const res = await fetch('/api/pay/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voucher, method }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) return setV({ kind: 'error', msg: d.error || 'Gagal membuat kode bayar.' });
      if (d.status === 'paid') return setV({ kind: 'paid', trialDays: d.trialDays });
      if (d.payUrl) {
        window.location.href = d.payUrl; // halaman bayar Midtrans; kembali ke /bayar setelah selesai
        return;
      }
      setV({ kind: 'qr', orderId: d.orderId, qrUrl: d.qrUrl, amount: d.amount });
    } catch {
      setV({ kind: 'error', msg: 'Tidak ada koneksi. Coba lagi.' });
    }
  }, []);

  // Cek status tiap 4 detik selama kode QR tampil atau setelah kembali dari halaman bayar.
  const orderId = v.kind === 'qr' || v.kind === 'wait' ? v.orderId : null;
  useEffect(() => {
    if (!orderId) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/pay/status?order=${encodeURIComponent(orderId)}`, { cache: 'no-store' });
        const d = await res.json().catch(() => ({}));
        if (stop || !d.ok) return;
        setPolled(true);
        setPayUrl(typeof d.payUrl === 'string' ? d.payUrl : null);
        if (d.status === 'paid') setV({ kind: 'paid' });
        else if (d.status === 'expired' || d.status === 'failed') setV({ kind: 'expired' });
      } catch {
        /* coba lagi di putaran berikutnya */
      }
    };
    const t = setInterval(tick, 4000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [orderId]);

  if (v.kind === 'paid') {
    return (
      <div className="state" role="status">
        <div className="badge ok"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#128A4B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        <h2>{v.trialDays ? `Percobaan ${v.trialDays} hari dimulai` : total === 0 ? 'Voucher berhasil dipakai' : 'Pembayaran berhasil'}</h2>
        <p>Situsmu sudah terbit dan bisa dibuka siapa saja.</p>
        {v.trialDays ? <p>Setelah {v.trialDays} hari situs berhenti tampil. Bayar kapan saja dari dashboard untuk melanjutkan.</p> : null}
        <span className="site-link">{siteHref}</span>
        <div className="acts">
          <a className="btn primary" href={siteHref} target="_blank" rel="noopener noreferrer">Buka situs</a>
          <a className="btn" href="/dashboard">Ke dashboard</a>
        </div>
      </div>
    );
  }

  if (v.kind === 'loading') {
    return (
      <div className="state" role="status" aria-live="polite">
        <div className="badge wait"><svg className="spin" width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#FBD9B5" strokeWidth="3" /><path d="M21 12a9 9 0 00-9-9" fill="none" stroke="#E8760F" strokeWidth="3" strokeLinecap="round" /></svg></div>
        <h2>Menyiapkan pembayaran</h2>
        <p>Sebentar, kamu akan diarahkan ke halaman bayar.</p>
      </div>
    );
  }

  if (v.kind === 'wait') {
    const unfinished = backed || polled;
    return (
      <div className="state" role="status">
        <div className="badge wait"><svg className={unfinished ? '' : 'spin'} width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">{unfinished ? <path d="M12 6v6l4 2" fill="none" stroke="#E8760F" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /> : <><circle cx="12" cy="12" r="9" fill="none" stroke="#FBD9B5" strokeWidth="3" /><path d="M21 12a9 9 0 00-9-9" fill="none" stroke="#E8760F" strokeWidth="3" strokeLinecap="round" /></>}</svg></div>
        <h2>{unfinished ? (backed ? 'Pembayaran belum selesai' : 'Menunggu pembayaran') : 'Mengecek pembayaran...'}</h2>
        <p aria-live="polite">
          {unfinished
            ? 'Belum ada pembayaran yang kami terima. Kalau kamu sudah membayar atau memilih transfer virtual account, halaman ini otomatis berubah setelah bank mengonfirmasi (biasanya beberapa menit), dan bukti bayar dikirim ke emailmu. Kalau belum, lanjutkan pembayaran di bawah.'
            : 'Sebentar, kami cek ke Midtrans.'}
        </p>
        <div className="acts">
          {payUrl ? <a className="btn primary" href={payUrl}>Lanjutkan pembayaran</a> : null}
          <button type="button" className="btn" onClick={() => setV({ kind: 'form' })}>Buat pembayaran baru</button>
          <a className="btn ghost" href="/dashboard">Ke dashboard</a>
        </div>
      </div>
    );
  }

  if (v.kind === 'qr') {
    return (
      <div className="state">
        <p className="amt">{rp(v.amount)}</p>
        <div className="qrbox">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.qrUrl} width={260} height={260} alt="Kode QRIS untuk membayar" />
        </div>
        <ol className="steps">
          <li>Buka GoPay, OVO, DANA, ShopeePay, atau aplikasi m-banking.</li>
          <li>Pilih Scan atau Bayar, lalu arahkan ke kode di atas.</li>
          <li>Kalau membuka halaman ini dari HP yang sama, simpan gambar kode (tekan lama), lalu pilih &quot;unggah dari galeri&quot; di menu Scan.</li>
        </ol>
        <p aria-live="polite">Halaman ini otomatis berubah setelah pembayaran diterima. Kode berlaku beberapa menit.</p>
        <div className="acts"><button type="button" className="btn" onClick={() => setV({ kind: 'form' })}>Ganti metode atau voucher</button></div>
      </div>
    );
  }

  const blocked = checking || (!!code.trim() && !applied);
  return (
    <div>
      {v.kind === 'error' ? <p className="err" role="alert">{v.msg}</p> : null}
      {v.kind === 'expired' ? <p className="err" role="alert">Pembayaran sudah kedaluwarsa. Buat pembayaran baru untuk melanjutkan.</p> : null}
      <div className="fld">
        <label htmlFor="voucher">Kode voucher (opsional, boleh lebih dari satu)</label>
        <div className="row">
          <input id="voucher" type="text" value={code} maxLength={100} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="Contoh: KODE1, KODE2" onChange={(e) => { setCode(e.target.value.toUpperCase()); setApplied(null); setVmsg(''); }} />
          <button type="button" className="btn" disabled={checking || !code.trim()} onClick={() => apply(code)}>{checking ? 'Mengecek...' : 'Terapkan'}</button>
        </div>
        {vmsg ? <p className="okmsg" role="alert" style={{ color: '#8C1D18' }}>{vmsg}</p> : null}
        {applied && !vmsg ? <p className="okmsg" role="status" style={{ color: '#128A4B' }}>{applied.lines.length > 1 ? `${applied.lines.length} voucher terpasang.` : `Voucher ${applied.code} terpasang.`}</p> : null}
        {code.trim() && !applied && !checking ? <p className="okmsg">Tekan Terapkan dulu, atau kosongkan kode untuk membayar harga penuh.</p> : null}
      </div>
      <dl className="sum">
        {listPrice > price ? <div><dt>Harga normal</dt><dd><s>{rp(listPrice)}</s></dd></div> : null}
        {listPrice > price ? <div className="disc"><dt>Diskon promo</dt><dd>-{rp(listPrice - price)}</dd></div> : null}
        {applied && !trial ? applied.lines.map((l) => <div className="disc" key={l.code}><dt>Voucher ({l.code})</dt><dd>-{rp(l.discount)}</dd></div>) : null}
        {trial ? <div className="disc"><dt>Percobaan gratis ({applied!.code})</dt><dd>{trial} hari</dd></div> : null}
        <div className="tot"><dt>{trial ? 'Bayar hari ini' : 'Total'}</dt><dd>{rp(total)}</dd></div>
      </dl>
      {trial ? <p className="hint">Setelah {trial} hari situs berhenti tampil kecuali kamu melanjutkan dengan {rp(price)} per tahun.</p> : null}
      <button type="button" className="btn primary lg" disabled={blocked} onClick={() => create(applied ? applied.code : null, 'semua')}>
        {trial ? `Mulai percobaan ${trial} hari` : total === 0 ? 'Terbitkan situs' : `Bayar ${rp(total)}`}
      </button>
      {!trial && total > 0 ? (
        <>
          <div className="methods" aria-label="Metode pembayaran">
            {['GoPay', 'QRIS', 'BNI', 'BRI', 'Mandiri', 'Permata', 'CIMB', 'BSI'].map((m) => <span key={m}>{m}</span>)}
          </div>
          <p className="hint">Pilih metode di halaman pembayaran Midtrans. Metode yang tersedia mengikuti yang sedang aktif.</p>
          <div className="or">atau</div>
          <button type="button" className="btn lg" disabled={blocked} onClick={() => create(applied ? applied.code : null, 'qris')}>Tampilkan QRIS di halaman ini</button>
        </>
      ) : null}
    </div>
  );
}
