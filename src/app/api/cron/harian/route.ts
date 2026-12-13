import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { proposeCheckoutReminders, notifyAdmin } from '@/lib/approvals';
import { adminEmails } from '@/lib/config';
import { esc, layout, sendEmail } from '@/lib/email';
import { getStats } from '@/lib/stats';
import { rupiah } from '@/lib/plans';
import { rootUrl } from '@/lib/home';

export const dynamic = 'force-dynamic';

// Dipanggil Vercel Cron tiap pagi. (1) Ajukan email pengingat checkout untuk disetujui pemilik lewat WhatsApp.
// (2) Hari Senin, kirim ringkasan mingguan ke email admin dan beri tahu lewat WhatsApp.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get('authorization') ?? '';
  const want = `Bearer ${secret ?? ''}`;
  const ok = Boolean(secret) && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok) return new NextResponse('Not found', { status: 404 });

  const proposed = await proposeCheckoutReminders();

  let digest = false;
  const dow = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Asia/Jakarta' }).format(new Date());
  if (dow === 'Mon') {
    const s = await getStats(7);
    const rows: [string, string][] = [
      ['Pendapatan 7 hari', rupiah(s.sales.revenue)],
      ['Pesanan lunas', String(s.sales.paid)],
      ['Menunggu bayar', String(s.sales.pending)],
      ['Pendaftar baru', String(s.users.signups)],
      ['Pengunjung unik', String(s.traffic.visitors)],
      ['Funnel: beranda, daftar, bayar, lunas', `${s.funnel.home}, ${s.funnel.signups}, ${s.funnel.bayarPage}, ${s.funnel.paid}`],
    ];
    const table = `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows.map(([k, v]) => `<tr><td style="padding:6px 0;color:#666">${esc(k)}</td><td style="padding:6px 0;text-align:right"><b>${esc(v)}</b></td></tr>`).join('')}</table>`;
    const link = rootUrl().replace(/\/$/, '') + '/admin/performa';
    const html = layout('Ringkasan mingguan julexbz.com', table, { href: link, label: 'Buka Performa' });
    for (const to of adminEmails()) await sendEmail(to, 'Ringkasan mingguan julexbz.com', html, rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n${link}`);
    await notifyAdmin(`Ringkasan mingguan siap: ${rupiah(s.sales.revenue)} dari ${s.sales.paid} pesanan`, '/admin/performa');
    digest = true;
  }
  return NextResponse.json({ proposed, digest });
}
