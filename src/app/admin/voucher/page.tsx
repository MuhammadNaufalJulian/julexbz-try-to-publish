import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { isAdminEmail, MODE } from '@/lib/config';
import { PRO } from '@/lib/plans';
import AdminFrame from '@/components/AdminFrame';
import VoucherAdmin from '@/components/VoucherAdmin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Voucher | julexbz.com', robots: { index: false, follow: false } };

export default async function Page() {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email) || MODE === 'single') notFound();
  return (
    <AdminFrame active="voucher">
      <div className="vadm">
        <h1>Pembuat voucher</h1>
        <VoucherAdmin price={PRO.amount} rootUrl={process.env.NEXT_PUBLIC_ROOT_URL || ''} />
      </div>
    </AdminFrame>
  );
}
