import Link from 'next/link';

// Bingkai bersama halaman masuk, daftar, lupa password: gaya sama dengan halaman bayar (oranye = Business Zone).
export default function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="jxauth">
      <div className="ribbon" aria-hidden="true" />
      <header className="top">
        <Link className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" width={36} height={36} alt="" />
          <span>julexbz</span>
        </Link>
      </header>
      <main>
        <div className="authbox">{children}</div>
      </main>
      <p className="powered">&copy; julexbz.com</p>
    </div>
  );
}
