import { completeness } from '@/lib/completeness';
import type { Content } from '@/lib/content';

export default function Completeness({ c }: { c: Content }) {
  const { percent, next, steps } = completeness(c);
  if (percent === 100) return null;
  return (
    <section className="cmp" aria-label="Kelengkapan profil">
      <div className="cmp-h"><b>Profil {percent}% lengkap</b>{next ? <span>Berikutnya: {next}</span> : null}</div>
      <div className="cmp-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${percent}%` }} /></div>
      <details>
        <summary>Lihat semua langkah</summary>
        <ul>{steps.map((s) => <li key={s.text}>{s.ok ? '✅' : '⬜'} {s.text}</li>)}</ul>
      </details>
    </section>
  );
}
