import type { Content } from '@/lib/content';
import { siteAttrs } from '@/lib/templates';
import { photoSrc } from '@/lib/photo';
import { Barcode, initials } from './LanyardCard';

// Poster kartu nama ukuran story 9:16 (360x640, diambil dengan skala 3 jadi 1080x1920).
// Memakai kelas dan variabel CSS yang sama dengan kartu di situs, jadi tampilannya mengikuti template yang dipilih.
// Tidak ada animasi atau 3D: gambar yang diambil harus rata dan stabil.
export default function StoryCard({ c, host }: { c: Content; host: string }) {
  const place = [c.card.org, c.card.city].filter(Boolean).join(' · ');
  const strapText = `${(c.name || 'NAMA KAMU').toUpperCase()}  ·  `.repeat(4);
  return (
    <div className="site story" {...siteAttrs(c)}>
      <p className="story-top">{c.card.label || 'Kartu nama digital'}</p>
      <div className="stage story-stage">
        <span className="mount" aria-hidden="true" />
        <div className="rig">
          <div className="strap" aria-hidden="true">
            <span>{strapText}</span>
          </div>
          <div className="clip" aria-hidden="true" />
          <div className="cardwrap">
            <div className="face front">
              <span className="slot" aria-hidden="true" />
              <div className="cl">
                <span>{c.card.label}</span>
              </div>
              <div className="cphoto">
                {c.photoId ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoSrc(c.photoId)} alt="" draggable={false} />
                ) : (
                  <div className="initials" aria-hidden="true">
                    {initials(c.name)}
                  </div>
                )}
              </div>
              <p className="cname">{c.name}</p>
              {c.role ? <p className="crole">{c.role}</p> : null}
              {place ? <p className="corg">{place}</p> : null}
              <div className="bar">
                <Barcode seed={c.name} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="story-url">{host}</p>
      <p className="story-credit">dibuat dengan julexbz.com</p>
    </div>
  );
}
