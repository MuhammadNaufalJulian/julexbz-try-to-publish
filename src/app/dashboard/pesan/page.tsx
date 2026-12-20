import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getSiteByUserId } from '@/lib/sites';
import { inboxEnabled, listMessages } from '@/lib/inbox';
import { readAll, removeMessage, toggleInbox } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kotak masuk | julexbz.com', robots: { index: false, follow: false } };

const TGL = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });

export default async function Page() {
  const user = (await auth())?.user;
  if (!user?.id) redirect('/masuk');
  const site = await getSiteByUserId(user.id);
  if (!site) redirect('/dashboard');
  const [msgs, on] = await Promise.all([listMessages(site.id), inboxEnabled(site.id)]);
  const unread = msgs.filter((m) => !m.read).length;

  return (
    <div className="jxapp stats-page">
      <div className="ribbon" aria-hidden="true" />
      <div className="pad">
        <header className="ed-top">
          <Link className="brand" href="/dashboard">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" width={30} height={30} alt="" />
            <strong>Kotak masuk</strong>
          </Link>
          <Link className="btn" href="/dashboard">Kembali</Link>
          {unread > 0 ? <form action={readAll}><button className="btn" type="submit">Tandai semua dibaca</button></form> : null}
        </header>

        <form action={toggleInbox} className="st-card inbox-set">
          <input type="hidden" name="on" value={on ? '0' : '1'} />
          <p>Formulir kontak di situsmu sedang <b>{on ? 'aktif' : 'nonaktif'}</b>. Pesan dikirim juga ke email akunmu ({user.email}).</p>
          <button className="btn" type="submit">{on ? 'Matikan formulir' : 'Aktifkan formulir'}</button>
        </form>

        {msgs.length === 0 ? <p className="st-empty">Belum ada pesan.</p> : (
          <ul className="inbox">
            {msgs.map((m) => (
              <li key={m.id} className={m.read ? '' : 'new'}>
                <div className="inbox-h"><b>{m.name}</b><span>{TGL.format(new Date(m.createdAt))}</span></div>
                <a href={`mailto:${m.email}`}>{m.email}</a>
                <p>{m.body}</p>
                <form action={removeMessage}><input type="hidden" name="id" value={m.id} /><button className="btn sm" type="submit">Hapus</button></form>
              </li>
            ))}
          </ul>
        )}
        <p className="st-note">Pesan disimpan sampai kamu hapus atau situs dihapus. Hati-hati dengan tautan dan lampiran dari pengirim yang tidak kamu kenal.</p>
      </div>
    </div>
  );
}
