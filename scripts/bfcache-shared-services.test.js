import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const badges = await readFile(new URL('../js/spike-notification-badges.js', import.meta.url), 'utf8');
const messages = await readFile(new URL('../js/spike-messages.js', import.meta.url), 'utf8');
const media = await readFile(new URL('../js/spike-feed-composer-media.js', import.meta.url), 'utf8');
const recovery = await readFile(new URL('../js/spike-recovery-password.js', import.meta.url), 'utf8');

test('Header notification badges retain realtime state on BFCache restore and release it on real unload', () => {
  assert.match(badges, /pagehide',\s*event\s*=>\s*\{\s*if\s*\(event\.persisted\)\s*return;/);
  assert.match(badges, /channel\s*=\s*null/);
  assert.match(badges, /window\.addEventListener\('pageshow',[\s\S]*?refresh\(true\)/);
});

test('Messages keeps conversation and inbox channels intact while suspended in BFCache', () => {
  assert.match(messages, /pagehide',\s*event\s*=>\s*\{\s*if\s*\(event\.persisted\)\s*return;/);
  assert.match(messages, /window\.addEventListener\('pageshow',[\s\S]*?refreshAfterResume\(\)/);
});

test('Feed composer attachments survive BFCache navigation but are released on a real page exit', () => {
  assert.match(media, /pagehide',\s*event\s*=>\s*\{\s*if\s*\(!event\.persisted\)\s*destroy\(\);\s*\}/);
});

test('Password recovery auth listener remains active when the recovery page is restored from BFCache', () => {
  assert.match(recovery, /pagehide',\s*event\s*=>\s*\{\s*if\s*\(!event\.persisted\)\s*authListener/);
});
