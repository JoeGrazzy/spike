import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contract = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_NOTIFICATION_DELIVERY_CONTRACT.json'), 'utf8'));
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('notification contract keeps recipient and delivery boundaries explicit', () => {
  assert.ok(contract.tables.notifications.required_invariants.includes('user_id_is_recipient'));
  assert.equal(contract.deployment_decision, 'NO_GO');
});

test('preference contract includes all ten client categories', () => {
  assert.equal(contract.tables.spike_notification_preferences.preference_keys.length, 10);
  assert.ok(contract.tables.spike_notification_preferences.preference_keys.includes('friend_requests'));
});

test('push subscription contract enforces single-account endpoint ownership', () => {
  assert.match(contract.tables.spike_push_subscriptions.uniqueness, /globally unique/i);
  assert.ok(contract.tables.spike_push_subscriptions.security_invariants.some(x => x.includes('account switch')));
});

test('push credentials remain server-side and delivery failure preserves inbox rows', () => {
  assert.match(contract.delivery.authorization, /service_role only/i);
  assert.match(contract.delivery.failure_behavior, /notification row remains saved/i);
  assert.ok(contract.tables.spike_push_subscriptions.security_invariants.some(x => x.includes('never expose private VAPID')));
});
