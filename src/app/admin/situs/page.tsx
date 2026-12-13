import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { isAdminEmail, MODE, siteUrl } from '@/lib/config';
import { q } from '@/lib/db';
import AdminFrame from '@/components/AdminFrame';
import AutoRefresh from '@/components/AutoRefresh';
import { reconcilePending } from '@/lib/orders';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Situs | julexbz.com', robots: { index: false, follow: false } };

type Row = { slug: string; plan: string; published: boolean; plan_expires_at: string | null; created_at: string; name: string | null; email: string; owner: string | null };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }) : '-');

// Status langganan dari plan dan tanggal berakhir.
function status(r: Row, now: number): { label: string; cls: string } {
  const exp = r.plan_expires_at ? new Date(r.plan_expires_at).getTime() : null;
  if (r.plan === 'pro') return exp && exp < now ? { label: 'Berakhir', cls: 'off' } : { label: 'Berlangganan', cls: 'ok' };
  if (r.plan === 'trial') return exp && exp < now ? { label: 'Percobaan habis', cls: 'off' } : { label: 'Percobaan', cls: 'try' };
  return { label: 'Gratis', cls: 'free' };
}

export default async function Page() {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email) || MODE === 'single') notFound();
  await reconcilePending();
  const rows = await q<Row>(
    `select s.slug, s.plan, s.published, s.plan_expires_at, s.created_at, s.content->>'name' as name, u.email, u.name as owner
     from sites s join users u on u.id = s.user_id
     order by (s.plan = 'pro') desc, s.created_at desc`,
  );
  const now = Date.now();
  const st = rows.map((r) => ({ r, s: status(r, now) }));
  const count = (l: string) => st.filter((x) => x.s.label === l).length;
  const at = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');

  return (
    <AdminFrame active="situs">
      <div className="perf">
        <h1>Situs pengguna</h1>
        <AutoRefresh at={at} />
        <div className="cards">
          <div className="card"><span>Total situs</span><b>{rows.length}</b><small>semua akun</small></div>
          <div className="card"><span>Berlangganan</span><b>{count('Berlangganan')}</b><small>paket pro aktif</small></div>
          <div className="card"><span>Percobaan</span><b>{count('Percobaan')}</b><small>belum bayar</small></div>
          <div className="card"><span>Gratis atau berakhir</span><b>{count('Gratis') + count('Berakhir') + count('Percobaan habis')}</b><small>belum atau tidak lagi aktif</small></div>
        </div>
        <h2>Daftar situs</h2>
        {rows.length === 0 ? <p className="empty">Belum ada situs.</p> : (
          <div className="tw">
            <table>
              <thead><tr><th>Situs</th><th>Pemilik</th><th>Status</th><th className="r">Berakhir</th><th className="r">Dibuat</th></tr></thead>
              <tbody>
                {st.map(({ r, s }) => (
                  <tr key={r.slug}>
                    <td><a href={siteUrl(r.slug)} target="_blank" rel="noopener noreferrer"><b>{r.slug}</b></a>{r.name ? <small className="sub">{r.name}</small> : null}</td>
                    <td>{r.owner || '-'}<small className="sub">{r.email}</small></td>
                    <td><span className={`st-pill ${s.cls}`}>{s.label}</span>{!r.published ? <small className="sub">tidak tampil</small> : null}</td>
                    <td className="r">{fmt(r.plan_expires_at)}</td>
                    <td className="r">{fmt(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="note">Halaman ini hanya bisa dilihat admin. Email pengguna jangan dibagikan atau dipakai selain untuk mengelola layanan.</p>
      </div>
    </AdminFrame>
  );
}
