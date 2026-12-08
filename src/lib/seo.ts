import type { Content } from './content';

// Daftar periksa "muncul di Google" untuk pemilik situs. Tidak ada yang bisa menjamin peringkat pertama,
// tetapi semua hal di sini membantu Google mengenali situs sebagai milik orang bernama itu.
export function seoChecks(c: Content, slug: string): { ok: boolean; text: string }[] {
  const words = c.name.trim().split(/\s+/).filter(Boolean);
  const flat = c.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const first = (words[0] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return [
    { ok: words.length >= 2 && c.name !== 'Nama Kamu', text: 'Nama lengkap diisi (minimal dua kata), persis seperti yang orang ketik di Google' },
    { ok: !!first && (slug === flat || slug.includes(first)), text: 'Alamat situs memuat namamu, misalnya namalengkap.julexbz.com' },
    { ok: !!c.role.trim(), text: 'Profesi atau peran diisi' },
    { ok: c.tagline.trim().length >= 20, text: 'Kalimat singkat tentangmu diisi (20 huruf atau lebih)' },
    { ok: c.about.trim().length >= 120, text: 'Bagian Tentang berisi paragraf yang cukup (120 huruf atau lebih)' },
    { ok: !!c.photoId, text: 'Foto diunggah' },
    { ok: c.contact.links.some((l) => /^https?:\/\//i.test(l.url)), text: 'Minimal satu tautan ke akun sosial atau profil lain (membantu Google menghubungkan namamu)' },
  ];
}
