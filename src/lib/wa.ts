// Pesan WhatsApp lewat WhatsApp Business Platform (Cloud API) milik Meta.
// Env: WA_TOKEN (token akses permanen), WA_PHONE_ID (ID nomor pengirim), ADMIN_WA (nomor penerima, mis. 6285934363214),
// WA_TEMPLATE (nama template yang sudah disetujui Meta, default "persetujuan_baru"; isi: "Julexbz: {{1}}. Buka: {{2}}").
// Tanpa env itu, waEnabled() false dan pemanggil memakai email sebagai cadangan.

export function waNumber(raw: string | undefined | null): string | null {
  const d = (raw ?? '').replace(/\D/g, '');
  if (!d) return null;
  const n = d.startsWith('0') ? '62' + d.slice(1) : d.startsWith('62') ? d : null;
  return n && n.length >= 10 && n.length <= 15 ? n : null;
}

export function waEnabled(): boolean {
  return Boolean(process.env.WA_TOKEN && process.env.WA_PHONE_ID && waNumber(process.env.ADMIN_WA));
}

// Variabel template WhatsApp tidak boleh memuat baris baru, tab, atau lebih dari empat spasi berurutan.
export function waParam(s: string, max = 200): string {
  return s.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, max) || '-';
}

export async function sendAdminWhatsApp(summary: string, link: string): Promise<boolean> {
  if (!waEnabled()) return false;
  const to = waNumber(process.env.ADMIN_WA) as string;
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${process.env.WA_PHONE_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.WA_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: process.env.WA_TEMPLATE || 'persetujuan_baru',
          language: { code: 'id' },
          components: [{ type: 'body', parameters: [{ type: 'text', text: waParam(summary) }, { type: 'text', text: waParam(link, 300) }] }],
        },
      }),
    });
    if (!res.ok) console.error('WhatsApp gagal', res.status);
    return res.ok;
  } catch {
    console.error('WhatsApp tidak terjangkau');
    return false;
  }
}
