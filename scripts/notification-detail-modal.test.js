import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../notifications.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('../js/spike-notifications.js', import.meta.url), 'utf8');

test('notification detail opens in a centered, bounded modal rather than a bottom sheet', () => {
  assert.match(html, /\.notif-modal\s*\{[^}]*place-items:\s*center/s);
  assert.doesNotMatch(html, /\.notif-modal\s*\{[^}]*place-items:\s*end\s+center/s);
  assert.match(html, /\.notif-modal-card\s*\{[^}]*max-height:\s*min\(82dvh,\s*760px\)/s);
  assert.match(html, /\.notif-modal-card\s*\{[^}]*border-radius:\s*24px/s);
  assert.match(html, /backdrop-filter:\s*blur\(12px\)/);
});

test('notification taps still mark unread items read and open full message details', () => {
  assert.match(js, /if\(!row\.is_read\)await setRead\(row\.id\);const destination=await requestDestination\(row\);if\(destination\)\{location\.assign\(destination\);return;\}openModal\(row\)/);
  assert.match(js, /notificationModalBody'\)\.textContent=String\(row\.body\|\|'No additional details\.'\)/);
  assert.match(js, /notificationModalContext/);
});

test('notification modal supports accessible dismissal and keyboard focus handling', () => {
  assert.match(html, /role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby=/);
  assert.match(js, /if\(e\.key==='Escape'\)closeModal\(\);trapModalFocus\(e\)/);
  assert.match(js, /modalReturnFocus\?\.isConnected\)modalReturnFocus\.focus\(\)/);
  assert.match(js, /e\.target\.id==='notificationModal'\)closeModal\(\)/);
});


test('notification detail has a spring-like center entrance and a staged fade-and-slide close', () => {
  assert.match(html, /transform: translate3d\(0, 34px, 0\) scale\(\.965\)/);
  assert.match(html, /cubic-bezier\(\.2, 1\.35, \.35, 1\)/);
  assert.match(html, /\.notif-modal\.is-closing\s*\{[^}]*opacity:\s*0/s);
  assert.match(html, /\.notif-modal\.is-closing \.notif-modal-card\s*\{[^}]*translate3d\(0, 22px, 0\)/s);
  assert.match(js, /modal\.classList\.add\('is-closing'\)/);
  assert.match(js, /setTimeout\(\(\)=>\{[\s\S]*?modal\.setAttribute\('aria-hidden','true'\)/);
  assert.match(js, /clearTimeout\(modalCloseTimer\)/);
});
