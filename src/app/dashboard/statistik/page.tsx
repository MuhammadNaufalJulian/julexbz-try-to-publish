import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getSiteByUserId } from '@/lib/sites';
import { siteUrl } from '@/lib/config';
import { parseRange, RANGES } from '@/lib/stats';
import { getSiteStats, labelClick, labelPage } from '@/lib/siteStats';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Statistik situs | julexbz.com', robots: { index: false, follow: false } };

const num = (n: number) => n.toLocaleString('id-ID');
const DEVICE: Record<string, string> = { hp: 'HP', desktop: 'Komputer', tablet: 'Tablet' };

function List({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="st-card">
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="st-empty">{empty}</p> : (
        <ul>
          {rows.map(([k, n]) => (
            <li key={k}><span>{k}</span><b>{num(n)}</b><i style={{ width: `${(n / max) * 100}%` }} /></li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ [k: string]: string | string[] | undefined }> }) {
  const user = (await auth())?.user;
  if (!user?.id) redirect('/masuk');
  const site = await getSiteByUserId(user.id);
  if (!site) redirect('/dashboard');
  const days = parseRange((await searchParams).hari);
  const s = await getSiteStats(site.slug, days);
  const max = Math.max(1, ...s.byDay.map((d) => d.views));

  return (
    <div className="jxapp stats-page">
      <div className="ribbon" aria-hidden="true" />
      <div className="pad">
        <header className="ed-top">
          <Link className="brand" href="/dashboard">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" width={30} height={30} alt="" />
            <strong>Statistik situs</strong>
          </Link>
          <Link className="btn" href="/dashboard">Kembali</Link>
          {site.published ? <a className="btn" href={siteUrl(site.slug)} target="_blank" rel="noopener noreferrer">Buka situs</a> : null}
        </header>

        <nav className="st-range" aria-label="Rentang waktu">
          {RANGES.map((r) => (
            <Link key={r} href={`/dashboard/statistik?hari=${r}`} className={r === days ? 'on' : ''} aria-current={r === days ? 'true' : undefined}>{r} hari</Link>
          ))}
        </nav>

        <div className="st-kpi">
          <div><small>Kunjungan</small><b>{num(s.views)}</b></div>
          <div><small>Pengunjung unik</small><b>{num(s.visitors)}</b></div>
          <div><small>Rata-rata per hari</small><b>{num(Math.round(s.views / s.days))}</b></div>
        </div>

        <section className="st-card">
          <h2>Kunjungan per hari</h2>
          <div className="st-bars" role="img" aria-label="Grafik kunjungan harian">
            {s.byDay.map((d) => (
              <div key={d.day} title={`${d.day}: ${d.views} kunjungan, ${d.visitors} pengunjung`}><i style={{ height: `${Math.max(2, (d.views / max) * 100)}%` }} /></div>
            ))}
          </div>
        </section>

        <div className="st-grid">
          <List title="Halaman yang dibuka" rows={s.pages.map((r) => [labelPage(r.path), r.n])} empty="Belum ada kunjungan." />
          <List title="Dari mana pengunjung datang" rows={s.sources.map((r) => [r.ref, r.n])} empty="Belum ada data." />
          <List title="Tombol yang diklik" rows={s.clicks.map((r) => [labelClick(r.label), r.n])} empty="Belum ada klik." />
          <List title="Tautan keluar yang diklik" rows={s.out.map((r) => [r.host, r.n])} empty="Belum ada klik." />
          <List title="Perangkat" rows={s.devices.map((r) => [DEVICE[r.device] ?? r.device, r.n])} empty="Belum ada data." />
        </div>

        <p className="st-note">Dihitung tanpa cookie dan tanpa menyimpan alamat IP. Halaman Dashboard dan admin tidak dihitung. Pengunjung dibedakan lewat kode acak yang berganti tiap hari, jadi orang yang sama bisa terhitung lagi di hari lain. Bot dan pengaturan "Do Not Track" dikecualikan.</p>
      </div>
    </div>
  );
}
