import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { normalizeCode } from '@/lib/voucher';
import { auth } from '@/auth';
import { MODE, siteUrl } from '@/lib/config';
import { getSiteByUserId } from '@/lib/sites';
import { PLANS, PRO } from '@/lib/plans';
import { midtransConfigured } from '@/lib/midtrans';
import SiteFooter from '@/components/SiteFooter';
import PayPanel from '@/components/PayPanel';
import './pay.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Bayar | julexbz.com', robots: { index: false } };

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#E9F6EF" /><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#128A4B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  // Kode dari tautan (?voucher=) menang. Kalau tidak ada, pakai kode dari popup beranda (cookie), hanya kalau bentuknya sah.
  const fromUrl = Array.isArray(sp.voucher) ? sp.voucher[0] : sp.voucher;
  const raw = (await cookies()).get('promo_voucher')?.value;
  let cookieCode: string | null = null;
  try {
    cookieCode = raw ? normalizeCode(decodeURIComponent(raw)) : null;
  } catch {
    cookieCode = null;
  }
  const v = fromUrl ?? cookieCode ?? undefined;
  // Setelah bayar di halaman Midtrans, pelanggan kembali ke sini dengan ?order_id=... Statusnya tetap dicek ke server, bukan dipercaya dari alamat.
  const ro = Array.isArray(sp.order_id) ? sp.order_id[0] : sp.order_id;
  const resume = ro && /^[A-Z0-9-]{8,50}$/.test(ro) ? ro : undefined;
  const session = await auth();
  const user = session?.user;
  if (!user?.id) redirect('/masuk');
  if (MODE === 'single') redirect('/dashboard');

  const site = await getSiteByUserId(user.id);
  if (!site) redirect('/dashboard');
  const host = siteUrl(site.slug).replace(/^https?:\/\//, '');
  const plan = PLANS[0];

  return (
    <div className="jxpay">
      <div className="ribbon" aria-hidden="true" />
      <header className="top">
        <a className="brand" href="/dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={36} height={36} />
          julexbz
        </a>
        <span className="secure">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3z" fill="#128A4B" /><path d="M8.5 12.2l2.5 2.5 4.5-4.7" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Pembayaran aman via Midtrans
        </span>
      </header>
      <main>
        <div className="crumbs" aria-label="Langkah">
          <span>1. Pesanan</span><i>/</i><b>2. Bayar</b><i>/</i><span>3. Situs terbit</span>
        </div>
        <h1>{site.published ? 'Perpanjang langganan' : 'Selesaikan pembayaran'}</h1>
        <p className="lead">Setelah dibayar, <strong>{host}</strong> langsung terbit dan bukti bayar dikirim ke emailmu.</p>
        <div className="grid">
          <section className="card" aria-labelledby="ringkas">
            <h2 id="ringkas">Ringkasan pesanan</h2>
            <div className="prod">
              <div className="ic" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="#C2570A" strokeWidth="2" /><path d="M3 9h18" stroke="#C2570A" strokeWidth="2" /><circle cx="7" cy="7" r=".9" fill="#C2570A" /></svg>
              </div>
              <div>
                <strong>{plan.name}</strong>
                <span>{PRO.months} bulan &middot; {host}</span>
              </div>
            </div>
            <ul className="ck">
              {plan.points.map((p) => (
                <li key={p}><Check /><span>{p}</span></li>
              ))}
            </ul>
            <div className="guard">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 015 5v3h1a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2h1V7a5 5 0 015-5zm-3 8h6V7a3 3 0 00-6 0v3z" fill="#C2570A" /></svg>
              <span>Data kartu dan rekening tidak pernah lewat server kami. Pembayaran diproses langsung oleh Midtrans.</span>
            </div>
          </section>
          <section className="card" aria-labelledby="bayar">
            <h2 id="bayar">Pembayaran</h2>
            {midtransConfigured() ? (
              <PayPanel price={PRO.amount} listPrice={PRO.listAmount} siteHref={siteUrl(site.slug)} initialVoucher={(v ?? '').slice(0, 30)} resumeOrder={resume} backed={sp.action === 'back'} />
            ) : (
              <p className="err" role="alert">Pembayaran belum dikonfigurasi di server (MIDTRANS_SERVER_KEY kosong).</p>
            )}
          </section>
        </div>
        <SiteFooter label="Kendala pembayaran?" />
        <p className="powered">&copy; julexbz.com</p>
      </main>
    </div>
  );
}
