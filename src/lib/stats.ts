import { q } from './db';

// Semua angka diambil langsung dari database. Hari dihitung dalam zona waktu Jakarta.
export const RANGES = [7, 30, 90] as const;
export function parseRange(raw: unknown): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return (RANGES as readonly number[]).includes(n) ? n : 30;
}

const SINCE = `now() - make_interval(days => $1::int)`;
const TODAY = `(now() at time zone 'Asia/Jakarta')::date`;

export type Day = { day: string; value: number; value2?: number };

export type Stats = {
  days: number;
  sales: { revenue: number; paid: number; free: number; pending: number; failed: number; discount: number; revenueAll: number; paidAll: number };
  salesByDay: Day[];
  vouchers: { code: string; n: number }[];
  users: { signups: number; activePro: number; totalUsers: number };
  traffic: { views: number; visitors: number; rootViews: number; siteViews: number };
  viewsByDay: Day[];
  funnel: { home: number; daftarPage: number; signups: number; bayarPage: number; paid: number };
  pages: { path: string; n: number }[];
  sources: { ref: string; n: number }[];
  devices: { device: string; n: number }[];
  sites: { slug: string; views: number; visitors: number }[];
  clicks: { kind: string; label: string; n: number }[];
  trackingSince: string | null;
};

export async function getStats(days: number): Promise<Stats> {
  const p = [days];
  const [s, sAll, users, tr, funnelV, firstView] = await Promise.all([
    q<Record<string, number>>(
      `with p as (select ${SINCE} as since)
       select
         coalesce(sum(amount) filter (where status = 'paid' and amount > 0 and paid_at >= since), 0)::bigint as revenue,
         (count(*) filter (where status = 'paid' and amount > 0 and paid_at >= since))::int as paid,
         (count(*) filter (where status = 'paid' and amount = 0 and paid_at >= since))::int as free,
         (count(*) filter (where status = 'pending' and created_at >= since))::int as pending,
         (count(*) filter (where status in ('failed', 'expired') and created_at >= since))::int as failed,
         coalesce(sum(discount) filter (where status = 'paid' and paid_at >= since), 0)::bigint as discount
       from orders, p`, p),
    q<Record<string, number>>(`select coalesce(sum(amount), 0)::bigint as revenue, count(*)::int as paid from orders where status = 'paid' and amount > 0`),
    q<Record<string, number>>(
      `select
         (select count(*)::int from users where created_at >= ${SINCE}) as signups,
         (select count(*)::int from users) as total,
         (select count(*)::int from sites where plan = 'pro' and published and (plan_expires_at is null or plan_expires_at > now())) as active_pro`, p),
    q<Record<string, number>>(
      `select
         (count(*) filter (where kind = 'view'))::int as views,
         (count(distinct visitor) filter (where kind = 'view'))::int as visitors,
         (count(*) filter (where kind = 'view' and slug is null))::int as root_views,
         (count(*) filter (where kind = 'view' and slug is not null))::int as site_views
       from pageviews where at >= ${SINCE}`, p),
    q<Record<string, number>>(
      `select
         (count(distinct visitor) filter (where slug is null and kind = 'view' and path = '/'))::int as home,
         (count(distinct visitor) filter (where slug is null and kind = 'view' and path = '/daftar'))::int as daftar,
         (count(distinct visitor) filter (where slug is null and kind = 'view' and path = '/bayar'))::int as bayar
       from pageviews where at >= ${SINCE}`, p),
    q<{ at: string | null }>(`select min(at) as at from pageviews`),
  ]);

  const series = (rows: { day: string; v: number; v2?: number }[]): Day[] => rows.map((r) => ({ day: String(r.day).slice(0, 10), value: Number(r.v), value2: r.v2 === undefined ? undefined : Number(r.v2) }));
  const [salesDay, viewsDay, vouchers, pages, sources, devices, sites, clicks] = await Promise.all([
    q<{ day: string; v: number; v2: number }>(
      `select d::date as day, coalesce(x.rev, 0)::bigint as v, coalesce(x.n, 0)::int as v2
       from generate_series(${TODAY} - ($1::int - 1), ${TODAY}, interval '1 day') d
       left join (select (paid_at at time zone 'Asia/Jakarta')::date as day, sum(amount) as rev, count(*) as n
                  from orders where status = 'paid' and amount > 0 and paid_at >= now() - make_interval(days => $1::int + 1) group by 1) x on x.day = d::date
       order by 1`, p),
    q<{ day: string; v: number; v2: number }>(
      `select d::date as day, coalesce(x.views, 0)::int as v, coalesce(x.visitors, 0)::int as v2
       from generate_series(${TODAY} - ($1::int - 1), ${TODAY}, interval '1 day') d
       left join (select (at at time zone 'Asia/Jakarta')::date as day, count(*) as views, count(distinct visitor) as visitors
                  from pageviews where kind = 'view' and at >= now() - make_interval(days => $1::int + 1) group by 1) x on x.day = d::date
       order by 1`, p),
    q<{ code: string; n: number }>(
      `select c as code, count(*)::int as n from orders o, unnest(string_to_array(o.voucher_code, ',')) c
       where o.status = 'paid' and o.paid_at >= ${SINCE} and o.voucher_code is not null group by c order by n desc limit 10`, p),
    q<{ path: string; n: number }>(
      `select path, count(*)::int as n from pageviews where kind = 'view' and slug is null and at >= ${SINCE} group by path order by n desc limit 10`, p),
    q<{ ref: string; n: number }>(
      `select coalesce(ref, '(langsung)') as ref, count(*)::int as n from pageviews where entry and at >= ${SINCE} group by 1 order by n desc limit 10`, p),
    q<{ device: string; n: number }>(
      `select coalesce(device, '?') as device, count(*)::int as n from pageviews where kind = 'view' and at >= ${SINCE} group by 1 order by n desc`, p),
    q<{ slug: string; views: number; visitors: number }>(
      `select slug, count(*)::int as views, count(distinct visitor)::int as visitors from pageviews where kind = 'view' and slug is not null and at >= ${SINCE} group by slug order by views desc limit 10`, p),
    q<{ kind: string; label: string; n: number }>(
      `select kind, label, count(*)::int as n from pageviews where kind in ('click', 'out') and at >= ${SINCE} group by 1, 2 order by n desc limit 15`, p),
  ]);

  const n = (v: unknown) => Number(v ?? 0);
  return {
    days,
    sales: { revenue: n(s[0]?.revenue), paid: n(s[0]?.paid), free: n(s[0]?.free), pending: n(s[0]?.pending), failed: n(s[0]?.failed), discount: n(s[0]?.discount), revenueAll: n(sAll[0]?.revenue), paidAll: n(sAll[0]?.paid) },
    salesByDay: series(salesDay),
    vouchers,
    users: { signups: n(users[0]?.signups), activePro: n(users[0]?.active_pro), totalUsers: n(users[0]?.total) },
    traffic: { views: n(tr[0]?.views), visitors: n(tr[0]?.visitors), rootViews: n(tr[0]?.root_views), siteViews: n(tr[0]?.site_views) },
    viewsByDay: series(viewsDay),
    funnel: { home: n(funnelV[0]?.home), daftarPage: n(funnelV[0]?.daftar), signups: n(users[0]?.signups), bayarPage: n(funnelV[0]?.bayar), paid: n(s[0]?.paid) },
    pages, sources, devices, sites, clicks,
    trackingSince: firstView[0]?.at ? new Date(firstView[0].at).toISOString() : null,
  };
}
