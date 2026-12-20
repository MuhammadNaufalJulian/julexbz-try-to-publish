// Validasi pesan formulir kontak. Murni, tanpa database.
export const MSG_LIMITS = { name: 80, email: 120, body: 2000, minBody: 10, maxLinks: 2 };

export type MsgInput = { name: string; email: string; body: string };
export type MsgResult = { ok: true; value: MsgInput } | { ok: false; error: string };

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

export function validateMessage(raw: unknown): MsgResult {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max) : '');
  const name = clean(r.name, MSG_LIMITS.name);
  const email = clean(r.email, MSG_LIMITS.email).toLowerCase();
  const body = typeof r.body === 'string' ? r.body.replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim().slice(0, MSG_LIMITS.body) : '';
  if (name.length < 2) return { ok: false, error: 'Nama diisi dulu.' };
  if (!EMAIL.test(email)) return { ok: false, error: 'Email tidak valid.' };
  if (body.length < MSG_LIMITS.minBody) return { ok: false, error: 'Pesan terlalu pendek.' };
  const links = (body.match(/https?:\/\/|www\./gi) || []).length;
  if (links > MSG_LIMITS.maxLinks) return { ok: false, error: 'Pesan memuat terlalu banyak tautan.' };
  return { ok: true, value: { name, email, body } };
}
