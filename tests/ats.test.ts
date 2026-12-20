import test from 'node:test';
import assert from 'node:assert/strict';
import { atsChecks, applyAtsSettings } from '../src/lib/ats.ts';
import { cvLabels } from '../src/lib/cvLabels.ts';
import { defaultContent, sanitizeContent } from '../src/lib/content.ts';

test('gaya modern dan foto aktif menggagalkan pengecekan ATS, terapkan memperbaikinya', () => {
  const c = defaultContent('Budi Santoso');
  c.cv.style = 'modern';
  c.cv.showPhoto = true;
  let r = atsChecks(c);
  assert.equal(r[0].ok, false);
  assert.equal(r[1].ok, false);
  applyAtsSettings(c);
  r = atsChecks(c);
  assert.equal(r[0].ok, true);
  assert.equal(r[1].ok, true);
  assert.equal(c.cv.style, 'ats');
  assert.equal(c.cv.showPhoto, false);
});
test('pengalaman tanpa periode atau deskripsi ditandai', () => {
  const c = defaultContent('Budi Santoso');
  c.experience = [{ role: 'Dev', org: 'X', period: '', desc: '' }];
  assert.equal(atsChecks(c)[6].ok, false);
  c.experience = [{ role: 'Dev', org: 'X', period: '2024 - sekarang', desc: 'Membangun API.' }];
  assert.equal(atsChecks(c)[6].ok, true);
});
test('judul CV per bahasa, bahasa tak dikenal jatuh ke Indonesia', () => {
  assert.equal(cvLabels('en').experience, 'Experience');
  assert.equal(cvLabels('id').skills, 'Keahlian');
  assert.equal(cvLabels('xx').summary, 'Ringkasan');
  assert.equal(cvLabels(undefined).education, 'Pendidikan');
});
test('sanitizeContent menerima gaya ats dan bahasa en, menolak yang tidak dikenal', () => {
  const base = defaultContent('Budi Santoso');
  const ok = sanitizeContent({ ...base, cv: { ...base.cv, style: 'ats', lang: 'en' } });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.deepEqual([ok.value.cv.style, ok.value.cv.lang], ['ats', 'en']);
  assert.equal(sanitizeContent({ ...base, cv: { ...base.cv, lang: 'fr' } }).ok, false);
  assert.equal(sanitizeContent({ ...base, cv: { ...base.cv, style: 'aneh' } }).ok, false);
});
