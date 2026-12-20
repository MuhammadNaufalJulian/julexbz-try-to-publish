import type { Content } from './content.ts';

// Kelengkapan profil: tiap butir bernilai sama. "next" = langkah berikutnya yang paling berguna.
export type Step = { ok: boolean; text: string };

export function completeness(c: Content): { percent: number; steps: Step[]; next: string | null } {
  const steps: Step[] = [
    { ok: c.name.trim().split(/\s+/).filter(Boolean).length >= 2 && c.name !== 'Nama Kamu', text: 'Isi nama lengkapmu' },
    { ok: !!c.role.trim() && c.role !== 'Profesi kamu', text: 'Isi profesi atau peranmu' },
    { ok: c.tagline.trim().length >= 20 && !c.tagline.startsWith('Tulis perkenalan'), text: 'Tulis perkenalan singkat (tagline)' },
    { ok: c.about.trim().length >= 120 && !c.about.startsWith('Ceritakan apa'), text: 'Tulis bagian Tentang minimal 120 huruf' },
    { ok: !!c.photoId, text: 'Unggah foto' },
    { ok: c.skills.length >= 5, text: 'Tambahkan minimal 5 keahlian' },
    { ok: c.projects.length >= 1, text: 'Tambahkan satu proyek' },
    { ok: c.experience.length + c.education.length >= 1, text: 'Tambahkan pengalaman atau pendidikan' },
    { ok: !!c.contact.email.trim() || !!c.contact.phone.trim(), text: 'Isi email atau nomor telepon' },
    { ok: c.contact.links.some((l) => /^https?:\/\//i.test(l.url)), text: 'Tambahkan tautan sosial atau profil lain' },
  ];
  const done = steps.filter((s) => s.ok).length;
  return { percent: Math.round((done / steps.length) * 100), steps, next: steps.find((s) => !s.ok)?.text ?? null };
}
