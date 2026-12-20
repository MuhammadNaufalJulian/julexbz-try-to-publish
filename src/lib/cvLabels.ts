// Judul bagian CV per bahasa. Murni, mudah diuji.
export const CV_LANGS = ['id', 'en'] as const;
export type CvLang = (typeof CV_LANGS)[number];

export const CV_LABELS: Record<CvLang, { summary: string; experience: string; education: string; projects: string; skills: string }> = {
  id: { summary: 'Ringkasan', experience: 'Pengalaman', education: 'Pendidikan', projects: 'Proyek', skills: 'Keahlian' },
  en: { summary: 'Summary', experience: 'Experience', education: 'Education', projects: 'Projects', skills: 'Skills' },
};

export function cvLabels(lang: string | undefined) {
  return CV_LABELS[(CV_LANGS as readonly string[]).includes(lang ?? '') ? (lang as CvLang) : 'id'];
}
