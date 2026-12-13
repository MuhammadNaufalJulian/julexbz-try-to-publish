import test from 'node:test';
import assert from 'node:assert/strict';
import { waNumber, waParam } from '../src/lib/wa.ts';

test('waNumber mengubah nomor lokal ke format internasional', () => {
  assert.equal(waNumber('0812-3456-7890'), '6281234567890');
  assert.equal(waNumber('+62 812 3456 7890'), '6281234567890');
  assert.equal(waNumber('6281234567890'), '6281234567890');
});
test('waNumber menolak nomor tidak valid', () => {
  assert.equal(waNumber(''), null);
  assert.equal(waNumber(undefined), null);
  assert.equal(waNumber('12345'), null);
  assert.equal(waNumber('abc'), null);
});
test('waParam membersihkan baris baru dan memotong panjang', () => {
  assert.equal(waParam('a\nb\t c   d'), 'a b c d');
  assert.equal(waParam('x'.repeat(500), 10).length, 10);
  assert.equal(waParam('   '), '-');
});
