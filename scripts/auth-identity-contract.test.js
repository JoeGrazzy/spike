import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contract = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_AUTH_IDENTITY_LIFECYCLE_CONTRACT_V1.json'), 'utf8'));
const auth = fs.readFileSync(path.join(root, 'js/spike-auth.js'), 'utf8');

test('Auth identity contract binds profiles to immutable Auth user identity', () => {
  assert.equal(contract.identity_mapping.canonical_auth_identity, 'auth.users.id');
  assert.equal(contract.identity_mapping.profile_identity_column, 'public.profiles.id');
  assert.equal(contract.identity_mapping.client_may_choose_or_change_identity_id, false);
});

test('signup evidence remains aligned with actual frontend metadata and profile lookup', () => {
  assert.match(auth, /supabase\.auth\.signUp\(\{[\s\S]*?options:\s*\{\s*data:\s*\{\s*display_name:\s*name\s*\}/);
  assert.match(auth, /from\(['"]profiles['"]\)\.select\(['"]spike_id['"]\)\.eq\(['"]id['"],\s*user\.id\)/);
  assert.deepEqual(contract.signup_observed_behavior.metadata_allowlist_observed, ['display_name']);
});

test('privileged fields are explicitly excluded from user-controlled signup metadata', () => {
  assert.match(contract.required_database_behavior.metadata_handling, /ALLOWLIST_ONLY/);
  assert.match(contract.lifecycle_security.role_and_account_status, /NEVER ACCEPT FROM SIGNUP_METADATA/);
});

test('deletion paths remain distinct and destructive executor is not approved', () => {
  assert.match(contract.lifecycle_security.self_service_deletion, /THREE_WORKING_DAYS/);
  assert.match(contract.lifecycle_security.admin_deletion, /IMMEDIATE_PERMANENT_DELETE/);
  assert.match(contract.lifecycle_security.deletion_executor, /NOT_APPROVED/);
});
