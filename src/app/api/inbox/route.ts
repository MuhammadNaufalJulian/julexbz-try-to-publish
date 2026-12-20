import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSiteBySlug } from '@/lib/sites';
import { slugFromHost } from '@/lib/slug';
import { inboxEnabled, saveMessage } from '@/lib/inbox';
import { validateMessage } from '@/lib/inboxCore';
import { isBot, visitorHash } from '@/lib/track';
import { isLimited, recordAttempt } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// Menerima pesan dari pengunjung situs. Situs ditentukan dari host (subdomain), bukan dari isi permintaan.
export async function POST(req: Request) {
  const h = await headers();
  const ua = h.get('user-agent') || '';
  if (isBot(ua)) return fail('Ditolak.', 403);
  if (Number(h.get('content-length') ?? '0') > 8_000) return fail('Pesan terlalu panjang.', 413);

  const slug = process.env.MODE === 'single' ? null : slugFromHost(h.get('host') || '', process.env.ROOT_DOMAIN || 'localhost:3000');
  if (!slug) return fail('Formulir tidak tersedia di alamat ini.', 404);
  const site = await getSiteBySlug(slug);
  if (!site || !site.published || !(await inboxEnabled(site.id))) return fail('Formulir tidak tersedia.', 404);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail('Data tidak terbaca.');
  }
  // Kolom jebakan: manusia tidak melihatnya. Bot yang mengisi dianggap berhasil supaya tidak mencoba lagi.
  if (typeof body.website === 'string' && body.website.trim() !== '') return NextResponse.json({ ok: true });

  const v = validateMessage(body);
  if (!v.ok) return fail(v.error);

  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'x';
  const who = `msg:${visitorHash(process.env.AUTH_SECRET || 'x', new Date().toISOString().slice(0, 10), ip, ua)}`;
  const perSite = `msgsite:${site.id}`;
  if (await isLimited(who, 3, 3600)) return fail('Terlalu sering mengirim. Coba lagi nanti.', 429);
  if (await isLimited(perSite, 20, 86400)) return fail('Kotak masuk penuh untuk hari ini. Coba lagi besok.', 429);
  await recordAttempt(who);
  await recordAttempt(perSite);

  await saveMessage(site.id, v.value);
  return NextResponse.json({ ok: true });
}
