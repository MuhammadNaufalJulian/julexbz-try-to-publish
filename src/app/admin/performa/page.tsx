import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { isAdminEmail, MODE } from '@/lib/config';
import AdminFrame from '@/components/AdminFrame';
import AutoRefresh from '@/components/AutoRefresh';
import { reconcilePending } from '@/lib/orders';
import { getStats, parseRange, RANGES, type Day } from '@/lib/stats';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Performa | julexbz.com', robots: { index: false, follow: false } };

const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const num = (n: number) => n.toLocaleString('id-ID');
const pct = (a: number, b: number) => (b > 0 ? `${((a / b) * 100).toFixed(1).replace('.', ',')}%` : '-');

function Bars({ data, fmt }: { data: Day[]; fmt: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars" role="img" aria-label="Grafik harian">
      {data.map((d) => (
        <div key={d.day} className="bar" title={`${d.day}: ${fmt(d.value)}`}>
          <i style={{ height: `${Math.max(2, (d.value / max) * 100)}%` }} />
        </div>
      ))}
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <p className="empty">Belum ada data.</p>;
  return (
    <table>
      <thead><tr>{head.map((h, i) => <th key={h} className={i ? 'r' : ''}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j ? 'r' : ''}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email) || MODE === 'single') notFound();
  const days = parseRange((await searchParams).hari);
  await reconcilePending();
  const s = await getStats(days);
  const at = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
  const since = s.trackingSince ? new Date(s.trackingSince).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

  return (
    <AdminFrame active="performa">
        <div className="perf">
          <div className="perf-top">
            <nav className="perf-range" aria-label="Rentang waktu">
              {RANGES.map((r) => <a key={r} href={`?hari=${r}`} className={r === days ? 'on' : ''} aria-current={r === days ? 'true' : undefined}>{r} hari</a>)}
            </nav>
          </div>
          <h1>Performa julexbz.com</h1>
          <AutoRefresh at={at} />
          <p className="note">Rentang: {days} hari terakhir, zona waktu Jakarta. Angka penjualan dan pengguna dari database pesanan. Angka kunjungan dan klik{since ? ` dicatat sejak ${since}` : ' belum ada (belum ada kunjungan tercatat)'}; tidak ada data sebelum fitur ini dipasang. Kunjungan dari bot, pengguna dengan Do Not Track, dan sebagian pemblokir iklan tidak terhitung, jadi angka sebenarnya bisa sedikit lebih tinggi.</p>

          <section>
            <h2>Penjualan</h2>
            <div className="cards">
              <div className="card"><span>Pendapatan</span><b>{rp(s.sales.revenue)}</b><small>{s.sales.paid} pesanan lunas</small></div>
              <div className="card"><span>Rata-rata per pesanan</span><b>{s.sales.paid ? rp(s.sales.revenue / s.sales.paid) : '-'}</b><small>setelah diskon</small></div>
              <div className="card"><span>Total diskon diberikan</span><b>{rp(s.sales.discount)}</b><small>voucher dan referral</small></div>
              <div className="card"><span>Gratis (voucher 100% dan percobaan)</span><b>{num(s.sales.free)}</b><small>tidak masuk pendapatan</small></div>
              <div className="card"><span>Menunggu bayar</span><b>{num(s.sales.pending)}</b><small>{num(s.sales.failed)} gagal atau kedaluwarsa</small></div>
              <div className="card"><span>Sepanjang waktu</span><b>{rp(s.sales.revenueAll)}</b><small>{num(s.sales.paidAll)} pesanan lunas</small></div>
            </div>
            <h3>Pendapatan per hari</h3>
            <Bars data={s.salesByDay} fmt={rp} />
            <h3>Voucher yang dipakai (pesanan lunas)</h3>
            <Table head={['Kode', 'Dipakai']} rows={s.vouchers.map((v) => [v.code, v.n])} />
          </section>

          <section>
            <h2>Pengguna</h2>
            <div className="cards">
              <div className="card"><span>Pendaftar baru</span><b>{num(s.users.signups)}</b><small>dalam {days} hari</small></div>
              <div className="card"><span>Situs pro aktif</span><b>{num(s.users.activePro)}</b><small>berlangganan sekarang</small></div>
              <div className="card"><span>Total akun</span><b>{num(s.users.totalUsers)}</b><small>sepanjang waktu</small></div>
            </div>
          </section>

          <section>
            <h2>Kunjungan</h2>
            <div className="cards">
              <div className="card"><span>Tampilan halaman</span><b>{num(s.traffic.views)}</b><small>{num(s.traffic.rootViews)} di julexbz.com, {num(s.traffic.siteViews)} di situs pembeli</small></div>
              <div className="card"><span>Pengunjung (unik per hari)</span><b>{num(s.traffic.visitors)}</b><small>orang yang sama di hari berbeda dihitung lagi</small></div>
            </div>
            <h3>Tampilan per hari</h3>
            <Bars data={s.viewsByDay} fmt={num} />

            <h3>Corong: dari kunjungan ke pembayaran (julexbz.com)</h3>
            <Table
              head={['Tahap', 'Jumlah', 'Dari tahap sebelumnya']}
              rows={[
                ['Pengunjung beranda', num(s.funnel.home), '-'],
                ['Membuka halaman daftar', num(s.funnel.daftarPage), pct(s.funnel.daftarPage, s.funnel.home)],
                ['Akun baru dibuat', num(s.funnel.signups), pct(s.funnel.signups, s.funnel.daftarPage)],
                ['Membuka halaman bayar', num(s.funnel.bayarPage), pct(s.funnel.bayarPage, s.funnel.signups)],
                ['Pesanan lunas', num(s.funnel.paid), pct(s.funnel.paid, s.funnel.bayarPage)],
              ]}
            />
            <p className="note">Tahap-tahap ini dihitung terpisah, jadi persentase di antara tahap adalah perkiraan kasar (orang bisa mendaftar atau membayar di hari lain dari kunjungan pertamanya).</p>

            <div className="two">
              <div><h3>Halaman terbanyak (julexbz.com)</h3><Table head={['Halaman', 'Tampilan']} rows={s.pages.map((r) => [r.path, num(r.n)])} /></div>
              <div><h3>Asal pengunjung</h3><Table head={['Sumber', 'Kunjungan masuk']} rows={s.sources.map((r) => [r.ref, num(r.n)])} /></div>
            </div>
            <div className="two">
              <div><h3>Situs pembeli paling dibuka</h3><Table head={['Alamat', 'Tampilan', 'Pengunjung']} rows={s.sites.map((r) => [r.slug, num(r.views), num(r.visitors)])} /></div>
              <div><h3>Perangkat</h3><Table head={['Jenis', 'Tampilan']} rows={s.devices.map((r) => [r.device, num(r.n)])} /></div>
            </div>
            <h3>Klik</h3>
            <Table head={['Jenis', 'Tujuan atau tombol', 'Klik']} rows={s.clicks.map((r) => [r.kind === 'out' ? 'Tautan keluar' : 'Tombol', r.label, num(r.n)])} />
          </section>
        </div>
    </AdminFrame>
  );
}
