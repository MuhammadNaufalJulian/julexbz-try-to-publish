import { isSnapUrl, mapStatus, parseAmount, type OrderStatus } from './pay';
export { isSnapUrl };

// Sandbox dipakai sampai MIDTRANS_ENV=production.
const PROD = process.env.MIDTRANS_ENV === 'production';
const BASE = PROD ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
const SNAP_BASE = PROD ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';

// Metode yang ditampilkan di halaman bayar Midtrans (Snap). Yang belum aktif di akun Midtrans otomatis tidak muncul.
export const SNAP_METHODS = ['gopay', 'qris', 'bni_va', 'bri_va', 'echannel', 'permata_va', 'cimb_va', 'bsi_va'] as const;

export function midtransConfigured(): boolean {
  return !!process.env.MIDTRANS_SERVER_KEY;
}

function authHeader(): string {
  const k = process.env.MIDTRANS_SERVER_KEY;
  if (!k) throw new Error('MIDTRANS_SERVER_KEY belum diatur.');
  return 'Basic ' + Buffer.from(k + ':').toString('base64');
}

async function call(path: string, init: { method: 'GET' | 'POST'; body?: unknown }): Promise<Record<string, unknown>> {
  const res = await fetch(BASE + path, {
    method: init.method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: authHeader() },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data) throw new Error(`Midtrans membalas tidak terbaca (HTTP ${res.status}).`);
  return data;
}

// Membuat transaksi QRIS. Mengembalikan alamat gambar kode QR yang dilayani Midtrans.
export async function chargeQris(o: { orderId: string; amount: number; itemName: string }): Promise<{ qrUrl: string; transactionId: string }> {
  const d = await call('/v2/charge', {
    method: 'POST',
    body: {
      payment_type: 'qris',
      transaction_details: { order_id: o.orderId, gross_amount: o.amount },
      item_details: [{ id: 'pro', price: o.amount, quantity: 1, name: o.itemName }],
      qris: { acquirer: 'gopay' },
    },
  });
  if (String(d.status_code) !== '201') throw new Error(`Midtrans menolak transaksi: ${String(d.status_message ?? d.status_code)}`);

  const actions = Array.isArray(d.actions) ? (d.actions as { name?: string; url?: string }[]) : [];
  const act = actions.find((a) => a.name === 'generate-qr-code-v2') ?? actions.find((a) => a.name === 'generate-qr-code');
  let qrUrl = '';
  try {
    const u = new URL(String(act?.url ?? ''));
    if (u.protocol === 'https:' && (u.hostname === 'midtrans.com' || u.hostname.endsWith('.midtrans.com'))) qrUrl = u.href;
  } catch {
    /* dibiarkan kosong */
  }
  if (!qrUrl) throw new Error('Midtrans tidak mengirim kode QR.');
  return { qrUrl, transactionId: String(d.transaction_id ?? '') };
}

// Status sebenarnya dari Midtrans. Dipakai sebagai sumber kebenaran, bukan isi webhook.
export async function fetchStatus(orderId: string): Promise<{ status: OrderStatus; amount: number | null } | null> {
  const d = await call(`/v2/${encodeURIComponent(orderId)}/status`, { method: 'GET' });
  if (String(d.status_code) === '404') return null;
  return { status: mapStatus(d.transaction_status, d.fraud_status), amount: parseAmount(d.gross_amount) };
}

// Halaman bayar Midtrans (Snap): pelanggan memilih GoPay, QRIS, atau transfer virtual account bank.
// Mengembalikan alamat halaman bayar. Status tetap dikonfirmasi lewat fetchStatus/webhook, bukan dari alamat kembali.
export async function createSnap(o: { orderId: string; amount: number; itemName: string; finishUrl: string; email?: string | null }): Promise<{ payUrl: string; token: string }> {
  const base = {
    transaction_details: { order_id: o.orderId, gross_amount: o.amount },
    item_details: [{ id: 'pro', price: o.amount, quantity: 1, name: o.itemName }],
    expiry: { unit: 'hours', duration: 24 },
    callbacks: { finish: o.finishUrl },
    ...(o.email ? { customer_details: { email: o.email } } : {}),
  };
  // Coba dengan daftar metode kita. Kalau ada yang belum aktif di akun Midtrans lalu ditolak, ulangi tanpa daftar
  // supaya Midtrans menampilkan semua metode yang sudah aktif di dashboard.
  let last = '';
  for (const body of [{ ...base, enabled_payments: SNAP_METHODS }, base]) {
    const res = await fetch(SNAP_BASE + '/snap/v1/transactions', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: authHeader() },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    const d = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    const url = String(d?.redirect_url ?? '');
    if (res.status < 300 && isSnapUrl(url)) return { payUrl: url, token: String(d?.token ?? '') };
    const msg = Array.isArray(d?.error_messages) ? (d!.error_messages as string[]).join('; ') : String(d?.status_message ?? '');
    last = `HTTP ${res.status} ${msg}`.trim();
    console.error(`Snap ditolak (${PROD ? 'production' : 'sandbox'}): ${last}`);
    if (res.status === 401) break; // key salah: mengulang tidak membantu
  }
  throw new Error(`Midtrans menolak transaksi: ${last}`);
}
