// Menyamarkan nama untuk notifikasi pelanggan baru: nama depan + inisial nama terakhir. Tanpa dependensi.
export function maskName(raw: string | null | undefined): string | null {
  const s = (raw ?? '').trim();
  if (!s || s.includes('@')) return null;
  const words = s.split(/\s+/).map((w) => w.replace(/[^\p{L}'.-]/gu, '')).filter(Boolean);
  if (!words.length) return null;
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  const first = cap(words[0]).slice(0, 18);
  if (first.length < 2) return null;
  if (words.length === 1) return first;
  const last = words[words.length - 1].charAt(0).toUpperCase();
  return `${first} ${last}.`;
}

// "5 menit lalu", "3 jam lalu", "2 hari lalu", atau "baru saja".
export function agoLabel(iso: string, now: number = Date.now()): string {
  const min = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (min < 2) return 'baru saja';
  if (min < 60) return `${min} menit lalu`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}
