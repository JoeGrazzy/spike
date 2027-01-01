import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const report = await readFile(new URL('../SPIKE_PRODUCTION_RLS_DEPLOYMENT_2027-01-01.md', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations/20270101195508_spike_private_admin_tables_rls_v1.sql', import.meta.url), 'utf8');

test('production private Admin RLS deployment is recorded with its exact remote migration version', () => {
  assert.match(report, /20270101195508_spike_private_admin_tables_rls_v1/);
  assert.match(report, /RLS enabled/);
  assert.match(report, /anon SELECT \/ INSERT/);
  assert.match(report, /authenticated SELECT \/ INSERT/);
  assert.match(report, /owner-session UI smoke test could not be performed/);
});

test('deployed private Admin RLS migration stays fail-closed without client policies', () => {
  assert.match(migration, /ALTER TABLE private\.spike_user_activity ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /ALTER TABLE private\.spike_report_review_events ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /REVOKE ALL ON TABLE[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.doesNotMatch(migration, /CREATE POLICY/i);
});
