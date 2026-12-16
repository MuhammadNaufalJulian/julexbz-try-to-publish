import test from 'node:test';
import assert from 'node:assert/strict';
import { maskName, agoLabel } from '../src/lib/proofCore.ts';

test('maskName: nama depan dan inisial nama terakhir', () => {
  assert.equal(maskName('Budi Santoso'), 'Budi S.');
  assert.equal(maskName('ani dwi lestari'), 'Ani L.');
  assert.equal(maskName('  Rina  '), 'Rina');
});
test('maskName menolak email, kosong, dan satu huruf', () => {
  assert.equal(maskName('budi@example.com'), null);
  assert.equal(maskName(''), null);
  assert.equal(maskName(null), null);
  assert.equal(maskName('A'), null);
  assert.equal(maskName('123 456'), null);
});
test('agoLabel', () => {
  const now = Date.parse('2026-12-16T12:00:00Z');
  assert.equal(agoLabel('2026-12-16T11:59:30Z', now), 'baru saja');
  assert.equal(agoLabel('2026-12-16T11:30:00Z', now), '30 menit lalu');
  assert.equal(agoLabel('2026-12-16T09:00:00Z', now), '3 jam lalu');
  assert.equal(agoLabel('2026-12-13T12:00:00Z', now), '3 hari lalu');
});
