import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LANDINGS, landingBySlug, landingJsonLd } from '@/lib/landings';
import { rootUrl } from '@/lib/home';

export const dynamicParams = false;
export function generateStaticParams() {
  return LANDINGS.map((l) => ({ topik: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ topik: string }> }): Promise<Metadata> {
  const l = landingBySlug((await params).topik);
  if (!l) return {};
  const url = `${rootUrl().replace(/\/$/, '')}/${l.slug}`;
  return {
    title: l.title,
    description: l.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title: l.title, description: l.description, url, type: 'website', locale: 'id_ID', siteName: 'julexbz' },
    twitter: { card: 'summary', title: l.title, description: l.description },
  };
}

export default async function Page({ params }: { params: Promise<{ topik: string }> }) {
  const l = landingBySlug((await params).topik);
  if (!l) notFound();
  const others = LANDINGS.filter((x) => x.slug !== l.slug);
  return (
    <div className="jxauth poster-page seo-landing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: landingJsonLd(l, rootUrl()) }} />
      <div className="ribbon" aria-hidden="true" />
      <header className="top">
        <Link className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" width={36} height={36} alt="" />
          <span>julexbz</span>
        </Link>
      </header>
      <main>
        <article className="poster">
          <div className="poster-head">
            <h1>{l.h1}</h1>
            <p>{l.intro}</p>
            <div className="seo-cta">
              <Link className="btn primary" href="/daftar">Buat situs kamu sekarang</Link>
              <Link className="btn" href="/mulai">Lihat semua fitur dan harga</Link>
            </div>
          </div>
          <div className="seo-body">
            {l.sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.p ? <p>{s.p}</p> : null}
                {s.li ? <ul>{s.li.map((x) => <li key={x}>{x}</li>)}</ul> : null}
              </section>
            ))}
            <section>
              <h2>Pertanyaan yang sering diajukan</h2>
              {l.faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
            <nav className="seo-more" aria-label="Topik lain">
              <h2>Baca juga</h2>
              <ul>{others.map((o) => <li key={o.slug}><Link href={`/${o.slug}`}>{o.h1}</Link></li>)}</ul>
            </nav>
          </div>
        </article>
      </main>
    </div>
  );
}
