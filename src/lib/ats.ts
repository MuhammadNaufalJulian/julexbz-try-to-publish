import type { Content } from './content.ts';

// Daftar periksa "CV mudah dibaca mesin". Ini pedoman umum, bukan jaminan lolos seleksi perusahaan tertentu.
export function atsChecks(c: Content): { ok: boolean; text: string }[] {
  const exp = c.experience;
  return [
    { ok: c.cv.style !== 'modern', text: 'Gaya CV satu kolom (Ringkas atau ATS). Dua kolom bisa terbaca acak oleh mesin' },
    { ok: c.cv.style === 'ats' || !c.cv.showPhoto, text: 'Foto tidak ditampilkan di CV. Mesin mengabaikannya dan banyak perekrut lebih suka tanpa foto' },
    { ok: !!c.contact.email.trim() || !!c.contact.phone.trim(), text: 'Email atau nomor telepon diisi' },
    { ok: c.about.trim().length >= 120, text: 'Ringkasan (bagian Tentang) minimal 120 huruf' },
    { ok: c.skills.length >= 5, text: 'Keahlian minimal 5, memakai istilah yang umum dipakai di lowongan' },
    { ok: exp.length > 0 || c.projects.length > 0, text: 'Ada pengalaman atau proyek' },
    { ok: exp.every((x) => !!x.period.trim() && !!x.desc.trim()), text: 'Setiap pengalaman punya periode dan deskripsi' },
    { ok: c.projects.every((p) => !!p.desc.trim()), text: 'Setiap proyek punya deskripsi singkat tentang peran dan hasilnya' },
  ];
}

// Pengaturan yang disarankan untuk CV yang dibaca mesin: gaya ATS, tanpa foto.
export function applyAtsSettings(c: Content): void {
  c.cv.style = 'ats';
  c.cv.showPhoto = false;
}
