import { q } from './db';
import { adminEmails } from './config';
import { esc, layout, sendEmail } from './email';
import { rootUrl } from './home';
import { siteUrl } from './config';
import { rupiah } from './plans';
import { sendAdminWhatsApp } from './wa';
import { sendAdminTelegram } from './telegram';

export type Approval = { id: string; kind: string; title: string; summary: string; payload: Record<string, unknown>; status: string; result: string | null; created_at: string; decided_at: string | null };

// Beri tahu pemilik. Urutan: WhatsApp, lalu Telegram (gratis); kalau keduanya belum diatur atau gagal, kirim email ke ADMIN_EMAILS supaya tidak ada persetujuan yang terlewat.
export async function notifyAdmin(summary: string, path: string): Promise<void> {
  const link = rootUrl().replace(/\/$/, '') + path;
  if (await sendAdminWhatsApp(summary, link)) return;
  if (await sendAdminTelegram(summary, link)) return;
  const html = layout('Perlu persetujuanmu', `<p>${esc(summary)}</p>`, { href: link, label: 'Buka' });
  for (const to of adminEmails()) await sendEmail(to, 'Julexbz: ' + summary, html, `${summary}\n${link}`);
}

export async function createApproval(kind: string, title: string, summary: string, payload: object): Promise<string> {
  const rows = await q<{ id: string }>(`insert into approvals (kind, title, summary, payload) values ($1, $2, $3, $4::jsonb) returning id`, [kind, title, summary, JSON.stringify(payload)]);
  await notifyAdmin(title, '/admin/persetujuan');
  return rows[0].id;
}

export async function listApprovals(limit = 50): Promise<Approval[]> {
  return q<Approval>(`select id, kind, title, summary, payload, status, result, created_at, decided_at from approvals order by (status = 'pending') desc, created_at desc limit $1`, [limit]);
}

// ---------- Pengingat checkout yang belum dibayar ----------
export type ReminderItem = { order: string; email: string; name: string | null; slug: string; amount: number };

// Pesanan menunggu 1 jam sampai 2 hari, belum pernah diajukan, dan situsnya belum dibayar lewat pesanan lain.
export async function pendingReminderCandidates(): Promise<ReminderItem[]> {
  return q<ReminderItem>(
    `select o.id as order, u.email, u.name, s.slug, o.amount
     from orders o join users u on u.id = o.user_id join sites s on s.id = o.site_id
     where o.status = 'pending' and o.amount > 0 and o.reminder_asked_at is null
       and o.created_at < now() - interval '1 hour' and o.created_at > now() - interval '2 days'
       and not exists (select 1 from orders p where p.site_id = o.site_id and p.status = 'paid' and p.paid_at > o.created_at)
     order by o.created_at limit 30`,
  );
}

export async function proposeCheckoutReminders(): Promise<number> {
  const items = await pendingReminderCandidates();
  if (!items.length) return 0;
  await q(`update orders set reminder_asked_at = now() where id = any($1::text[])`, [items.map((i) => i.order)]);
  const list = items.map((i) => `${i.slug} (${rupiah(i.amount)})`).join(', ');
  await createApproval('checkout_reminder', `${items.length} pembayaran belum selesai. Kirim email pengingat?`, list, { items });
  return items.length;
}

export function reminderEmail(i: Pick<ReminderItem, 'name' | 'slug' | 'amount'>): { subject: string; html: string; text: string } {
  const root = rootUrl().replace(/\/$/, '');
  const hi = i.name ? `Halo ${esc(i.name)},` : 'Halo,';
  const body = `<p>${hi} pembayaran untuk situsmu <b>${esc(siteUrl(i.slug).replace(/^https?:\/\//, ''))}</b> belum selesai.</p><p>Situsmu akan terbit otomatis setelah pembayaran berhasil. Kalau kamu punya kode promo, masukkan di halaman pembayaran.</p><p style="font-size:13px;color:#666">Kalau sudah membayar atau tidak jadi, abaikan email ini. Ada kendala? Balas email ini atau hubungi kontak di julexbz.com.</p>`;
  return {
    subject: 'Pembayaranmu belum selesai',
    html: layout('Pembayaranmu belum selesai', body, { href: root + '/bayar', label: 'Lanjutkan pembayaran' }),
    text: `Pembayaran untuk situsmu ${siteUrl(i.slug)} belum selesai. Lanjutkan di ${root}/bayar. Kalau sudah membayar atau tidak jadi, abaikan email ini.`,
  };
}

async function runCheckoutReminders(payload: { items?: ReminderItem[] }): Promise<string> {
  const items = payload.items ?? [];
  let sent = 0, skipped = 0;
  for (const i of items) {
    // Cek ulang saat dijalankan: kalau sudah dibayar sejak diajukan, jangan dikirimi.
    const still = await q<{ id: string }>(`select id from orders where id = $1 and status = 'pending'`, [i.order]);
    if (!still.length) { skipped++; continue; }
    const m = reminderEmail(i);
    if (await sendEmail(i.email, m.subject, m.html, m.text)) sent++; else skipped++;
  }
  return `Terkirim ${sent}, dilewati ${skipped}`;
}

// ---------- Keputusan ----------
export async function decideApproval(id: string, approve: boolean): Promise<string> {
  const rows = await q<Approval>(`update approvals set status = $2, decided_at = now() where id = $1 and status = 'pending' returning id, kind, title, summary, payload, status, result, created_at, decided_at`, [id, approve ? 'approved' : 'rejected']);
  if (!rows.length) return 'Sudah diputuskan sebelumnya';
  if (!approve) return 'Ditolak';
  const a = rows[0];
  let result = 'Disetujui';
  try {
    if (a.kind === 'checkout_reminder') result = await runCheckoutReminders(a.payload as { items?: ReminderItem[] });
  } catch (e) {
    console.error('Menjalankan persetujuan gagal', e);
    result = 'Gagal dijalankan';
  }
  await q(`update approvals set result = $2 where id = $1`, [id, result]);
  return result;
}
