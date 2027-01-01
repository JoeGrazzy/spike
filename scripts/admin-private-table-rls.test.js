import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../supabase/migrations/20270101195508_spike_private_admin_tables_rls_v1.sql', import.meta.url), 'utf8');
const reviewMigration = await readFile(new URL('../supabase/migrations/20261229182646_spike_security_moderation_room_hardening_v1.sql', import.meta.url), 'utf8');

test('Private Admin tables enable RLS and deny direct client privileges', () => {
  for (const table of ['spike_user_activity', 'spike_report_review_events']) {
    assert.match(migration, new RegExp(`ALTER TABLE private\\.${table} ENABLE ROW LEVEL SECURITY`));
    assert.match(migration, new RegExp(`private\\.${table}`));
  }
  assert.match(migration, /REVOKE ALL ON TABLE[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /has_table_privilege\('anon'/);
  assert.match(migration, /has_table_privilege\('authenticated'/);
  assert.doesNotMatch(migration, /CREATE POLICY/i, 'No direct client policy should expose private Admin rows');
});

test('Report review history remains accessible only through owner/MFA-guarded RPCs', () => {
  assert.match(reviewMigration, /REVOKE ALL ON TABLE private\.spike_report_review_events FROM PUBLIC, anon, authenticated/);
  assert.match(reviewMigration, /IF auth\.uid\(\) IS NULL OR NOT private\.is_admin\(\) OR NOT private\.mfa_access_allowed\(\)/);
  assert.match(reviewMigration, /CREATE OR REPLACE FUNCTION public\.spike_admin_get_report_review_events/);
  assert.match(reviewMigration, /CREATE OR REPLACE FUNCTION public\.spike_admin_review_report/);
});
