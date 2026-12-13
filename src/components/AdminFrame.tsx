import Link from 'next/link';

// Bingkai halaman admin (Performa, Voucher): palet oranye yang sama dengan halaman masuk, bayar, dan dashboard.
const NAV = [
  { id: 'dashboard', href: '/dashboard', label: 'Dashboard' },
  { id: 'performa', href: '/admin/performa', label: 'Performa' },
  { id: 'persetujuan', href: '/admin/persetujuan', label: 'Persetujuan' },
  { id: 'situs', href: '/admin/situs', label: 'Situs' },
  { id: 'voucher', href: '/admin/voucher', label: 'Voucher' },
] as const;

export default function AdminFrame({ active, children }: { active: 'performa' | 'voucher' | 'situs' | 'persetujuan'; children: React.ReactNode }) {
  return (
    <div className="jxauth jxadm">
      <div className="ribbon" aria-hidden="true" />
      <header className="top adm-top">
        <Link className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" width={36} height={36} alt="" />
          <span>julexbz</span>
          <em className="adm-tag">Admin</em>
        </Link>
        <nav className="adm-nav" aria-label="Admin">
          {NAV.map((n) => (
            <Link key={n.id} href={n.href} className={n.id === active ? 'on' : ''} aria-current={n.id === active ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
      </header>
      <main className="adm-main">{children}</main>
      <p className="powered">&copy; julexbz.com</p>
    </div>
  );
}
