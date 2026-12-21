import { q } from './db';
import { esc, layout, sendEmail } from './email';
import type { MsgInput } from './inboxCore';

export type Message = { id: string; name: string; email: string; body: string; read: boolean; createdAt: string };

export async function inboxEnabled(siteId: string): Promise<boolean> {
  try {
    const rows = await q<{ inbox: boolean }>('select inbox from sites where id = $1', [siteId]);
    return rows[0]?.inbox !== false;
  } catch {
    return false; // kolom belum dimigrasi: formulir disembunyikan, halaman tetap tampil
  }
}

export async function setInbox(userId: string, on: boolean): Promise<void> {
  await q('update sites set inbox = $2 where user_id = $1', [userId, on]);
}

// Menyimpan pesan lalu memberi tahu pemilik lewat email akunnya. Email hanya pernah dikirim ke pemilik situs, tidak ke alamat dari pengunjung.
export async function saveMessage(siteId: string, m: MsgInput): Promise<void> {
  await q('insert into messages (site_id, name, email, body) values ($1, $2, $3, $4)', [siteId, m.name, m.email, m.body]);
  const rows = await q<{ email: string; slug: string }>('select u.email, s.slug from sites s join users u on u.id = s.user_id where s.id = $1', [siteId]);
  const owner = rows[0];
  if (!owner) return;
  const root = process.env.NEXT_PUBLIC_ROOT_URL || 'https://julexbz.com';
  const body = `<p>Seseorang mengirim pesan lewat situsmu (${esc(owner.slug)}).</p><p><b>Nama:</b> ${esc(m.name)}<br><b>Email:</b> ${esc(m.email)}</p><blockquote style="margin:12px 0;padding:8px 12px;border-left:3px solid #E8760F;white-space:pre-wrap">${esc(m.body)}</blockquote><p style="color:#888;font-size:13px">Balas langsung ke email pengirim di atas. Hati-hati dengan tautan dan lampiran dari orang yang tidak kamu kenal.</p>`;
  const text = `Pesan baru lewat situsmu (${owner.slug})\nNama: ${m.name}\nEmail: ${m.email}\n\n${m.body}`;
  await sendEmail(owner.email, `Pesan baru dari ${m.name.slice(0, 40)}`, layout('Pesan baru di situsmu', body, { href: root.replace(/\/$/, '') + '/dashboard/pesan', label: 'Buka kotak masuk' }), text);
}

export async function listMessages(siteId: string, limit = 100): Promise<Message[]> {
  const rows = await q<{ id: string; name: string; email: string; body: string; read: boolean; created_at: Date | string }>(
    'select id, name, email, body, read, created_at from messages where site_id = $1 order by created_at desc limit $2', [siteId, limit]);
  return rows.map((r) => ({ id: r.id, name: r.name, email: r.email, body: r.body, read: r.read, createdAt: new Date(r.created_at).toISOString() }));
}

export async function unreadCount(siteId: string): Promise<number> {
  try {
    const rows = await q<{ n: number }>('select count(*)::int as n from messages where site_id = $1 and read = false', [siteId]);
    return rows[0]?.n ?? 0;
  } catch {
    return 0; // tabel messages belum dimigrasi
  }
}

export async function markAllRead(siteId: string): Promise<void> {
  await q('update messages set read = true where site_id = $1 and read = false', [siteId]);
}

export async function deleteMessage(siteId: string, id: string): Promise<void> {
  await q('delete from messages where site_id = $1 and id = $2', [siteId, id]);
}
