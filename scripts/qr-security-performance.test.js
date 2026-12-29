import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const runtime = readFileSync(new URL('../js/spike-profile-runtime.js', import.meta.url), 'utf8');
const profile = readFileSync(new URL('../profile.html', import.meta.url), 'utf8');

test('SPIKE QR payload parsing is restricted to same-origin profile routes and valid UUIDs', () => {
  assert.match(runtime, /url\.origin !== location\.origin/);
  assert.match(runtime, /url\.username \|\| url\.password/);
  assert.match(runtime, /path === '\/profile\.html'/);
  assert.match(runtime, /path === '\/u' \|\| path\.startsWith\('\/u\/'\)/);
  assert.match(runtime, /\[1-8\]\[0-9a-f\]\{3\}/);
  assert.match(runtime, /text\.length > 2048/);
});

test('QR gallery rejects oversized uploads and scanner reuses a throttled canvas', () => {
  assert.match(runtime, /file\.size > 12 \* 1024 \* 1024/);
  assert.match(runtime, /timestamp - lastScanAt >= 100/);
  assert.match(runtime, /const scanCanvas = document\.createElement\('canvas'\)/);
  assert.match(runtime, /scanContext\.drawImage\(video, 0, 0, w, h\)/);
});

test('QR, scanner and connect preview overlays expose dialog semantics', () => {
  for (const id of ['qrOverlay', 'scannerOverlay', 'connectPreview']) {
    assert.match(profile, new RegExp(`aria-modal="true"[^>]*id="${id}"|id="${id}"[^>]*aria-modal="true"`));
  }
});

test('SP ID share sheet has working system, WhatsApp and copy actions without dead friend-selection controls', () => {
  for (const id of ['spidShareSystem', 'spidShareWhatsApp', 'spidShareCopy', 'spidShareClose']) {
    assert.match(runtime, new RegExp(`\\$\\('${id}'\\)\\?\\.addEventListener`));
  }
  assert.match(runtime, /navigator\.share\(\{title:`\$\{nameOf\(state\.profile\)\} on SPIKE`,text,url\}\)/);
  assert.match(runtime, /https:\/\/wa\.me\/\?text=/);
  assert.match(runtime, /SPIKE ID and profile link copied/);
  assert.doesNotMatch(profile, /spidFriendSearch|spidSendFriends|OR SHARE WITH SPIKE FRIENDS/);
});
