import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../supabase/migrations/20261229182646_spike_security_moderation_room_hardening_v1.sql', import.meta.url), 'utf8');
const ownerGuardMigration = await readFile(new URL('../supabase/migrations/20261229183054_spike_admin_owner_mfa_enforcement_v1.sql', import.meta.url), 'utf8');
const controller = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Report review history is private, append-only, indexed and owner/MFA guarded', () => {
  assert.match(migration, /private\.spike_report_review_events/);
  assert.match(migration, /REVOKE ALL ON TABLE private\.spike_report_review_events FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /private\.is_admin\(\) OR NOT private\.mfa_access_allowed\(\)/);
  assert.match(migration, /spike_admin_review_report/);
  assert.match(migration, /spike_admin_get_report_review_events/);
  assert.match(migration, /FOR UPDATE/);
  assert.match(migration, /INSERT INTO private\.spike_report_review_events/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.spike_admin_review_report\(uuid, text, text\) TO authenticated/);
  assert.match(controller, /spike_admin_review_report/);
  assert.match(controller, /spike_admin_get_report_review_events/);
});

test('Room appearance RPC validates bounded JSON and HTTPS cover URLs server-side', () => {
  assert.match(migration, /octet_length\(p_appearance::text\) > 8192/);
  assert.match(migration, /char_length\(v_cover\) > 2048/);
  assert.match(migration, /v_cover !~\* '\^https:\/\//);
  assert.match(migration, /position\('@' IN v_host\) > 0/);
  assert.match(migration, /CREATE OR REPLACE FUNCTION public\.spike_room_update_appearance/);
});

test('Central owner authorization also enforces opt-in MFA for every admin RPC', () => {
  assert.match(ownerGuardMigration, /AND private\.mfa_access_allowed\(\)/);
  assert.match(ownerGuardMigration, /p\.account_status='active'/);
  assert.match(ownerGuardMigration, /lower\(u\.email\)='eletexjoeytex@gmail\.com'/);
});

const repairMigration = await readFile(new URL('../supabase/migrations/20261229182757_spike_security_definer_search_path_repair_v2.sql', import.meta.url), 'utf8');
const hardeningBaseline = await readFile(new URL('../supabase/migrations-unapplied-review/20261228160000_spike_security_definer_search_path_hardening.sql', import.meta.url), 'utf8');

test('SECURITY DEFINER search paths quote schema identifiers individually and pin pg_temp last', () => {
  assert.match(repairMigration, /format\('%I',btrim\(v_item\)\)/);
  assert.match(repairMigration, /ALTER FUNCTION %s SET search_path TO %s/);
  assert.doesNotMatch(repairMigration, /SET search_path = %L/);
  assert.match(hardeningBaseline, /right\(rtrim\(split_part\(cfg\.setting, '=', 2\)\), 7\) = 'pg_temp'/);
});
