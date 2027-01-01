import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const controller = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations/20270101180000_spike_admin_account_deletion_preflight_v1.sql', import.meta.url), 'utf8');
const validator = await readFile(new URL('./validate-project.js', import.meta.url), 'utf8');

test('Owner can inspect and decide a pending account-deletion request in Admin', () => {
  assert.match(controller, /spike_admin_get_account_deletion_request/);
  assert.match(controller, /spike_admin_review_account_deletion/);
  assert.match(controller, /Approve secure erasure review/);
  assert.match(controller, /Cancel review and restore account/);
  assert.match(controller, /Physical deletion has NOT occurred/);
  assert.match(controller, /spike_admin_account_deletion_preflight/);
});

test('Deletion preflight is owner-guarded, approved-request-only and strictly read-only', () => {
  assert.match(migration, /IF NOT private\.is_admin\(\)/);
  assert.match(migration, /v_status <> 'approved_for_erasure'/);
  assert.match(migration, /The SPIKE owner account cannot be deleted/);
  assert.match(migration, /FROM storage\.objects/);
  assert.match(migration, /pg_constraint/);
  assert.match(migration, /foreign_key_blockers_clear/);
  assert.match(migration, /Read-only preflight only/);
  assert.doesNotMatch(migration, /\b(DELETE\s+FROM|TRUNCATE|UPDATE\s+public\.profiles)\b/i);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.spike_admin_account_deletion_preflight\(uuid\) FROM PUBLIC, anon/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.spike_admin_account_deletion_preflight\(uuid\) TO authenticated/);
});

test('Project validator explicitly tracks the additive deletion-preflight migration', () => {
  assert.match(validator, /20270101180000/);
});
