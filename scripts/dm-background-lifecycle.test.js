import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const messages = readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');
const notifications = readFileSync(new URL('../js/spike-notifications.js', import.meta.url), 'utf8');
const badges = readFileSync(new URL('../js/spike-notification-badges.js', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../worker.js', import.meta.url), 'utf8');

test('DM reconciles thread or inbox after returning online or visible', () => {
  assert.match(messages, /window\.addEventListener\('online', refreshAfterResume\)/);
  assert.match(messages, /window\.addEventListener\('pageshow'/);
  assert.match(messages, /document\.addEventListener\('visibilitychange'/);
  assert.match(messages, /await loadMessages\(\);\s*await markRead\(\)/);
  assert.match(messages, /await loadInbox\(\);\s*await refreshInboxPresence\(\)/);
});

test('inbox does not race its initial load with the first realtime subscription', () => {
  assert.match(messages, /if \(inboxHasSubscribed\)\s*\{\s*loadInbox\(\)/);
  assert.match(messages, /inboxHasSubscribed = true/);
});

test('notification inbox refreshes after resume and after realtime reconnect', () => {
  assert.match(notifications, /window\.addEventListener\('online'/);
  assert.match(notifications, /window\.addEventListener\('pageshow'/);
  assert.match(notifications, /document\.addEventListener\('visibilitychange'/);
  assert.match(notifications, /channelHasSubscribed\)\{load\(\)/);
  assert.match(notifications, /if\(busy\)\{loadAgain=true;return;\}/);
});

test('header notification badge reconciles after resume and realtime reconnect', () => {
  assert.match(badges, /window\.addEventListener\('online'/);
  assert.match(badges, /window\.addEventListener\('pageshow'/);
  assert.match(badges, /document\.addEventListener\('visibilitychange'/);
  assert.match(badges, /badgeChannelHasSubscribed\) refresh\(true\)/);
  assert.match(badges, /if \(force\) refreshQueued = true/);
  assert.match(badges, /if \(refreshQueued\).*refresh\(true\)/s);
});

test('Cloudflare Worker remains a static asset server with no background push handler', () => {
  assert.match(worker, /env\.ASSETS\.fetch\(request\)/);
  assert.doesNotMatch(worker, /pushManager|showNotification|addEventListener\(['"]push/);
  assert.equal(existsSync(new URL('../sw.js', import.meta.url)), false);
});
