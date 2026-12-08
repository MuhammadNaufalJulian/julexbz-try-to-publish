import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seoChecks } from '../src/lib/seo.ts';
import { defaultContent } from '../src/lib/content.ts';

test('seoChecks: nama lengkap dan alamat', () => {
  const c = defaultContent('Muhammad Naufal Julian');
  const r = seoChecks(c, 'muhammadnaufaljulian');
  assert.equal(r[0].ok, true);
  assert.equal(r[1].ok, true);
  assert.equal(seoChecks(c, 'xyz123')[1].ok, false);
  assert.equal(seoChecks(defaultContent('Nama Kamu'), 'nama')[0].ok, false);
});
