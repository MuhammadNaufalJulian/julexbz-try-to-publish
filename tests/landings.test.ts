import test from 'node:test';
import assert from 'node:assert/strict';
import { LANDINGS, landingBySlug, landingJsonLd } from '../src/lib/landings.ts';
import { PRO } from '../src/lib/plans.ts';

test('slug unik dan bisa dicari', () => {
  const slugs = LANDINGS.map((l) => l.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.ok(landingBySlug(s));
  assert.equal(landingBySlug('tidak-ada'), undefined);
});
test('judul dan deskripsi tidak kepanjangan, ada H1 dan FAQ', () => {
  for (const l of LANDINGS) {
    assert.ok(l.title.length <= 70, `${l.slug} judul ${l.title.length}`);
    assert.ok(l.description.length >= 80 && l.description.length <= 160, `${l.slug} deskripsi ${l.description.length}`);
    assert.ok(l.h1.length > 10);
    assert.ok(l.faq.length >= 3);
  }
});
test('tidak ada klaim terlarang', () => {
  const all = JSON.stringify(LANDINGS).toLowerCase();
  for (const bad of ['peringkat 1', 'peringkat pertama dijamin', 'dijamin lolos', 'terjamin', 'tinggal ', 'hanya untuk 10', 'terintegrasi']) {
    assert.ok(!all.includes(bad), bad);
  }
});
test('JSON-LD valid, harga sama dengan paket', () => {
  const main = JSON.parse(landingJsonLd(LANDINGS[0], 'https://julexbz.com/'));
  const types = main['@graph'].map((x: { '@type': string }) => x['@type']);
  assert.deepEqual(types, ['WebPage', 'FAQPage', 'Product']);
  assert.equal(main['@graph'][2].offers.price, String(PRO.amount));
  const other = JSON.parse(landingJsonLd(LANDINGS[1], 'https://julexbz.com'));
  assert.equal(other['@graph'].length, 2);
});
