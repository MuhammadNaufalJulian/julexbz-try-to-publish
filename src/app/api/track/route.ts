import { headers } from 'next/headers';
import { q } from '@/lib/db';
import { slugFromHost } from '@/lib/slug';
import { cleanLabel, cleanPath, deviceOf, isBot, refHost, visitorHash } from '@/lib/track';

export const dynamic = 'force-dynamic';

const KINDS = new Set(['view', 'click', 'out']);

// Selalu menjawab 204 supaya tidak membocorkan alasan penolakan. Kegagalan mencatat tidak boleh mengganggu pengunjung.
export async function POST(req: Request) {
  try {
    const h = await headers();
    const ua = h.get('user-agent') || '';
    if (isBot(ua)) return new Response(null, { status: 204 });

    const body = (await req.json().catch(() => null)) as { k?: unknown; p?: unknown; l?: unknown; r?: unknown; f?: unknown } | null;
    if (!body || typeof body.k !== 'string' || !KINDS.has(body.k)) return new Response(null, { status: 204 });
    const path = cleanPath(body.p);
    if (!path) return new Response(null, { status: 204 });

    const root = process.env.ROOT_DOMAIN || 'localhost:3000';
    const host = (h.get('host') || '').toLowerCase().split(':')[0].slice(0, 100);
    const slug = process.env.MODE === 'single' ? null : slugFromHost(h.get('host') || '', root);
    const label = cleanLabel(body.l);
    if (body.k !== 'view' && !label) return new Response(null, { status: 204 });
    // Klik keluar ke domain sendiri tidak berarti.
    if (body.k === 'out' && label && (label === root.split(':')[0] || label.endsWith('.' + root.split(':')[0]))) return new Response(null, { status: 204 });

    const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'x';
    const day = new Date().toISOString().slice(0, 10);
    const visitor = visitorHash(process.env.AUTH_SECRET || 'x', day, ip, ua);

    // Pembatas kasar: satu pengunjung tidak mungkin menghasilkan lebih dari 60 catatan per menit.
    const n = await q<{ n: number }>(`select count(*)::int as n from pageviews where visitor = $1 and at > now() - interval '1 minute'`, [visitor]);
    if ((n[0]?.n ?? 0) >= 60) return new Response(null, { status: 204 });

    const entry = body.k === 'view' && body.f === true;
    await q(
      `insert into pageviews (host, slug, path, kind, label, ref, entry, device, visitor) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [host, slug, path, body.k, label, entry ? refHost(body.r, root) : null, entry, deviceOf(ua), visitor],
    );
  } catch (e) {
    console.error('Gagal mencatat kunjungan', e);
  }
  return new Response(null, { status: 204 });
}
