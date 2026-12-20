import test from 'node:test';
import assert from 'node:assert/strict';
import { qrMatrix, qrSvg } from '../src/lib/qr.ts';
import { completeness } from '../src/lib/completeness.ts';
import { defaultContent, sampleContent } from '../src/lib/content.ts';

test('ukuran matriks QR sesuai versi dan finder pattern ada', () => {
  assert.equal(qrMatrix('https://a.id').length, 21); // versi 1
  assert.equal(qrMatrix('https://abcdefghijkl.julexbz.com/kartu').length, 29); // versi 3 atau lebih
  const m = qrMatrix('https://a.id');
  // pojok kiri atas: kotak 7x7 dengan tepi gelap
  for (let i = 0; i < 7; i++) assert.equal(m[0][i] && m[6][i] && m[i][0] && m[i][6], true);
  assert.equal(m[3][3], true);
});
test('QR deterministik, SVG valid, teks terlalu panjang ditolak', () => {
  assert.equal(qrSvg('halo'), qrSvg('halo'));
  assert.match(qrSvg('halo'), /^<svg[^>]+viewBox="0 0 29 29"/);
  assert.throws(() => qrSvg('x'.repeat(107)));
});
test('kelengkapan profil: kosong rendah, contoh lengkap tinggi', () => {
  const empty = completeness(defaultContent('Nama Kamu'));
  assert.ok(empty.percent <= 10);
  assert.equal(empty.next, 'Isi nama lengkapmu');
  const full = completeness(sampleContent());
  assert.ok(full.percent >= 70, String(full.percent));
});
