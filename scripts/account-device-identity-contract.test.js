import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const accountManager = read('js/spike-account-manager.js');
const headerMenu = read('js/spike-header-menu.js');
const bootstrap = read('js/spike-platform-bootstrap.js');
const identity = read('js/spike-financial-requests.js');
const admin = read('js/spike-admin-controller.js');
const deviceMigration = read('supabase/migrations/20261124110714_spike_single_active_android_device_v1.sql');
const erasureWorker = read('supabase/functions/spike-account-erasure/index.ts');
const contract = JSON.parse(read('supabase/FRESH_ACCOUNT_DEVICE_IDENTITY_CONTRACT_V1.json'));

test('saved account manager stores labels only and caps list at five', () => {
  assert.match(accountManager, /const LIMIT = 5/);
  assert.match(accountManager, /spike\.saved-accounts\.v1/);
  assert.match(accountManager, /const account = \{[\s\S]*?email,[\s\S]*?name:[\s\S]*?provider[\s\S]*?\};/);
  assert.doesNotMatch(accountManager, /metadata\.(avatar_url|picture)|avatar:/);
  assert.match(accountManager, /JSON\.stringify\(cleaned\)/);
  assert.match(accountManager, /JSON\.stringify\(items\.slice\(0, LIMIT\)\)/);
  assert.doesNotMatch(headerMenu, /user_metadata\?\.(avatar_url|picture)|profile\.avatar_url \|\|/);
  assert.match(headerMenu, /Never reuse profile media from legacy Auth metadata/);
  assert.match(accountManager, /signInWithOAuth/);
  assert.equal(contract.account_manager.stores_auth_tokens_or_passwords, false);
});

test('Android device lock is server-owned and platform scoped', () => {
  assert.match(deviceMigration, /enable row level security/i);
  assert.match(deviceMigration, /revoke all on table[\s\S]*from anon, authenticated/i);
  assert.match(deviceMigration, /auth\.uid\(\)/);
  assert.match(deviceMigration, /set search_path = pg_catalog, public/i);
  assert.match(bootstrap, /if \(!isAndroidDevice/);
  assert.equal(contract.android_device_lock.device_id_is_hardware_attestation, false);
});

test('identity verification enforces document type and 10 MiB limit before private upload', () => {
  assert.match(identity, /image\/jpeg','image\/png','application\/pdf/);
  assert.match(identity, /10\*1024\*1024/);
  assert.match(identity, /from\('identity-documents'\)\.upload/);
  assert.match(identity, /upsert:false/);
  assert.match(identity, /spike_submit_identity_verification/);
  assert.match(admin, /createSignedUrl\(row\.document_storage_path,300\)/);
});

test('account erasure remains fail-closed and distinguishes review from physical deletion', () => {
  assert.match(erasureWorker, /const EXECUTION_ENABLED = false/);
  assert.match(erasureWorker, /erasure_executor_not_implemented/);
  assert.doesNotMatch(erasureWorker, /\.auth\.admin\.deleteUser|storage\.from\([^)]*\)\.remove/i);
  assert.equal(contract.account_erasure.self_service_delay_working_days, 3);
  assert.equal(contract.account_erasure.admin_immediate_path_separate, true);
  assert.equal(contract.account_erasure.deployment_authorized, undefined);
});
