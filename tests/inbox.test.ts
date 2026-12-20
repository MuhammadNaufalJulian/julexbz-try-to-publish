import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMessage } from '../src/lib/inboxCore.ts';

test('pesan valid dibersihkan', () => {
  const r = validateMessage({ name: '  Budi   S ', email: 'BUDI@Example.com ', body: 'Halo, saya tertarik bekerja sama.' });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.name, 'Budi S');
    assert.equal(r.value.email, 'budi@example.com');
  }
});
test('menolak nama, email, atau pesan yang tidak layak', () => {
  assert.equal(validateMessage({ name: 'B', email: 'a@b.co', body: 'pesan cukup panjang' }).ok, false);
  assert.equal(validateMessage({ name: 'Budi', email: 'bukan-email', body: 'pesan cukup panjang' }).ok, false);
  assert.equal(validateMessage({ name: 'Budi', email: 'a@b.co', body: 'pendek' }).ok, false);
  assert.equal(validateMessage(null).ok, false);
});
test('menolak pesan penuh tautan (spam)', () => {
  const body = 'lihat http://a.com dan http://b.com dan http://c.com sekarang juga';
  assert.equal(validateMessage({ name: 'Budi', email: 'a@b.co', body }).ok, false);
});
test('isi dipotong ke batas panjang', () => {
  const r = validateMessage({ name: 'Budi', email: 'a@b.co', body: 'x'.repeat(5000) });
  assert.equal(r.ok && r.value.body.length, 2000);
});
