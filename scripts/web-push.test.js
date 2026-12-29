import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Web Push is opt-in and uses the standards Push API, not Firebase', () => {
  const client = read('js/spike-web-push.js');
  const worker = read('spike-push-sw.js');
  assert.match(client, /Notification\.requestPermission\(\)/);
  assert.match(client, /serviceWorker\.register\('\/spike-push-sw\.js'/);
  assert.match(client, /pushManager\.subscribe/);
  assert.match(client, /spike_push_subscriptions/);
  assert.doesNotMatch(client + worker, /firebase|fcm/i);
});

test('Push worker displays safe notification payloads and opens the routed destination', () => {
  const worker = read('spike-push-sw.js');
  assert.match(worker, /addEventListener\('push'/);
  assert.match(worker, /showNotification/);
  assert.match(worker, /addEventListener\('notificationclick'/);
  assert.match(worker, /\/notifications\.html/);
});

test('Supabase push migration enforces per-user RLS and stores dispatch credentials in Vault', () => {
  const migration = read('supabase/migrations/20261229092548_spike_web_push_notifications_rebuild_v2.sql');
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /auth\.uid\(\)/);
  assert.match(migration, /vault\.decrypted_secrets/);
  assert.match(migration, /net\.http_post/);
  const ownershipMigration = read('supabase/migrations/20261229092811_spike_push_subscription_single_account_v1.sql');
  assert.match(ownershipMigration, /unique \(endpoint\)/i);
  assert.match(migration, /after insert on public\.notifications/i);
  assert.match(migration, /revoke all on function public\.spike_web_push_get_secrets\(\) from public, anon, authenticated/i);
});

test('Push dispatcher validates its private webhook token and removes expired subscriptions', () => {
  const edge = read('supabase/functions/send-web-push/index.ts');
  assert.match(edge, /constantTimeEqual/);
  assert.match(edge, /spike_web_push_get_secrets/);
  assert.match(edge, /status === 404 \|\| status === 410/);
  assert.match(edge, /spike_notification_preferences/);
  assert.match(edge, /spike_push_subscriptions/);
});

test('Settings exposes one device-level push opt-in and syncs notification preferences', () => {
  const html = read('settings.html');
  const controller = read('js/spike-settings-controller.js');
  const push = read('js/spike-web-push.js');
  assert.equal((html.match(/id="spikePushEnabled"/g) || []).length, 1);
  assert.match(controller, /spike:settings-ready/);
  assert.match(controller, /spike:settings-saved/);
  assert.match(push, /spike_notification_preferences/);
});
