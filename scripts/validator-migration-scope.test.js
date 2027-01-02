import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const validator = await readFile(new URL('./validate-project.js', import.meta.url), 'utf8');
const report = await readFile(new URL('../SPIKE_BACKEND_MIGRATION_RECONCILIATION_2026-12-29.md', import.meta.url), 'utf8');

test('Local project validation does not claim to verify live Supabase migration history', () => {
  assert.match(validator, /checked-in migration source set is structurally consistent\. This check does not compare or assume any remote Supabase migration history/);
  assert.match(validator, /Validate only the checked-in migration source set/);
  assert.doesNotMatch(validator, /expectedRemoteVersions|expectedLocalVersions|known production baseline/);
});

test('Backend migration drift is documented with exact remote-only and local-only version groups', () => {
  for (const version of ['20261228192432','20261228192640','20261228192718','20261228222102','20261228222848','20261229154201','20261124110000','20261228120000','20261228160000']) {
    assert.ok(report.includes(version), `migration reconciliation report is missing ${version}`);
  }
  assert.match(report, /live migration history now contains 109 versions; the local archive contains 106/);
  assert.match(report, /spike_report_review_events/);
  assert.match(report, /spike_room_update_appearance/);
  assert.match(report, /server-side URL scheme\/length validation|non-HTTPS schemes/);
  assert.match(report, /Leaked-password protection remains disabled \*\*by explicit user instruction\*\*/);
});

const unsafeLocalCallingMigration = await readFile(new URL('../supabase/migrations-unapplied-review/20261228120000_spike_remove_calling_permanently.sql', import.meta.url), 'utf8');

test('Unreconciled local calling migration is explicitly blocked because its wildcard also matches caller presence functions', () => {
  assert.match(unsafeLocalCallingMigration, /p\.proname ilike '%call%'/);
  const productionPresenceFunctions = [
    'spike_friends_presence_for_caller',
    'spike_messaging_presence_for_caller',
    'spike_touch_presence_for_caller',
  ];
  // PostgreSQL ILIKE '%call%' matches the substring inside 'caller'.
  assert.deepEqual(productionPresenceFunctions.filter(name => name.toLowerCase().includes('call')), productionPresenceFunctions);
  assert.match(report, /would match the three legitimate presence functions/);
  assert.match(report, /must \*\*not\*\* be applied as written/);
});
