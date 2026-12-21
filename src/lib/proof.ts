import { q } from './db';
import { maskName } from './proofCore';

export type Buyer = { name: string; paidAt: string };

// Pelanggan berbayar terbaru (30 hari terakhir). Hanya pesanan berbayar dengan nominal > 0, satu kali per orang,
// dan hanya yang belum menyembunyikan namanya. Tidak pernah memuat email.
export async function recentBuyers(limit = 6): Promise<Buyer[]> {
  try {
    const rows = await q<{ name: string | null; paid_at: Date | string }>(
      `select u.name, max(o.paid_at) as paid_at
       from orders o join users u on u.id = o.user_id
       where o.status = 'paid' and o.amount > 0 and o.paid_at > now() - interval '30 days' and u.hide_proof = false
       group by u.id, u.name order by max(o.paid_at) desc limit $1`,
      [limit * 2],
    );
    const out: Buyer[] = [];
    for (const r of rows) {
      const name = maskName(r.name);
      if (name) out.push({ name, paidAt: new Date(r.paid_at).toISOString() });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

export async function getHideProof(userId: string): Promise<boolean> {
  try {
    const rows = await q<{ hide_proof: boolean }>('select hide_proof from users where id = $1', [userId]);
    return !!rows[0]?.hide_proof;
  } catch {
    return false; // kolom hide_proof belum dimigrasi
  }
}

export async function setHideProof(userId: string, hide: boolean): Promise<void> {
  await q('update users set hide_proof = $2 where id = $1', [userId, hide]);
}
