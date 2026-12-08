// Logika pencatatan kunjungan yang murni (tanpa database) supaya mudah dites.
import { createHash } from 'node:crypto';

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|monitor|uptime|curl|wget|python|axios|node-fetch|go-http|java\/|okhttp|vercel|pingdom|gtmetrix|semrush|ahrefs/i;

export function isBot(ua: string | null | undefined): boolean {
  return !ua || ua.length < 10 || BOT.test(ua);
}

export function deviceOf(ua: string): 'tablet' | 'hp' | 'desktop' {
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'hp';
  return 'desktop';
}

// Halaman yang tidak dicatat: admin, dashboard, API, dan file internal.
const SKIP = ['/admin', '/api', '/dashboard', '/reset', '/_next'];

export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return null;
  const p = raw.split(/[?#]/)[0].slice(0, 120);
  if (SKIP.some((s) => p === s || p.startsWith(s + '/'))) return null;
  return p || '/';
}

export function cleanLabel(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const l = raw.toLowerCase().replace(/[^a-z0-9._:-]/g, '').slice(0, 60);
  return l || null;
}

// Hanya nama host perujuk. Perujuk dari domain sendiri dianggap kunjungan langsung.
export function refHost(raw: unknown, rootDomain: string): string | null {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const h = new URL(raw).hostname.toLowerCase().replace(/^www\./, '');
    const root = rootDomain.toLowerCase().split(':')[0];
    if (!h || h === root || h.endsWith('.' + root)) return null;
    return h.slice(0, 80);
  } catch {
    return null;
  }
}

// Hash harian: orang yang sama berbeda di hari berbeda, jadi tidak bisa dilacak lintas hari. IP tidak disimpan.
export function visitorHash(secret: string, day: string, ip: string, ua: string): string {
  return createHash('sha256').update(`${secret}|${day}|${ip}|${ua}`).digest('hex').slice(0, 32);
}
