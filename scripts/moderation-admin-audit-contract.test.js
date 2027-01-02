import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const contract = JSON.parse(await readFile(new URL('supabase/FRESH_MODERATION_ADMIN_AUDIT_CONTRACT_V1.json', root), 'utf8'));
const migration = await readFile(new URL('supabase/migrations/20261229182646_spike_security_moderation_room_hardening_v1.sql', root), 'utf8');
const social = await readFile(new URL('js/spike-social-connections.js', root), 'utf8');
const posts = await readFile(new URL('js/spike-social-actions.js', root), 'utf8');
const messages = await readFile(new URL('js/spike-messages.js', root), 'utf8');
const admin = await readFile(new URL('js/spike-admin-controller.js', root), 'utf8');

test('moderation contract records all three report submission entry points and their current mismatch', () => {
  assert.equal(contract.source_evidence.report_submission_rpc.name, 'spike_submit_abuse_report');
  assert.equal(contract.source_evidence.legacy_direct_report_inserts.length, 2);
  assert.match(social, /rpc\('spike_submit_abuse_report'/);
  assert.match(posts, /from\('reports'\)\.insert/);
  assert.match(messages, /from\('reports'\)\.insert/);
});

test('admin report review remains owner/MFA guarded, row-locked and audited atomically', () => {
  assert.match(migration, /private\.is_admin\(\) OR NOT private\.mfa_access_allowed\(\)/);
  assert.match(migration, /FROM public\.reports[\s\S]*?FOR UPDATE/);
  assert.match(migration, /INSERT INTO private\.spike_report_review_events/);
  assert.match(migration, /REVOKE ALL ON TABLE private\.spike_report_review_events FROM PUBLIC, anon, authenticated/);
  assert.match(admin, /spike_admin_review_report/);
  assert.match(admin, /spike_admin_get_report_review_events/);
});

test('report contract explicitly blocks deployment while base schema and submission RPC are absent', () => {
  assert.equal(contract.status, 'source_reconciled_remote_schema_absent');
  assert.equal(contract.deployment_gate, 'NO_GO_until_base_schema_submission_rpc_RLS_and_all_report_callers_are_verified');
  assert.ok(contract.known_implementation_gaps.length >= 4);
});
