import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sql = fs.readFileSync(path.join(root, 'supabase/staged/20270102_spike_phase2_verified_domain_slice.sql'), 'utf8');
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json'), 'utf8'));
const erase = fs.readFileSync(path.join(root, 'supabase/functions/spike-account-erasure/index.ts'), 'utf8');
const push = fs.readFileSync(path.join(root, 'supabase/functions/send-web-push/index.ts'), 'utf8');

test('staged domain slice is deliberately not in deployable migration discovery', () => {
  assert.equal(fs.existsSync(path.join(root, 'supabase/migrations/20270102_spike_phase2_verified_domain_slice.sql')), false);
  assert.match(sql, /NOT YET DEPLOYABLE/);
});

test('verified domain slice includes four auth-owned tables and RLS', () => {
  for (const table of ['spike_android_device_lock','spike_muted_users','spike_push_subscriptions','spike_notification_preferences']) {
    assert.match(sql, new RegExp(`create table if not exists public\\.${table}`));
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`));
  }
  assert.equal((sql.match(/references auth\.users\(id\) on delete cascade/g) || []).length, 5);
});

test('push subscription client grants do not permit forging delivery counters', () => {
  assert.match(sql, /grant insert \(user_id, endpoint, p256dh, auth, content_encoding, user_agent, updated_at, disabled_at\)/);
  assert.doesNotMatch(sql, /grant update \([^)]*failure_count/);
  assert.doesNotMatch(sql, /grant update \([^)]*last_success_at/);
});

test('RPC inventory remains complete and explicit', () => {
  assert.equal(Object.keys(inventory.rpc_references).length, 74);
  assert.equal(Object.keys(inventory.table_references).length, 26);
});

test('account erasure remains fail-closed and push endpoint authenticates webhook token', () => {
  assert.match(erase, /const EXECUTION_ENABLED = false/);
  assert.match(erase, /erasure_executor_not_implemented/);
  assert.match(push, /constantTimeEqual\(supplied, secrets\.spike_web_push_webhook_token\)/);
});
