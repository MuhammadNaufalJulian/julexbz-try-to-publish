import Link from 'next/link';
import { PRO, rupiah } from '@/lib/plans';
import { TEMPLATES } from '@/lib/templates';
import { THEMES } from '@/lib/themes';
import { ROOT_DOMAIN } from '@/lib/config';
import { LANDINGS } from '@/lib/landings';
import PaketSlides from './PaketSlides';

const FEATURES: { t: string; d: string }[] = [
  { t: 'Situs pribadi di alamat namamu', d: `namamu.${ROOT_DOMAIN}, terbit otomatis setelah pembayaran berhasil.` },
  { t: 'Kartu nama 3D', d: 'Depan dan belakang, bisa ditarik dan dibalik. Bagikan lewat satu tautan.' },
  { t: `${TEMPLATES.length} template`, d: 'Dari klasik sampai playful, termasuk gamer, streamer, kreator konten, dan profesi tertentu.' },
  { t: `${THEMES.length} warna utama`, d: 'Pilih yang cocok dengan citramu. Mode gelap mengikuti perangkat pengunjung.' },
  { t: 'CV siap unduh', d: 'Ekspor profilmu ke PDF kapan saja, selalu dari data terbaru.' },
  { t: 'Dashboard edit', d: 'Ganti foto, teks, proyek, dan pengalaman tanpa coding. Pratinjau langsung terlihat.' },
  { t: 'Simpan kontak', d: 'Pengunjung bisa menyimpan kontakmu ke ponsel mereka dengan satu ketukan.' },
  { t: 'Siap dicari di Google', d: 'Judul, deskripsi, dan data terstruktur disiapkan, plus daftar periksa SEO di editor.' },
  { t: 'Rapi di HP', d: 'Cocok dibuka dari tautan di bio atau kartu nama cetak.' },
  { t: 'Bayar sesukamu', d: 'GoPay, QRIS, atau transfer bank (BNI, BRI, Mandiri, Permata, CIMB, BSI).' },
];

export default function PaketPoster() {
  return (
    <div className="jxauth poster-page">
      <div className="ribbon" aria-hidden="true" />
      <header className="top">
        <Link className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" width={36} height={36} alt="" />
          <span>julexbz</span>
        </Link>
      </header>
      <main>
        <article className="poster">
          <div className="poster-head">
            <span className="poster-badge">Grand Opening</span>
            <h1>Semua ini jadi milikmu</h1>
            <p>Satu paket untuk situs, kartu 3D, dan CV dalam satu alamat namamu.</p>
            <p className="poster-price" aria-label="Harga">
              <s>{rupiah(PRO.listAmount)}</s>
              <b>{rupiah(PRO.amount)}</b>
              <span>per tahun</span>
            </p>
          </div>

          <PaketSlides domain={ROOT_DOMAIN} templates={TEMPLATES.length} swatches={THEMES.map((t) => t.swatch)} price={rupiah(PRO.amount)} was={rupiah(PRO.listAmount)} />

          <details className="poster-all">
            <summary>Lihat semua {FEATURES.length} fitur</summary>
            <ul className="poster-feats">
              {FEATURES.map((f, i) => (
                <li key={f.t}>
                  <span className="n" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h2>{f.t}</h2>
                    <p>{f.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </details>

          <div className="poster-cta">
            <Link className="btn primary lg" href="/daftar" data-track="paket-buat-situs">Buat situs kamu sekarang</Link>
            <Link className="btn lg" href="/masuk" data-track="paket-masuk">Sudah punya akun? Masuk</Link>
          </div>
          <p className="poster-note">Punya kode promo? Masukkan saat pembayaran. Kode dipisah koma kalau lebih dari satu.</p>
        <nav className="poster-links" aria-label="Pelajari lebih lanjut">
          {LANDINGS.map((l) => <Link key={l.slug} href={`/${l.slug}`}>{l.h1}</Link>)}
        </nav>
        </article>
      </main>
      <p className="powered">&copy; julexbz.com</p>
    </div>
  );
}
