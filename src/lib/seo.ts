import type { Content } from './content';

// Daftar periksa "muncul di Google" untuk pemilik situs. Tidak ada yang bisa menjamin peringkat pertama,
// tetapi semua hal di sini membantu Google mengenali situs sebagai milik orang bernama itu.
export function seoChecks(c: Content, _slug?: string): { ok: boolean; text: string }[] {
  const words = c.name.trim().split(/\s+/).filter(Boolean);
  return [
    { ok: words.length >= 2 && c.name !== 'Nama Kamu', text: 'Nama lengkap di profil diisi (minimal dua kata), persis seperti yang orang ketik di Google' },
    { ok: !!c.role.trim(), text: 'Profesi atau peran diisi' },
    { ok: c.tagline.trim().length >= 20, text: 'Kalimat singkat tentangmu diisi (20 huruf atau lebih)' },
    { ok: c.about.trim().length >= 120, text: 'Bagian Tentang berisi paragraf yang cukup (120 huruf atau lebih)' },
    { ok: !!c.photoId, text: 'Foto diunggah' },
    { ok: c.contact.links.some((l) => /^https?:\/\//i.test(l.url)), text: 'Minimal satu tautan ke akun sosial atau profil lain (membantu Google menghubungkan namamu)' },
  ];
}

// Deskripsi orang untuk data terstruktur: tagline lalu bagian Tentang, diambil dari profil (bukan dari alamat situs).
export function describePerson(c: Pick<Content, 'tagline' | 'about'>): string {
  return [c.tagline, c.about].map((x) => x.trim()).filter(Boolean).join(' ').replace(/\s+/g, ' ').slice(0, 500);
}
