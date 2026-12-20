'use client';

import { useMemo } from 'react';
import { qrMatrix, qrSvg } from '@/lib/qr';

// Kode QR untuk tautan kartu. Dibuat di browser, tidak ada data yang dikirim ke pihak lain.
export default function QrCard({ url, name }: { url: string; name: string }) {
  const result = useMemo(() => {
    try {
      return { svg: qrSvg(url, 220), error: '' };
    } catch (e) {
      return { svg: '', error: e instanceof Error ? e.message : 'Gagal membuat QR.' };
    }
  }, [url]);
  const file = `qr-${(name || 'kartu').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kartu'}`;

  function downloadSvg() {
    const blob = new Blob([qrSvg(url, 1024)], { type: 'image/svg+xml' });
    save(URL.createObjectURL(blob), `${file}.svg`);
  }

  function downloadPng() {
    const m = qrMatrix(url);
    const quiet = 4;
    const cells = m.length + quiet * 2;
    const scale = Math.max(4, Math.floor(1024 / cells));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = cells * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) if (m[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    canvas.toBlob((b) => { if (b) save(URL.createObjectURL(b), `${file}.png`); }, 'image/png');
  }

  function save(href: string, filename: string) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  if (result.error) return <p className="note">{result.error}</p>;
  return (
    <div className="qr">
      <div className="qr-img" dangerouslySetInnerHTML={{ __html: result.svg }} />
      <div>
        <p className="note">QR menuju kartu digitalmu. Cocok untuk kartu nama cetak, poster, atau layar. Hasil cetak yang aman: ukuran minimal 2 cm.</p>
        <div className="ic">
          <button type="button" className="btn sm" onClick={downloadPng}>Unduh PNG</button>
          <button type="button" className="btn sm" onClick={downloadSvg}>Unduh SVG</button>
        </div>
      </div>
    </div>
  );
}
