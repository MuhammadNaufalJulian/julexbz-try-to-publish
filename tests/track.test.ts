import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanLabel, cleanPath, deviceOf, isBot, refHost, visitorHash } from '../src/lib/track.ts';

test('isBot: bot dan UA kosong ditolak, browser biasa lolos', () => {
  assert.equal(isBot(''), true);
  assert.equal(isBot('Googlebot/2.1'), true);
  assert.equal(isBot('WhatsApp/2.23'), true);
  assert.equal(isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'), false);
});

test('deviceOf', () => {
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 14) Mobile Safari'), 'hp');
  assert.equal(deviceOf('Mozilla/5.0 (iPad; CPU OS 17_0)'), 'tablet');
  assert.equal(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'desktop');
});

test('cleanPath: buang query, tolak admin/api/dashboard dan bentuk aneh', () => {
  assert.equal(cleanPath('/daftar?x=1#a'), '/daftar');
  assert.equal(cleanPath('/'), '/');
  assert.equal(cleanPath('/admin/performa'), null);
  assert.equal(cleanPath('/api/track'), null);
  assert.equal(cleanPath('/dashboard'), null);
  assert.equal(cleanPath('//evil.com'), null);
  assert.equal(cleanPath('daftar'), null);
  assert.equal(cleanPath(5), null);
  assert.equal(cleanPath('/' + 'a'.repeat(300))!.length, 120);
});

test('cleanLabel dan refHost', () => {
  assert.equal(cleanLabel('CTA-Buat Situsku<script>'), 'cta-buatsituskuscript');
  assert.equal(cleanLabel('   '), null);
  assert.equal(refHost('https://www.instagram.com/julexbz', 'julexbz.com'), 'instagram.com');
  assert.equal(refHost('https://budi.julexbz.com/x', 'julexbz.com'), null);
  assert.equal(refHost('https://julexbz.com/', 'julexbz.com'), null);
  assert.equal(refHost('bukan url', 'julexbz.com'), null);
  assert.equal(refHost('', 'julexbz.com'), null);
});

test('visitorHash: stabil dalam sehari, berbeda antarhari dan antarperangkat, tanpa IP mentah', () => {
  const a = visitorHash('s', '2026-12-08', '1.2.3.4', 'UA');
  assert.equal(a, visitorHash('s', '2026-12-08', '1.2.3.4', 'UA'));
  assert.notEqual(a, visitorHash('s', '2026-12-09', '1.2.3.4', 'UA'));
  assert.notEqual(a, visitorHash('s', '2026-12-08', '1.2.3.5', 'UA'));
  assert.equal(a.length, 32);
  assert.ok(!a.includes('1.2.3.4'));
});
