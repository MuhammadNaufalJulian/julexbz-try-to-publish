import { q } from './db';

// Statistik satu situs milik pelanggan. Hari dihitung dalam zona waktu Jakarta. Hanya membaca baris dengan slug situs itu.
const SINCE = `now() - make_interval(days => $2::int)`;
const TODAY = `(now() at time zone 'Asia/Jakarta')::date`;

export type SiteStats = {
  days: number;
  views: number;
  visitors: number;
  byDay: { day: string; views: number; visitors: number }[];
  sources: { ref: string; n: number }[];
  devices: { device: string; n: number }[];
  pages: { path: string; n: number }[];
  clicks: { label: string; n: number }[];
  out: { host: string; n: number }[];
};

export const CLICK_NAMES: Record<string, string> = {
  'simpan-kontak': 'Simpan kontak',
  'lihat-cv': 'Lihat CV',
  'kirim-pesan': 'Kirim pesan (formulir)',
};

export const PAGE_NAMES: Record<string, string> = { '/': 'Beranda situs', '/kartu': 'Kartu 3D', '/cv': 'CV' };

export function labelClick(l: string): string {
  return CLICK_NAMES[l] ?? l;
}
export function labelPage(p: string): string {
  return PAGE_NAMES[p] ?? p;
}

export async function getSiteStats(slug: string, days: number): Promise<SiteStats> {
  const p = [slug, days];
  const [tot, byDay, sources, devices, pages, clicks, out] = await Promise.all([
    q<{ views: number; visitors: number }>(
      `select count(*)::int as views, count(distinct visitor)::int as visitors from pageviews where slug = $1 and kind = 'view' and at >= ${SINCE}`, p),
    q<{ day: string; views: number; visitors: number }>(
      `select d::date as day, coalesce(x.views, 0)::int as views, coalesce(x.visitors, 0)::int as visitors
       from generate_series(${TODAY} - ($2::int - 1), ${TODAY}, interval '1 day') d
       left join (select (at at time zone 'Asia/Jakarta')::date as day, count(*) as views, count(distinct visitor) as visitors
                  from pageviews where slug = $1 and kind = 'view' and at >= now() - make_interval(days => $2::int + 1) group by 1) x on x.day = d::date
       order by 1`, p),
    q<{ ref: string; n: number }>(
      `select coalesce(ref, '(langsung atau tautan di bio)') as ref, count(*)::int as n from pageviews where slug = $1 and entry and at >= ${SINCE} group by 1 order by n desc limit 8`, p),
    q<{ device: string; n: number }>(
      `select coalesce(device, '?') as device, count(*)::int as n from pageviews where slug = $1 and kind = 'view' and at >= ${SINCE} group by 1 order by n desc`, p),
    q<{ path: string; n: number }>(
      `select path, count(*)::int as n from pageviews where slug = $1 and kind = 'view' and at >= ${SINCE} group by path order by n desc limit 8`, p),
    q<{ label: string; n: number }>(
      `select label, count(*)::int as n from pageviews where slug = $1 and kind = 'click' and at >= ${SINCE} group by label order by n desc limit 8`, p),
    q<{ host: string; n: number }>(
      `select label as host, count(*)::int as n from pageviews where slug = $1 and kind = 'out' and at >= ${SINCE} group by label order by n desc limit 8`, p),
  ]);
  return {
    days,
    views: Number(tot[0]?.views ?? 0),
    visitors: Number(tot[0]?.visitors ?? 0),
    byDay: byDay.map((r) => ({ day: String(r.day).slice(0, 10), views: Number(r.views), visitors: Number(r.visitors) })),
    sources, devices, pages, clicks, out,
  };
}
