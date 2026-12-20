import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seoChecks } from '../src/lib/seo.ts';
import { defaultContent } from '../src/lib/content.ts';

test('seoChecks: nama lengkap dan alamat', () => {
  const c = defaultContent('Muhammad Naufal Julian');
  const r = seoChecks(c, 'muhammadnaufaljulian');
  assert.equal(r[0].ok, true);
  assert.equal(seoChecks(c, 'xyz123')[0].ok, true);
  assert.equal(seoChecks(c).length, 6);
  assert.equal(seoChecks(defaultContent('Nama Kamu'), 'nama')[0].ok, false);
});

test('describePerson memakai tagline dan Tentang dari profil', async () => {
  const { describePerson } = await import('../src/lib/seo.ts');
  assert.equal(describePerson({ tagline: 'Desainer produk.', about: 'Saya merancang\n antarmuka.' }), 'Desainer produk. Saya merancang antarmuka.');
  assert.equal(describePerson({ tagline: '', about: '' }), '');
  assert.equal(describePerson({ tagline: 'a', about: 'x'.repeat(900) }).length, 500);
});
