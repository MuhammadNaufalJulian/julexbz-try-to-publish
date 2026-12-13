import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { isAdminEmail, MODE } from '@/lib/config';
import { listApprovals } from '@/lib/approvals';
import AdminFrame from '@/components/AdminFrame';
import { decide } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Persetujuan | julexbz.com', robots: { index: false, follow: false } };

const when = (d: string) => new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });

export default async function Page() {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email) || MODE === 'single') notFound();
  const rows = await listApprovals();
  const pending = rows.filter((r) => r.status === 'pending');
  const done = rows.filter((r) => r.status !== 'pending');
  return (
    <AdminFrame active="persetujuan">
      <div className="perf">
        <h1>Persetujuan</h1>
        <p className="note">Hal yang menunggu keputusanmu sebelum dijalankan. Notifikasi dikirim ke WhatsApp admin.</p>
        <h2>Menunggu ({pending.length})</h2>
        {pending.length === 0 ? <p className="empty">Tidak ada yang menunggu.</p> : (
          <ul className="apv">
            {pending.map((a) => (
              <li key={a.id}>
                <b>{a.title}</b>
                <span className="sub">{a.summary}</span>
                <span className="sub">Diajukan {when(a.created_at)}</span>
                <form action={decide} className="apv-act">
                  <input type="hidden" name="id" value={a.id} />
                  <button className="btn primary" name="ok" value="1">Setujui dan kirim</button>
                  <button className="btn" name="ok" value="0">Tolak</button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <h2>Riwayat</h2>
        {done.length === 0 ? <p className="empty">Belum ada.</p> : (
          <ul className="apv done">
            {done.map((a) => (
              <li key={a.id}>
                <b>{a.title}</b>
                <span className="sub">{a.status === 'approved' ? 'Disetujui' : 'Ditolak'}{a.decided_at ? `, ${when(a.decided_at)}` : ''}{a.result ? `. ${a.result}` : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminFrame>
  );
}
