import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contract = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_PROFILES_DOMAIN_CONTRACT_V1.json'), 'utf8'));

test('profiles contract keeps SQL deployment blocked while schema facts remain unresolved', () => {
  assert.equal(contract.status, 'SOURCE_CONTRACT_REVIEWED_SQL_NOT_APPROVED');
  assert.equal(contract.deployment_gate, 'BLOCKED_UNTIL_ALL_UNRESOLVED_ITEMS_ARE_RESOLVED_AND_TESTED');
  assert.ok(contract.unresolved_before_sql.length >= 10);
});

test('profiles self-service and privileged write boundaries do not overlap', () => {
  const self = new Set([...contract.write_contract.self_service_editable_columns, ...contract.write_contract.self_service_privacy_columns]);
  const privileged = new Set(contract.write_contract.privileged_columns);
  const server = new Set(contract.write_contract.server_managed_columns);
  const immutable = new Set(contract.write_contract.immutable_identity_columns);
  for (const field of self) assert.equal(privileged.has(field) || server.has(field) || immutable.has(field), false, `${field} must not be writable by the user`);
  for (const field of privileged) assert.equal(self.has(field), false, `${field} is privileged`);
  assert.equal(self.has('id'), false);
});

test('profiles contract captures observed editor and privacy validation rules', () => {
  assert.deepEqual(contract.validated_application_rules.message_privacy.allowed_values, ['everyone', 'followers', 'nobody']);
  assert.equal(contract.validated_application_rules.username.pattern, '^[a-z0-9._-]{2,40}$');
  assert.equal(contract.validated_application_rules.display_name.max_length, 80);
  assert.equal(contract.validated_application_rules.bio.max_length, 500);
  assert.equal(contract.validated_application_rules.location.max_length, 100);
});

test('profiles public read contract forbids broad table reads', () => {
  assert.equal(contract.public_read_security.broad_profiles_select_policy, 'PROHIBITED');
  assert.equal(contract.public_read_security.public_projection, 'REQUIRED_BEFORE_RELEASE');
  assert.equal(contract.public_read_security.public_profile_page_fails_closed_without_protected_rpc, true);
  assert.equal(contract.public_read_security.direct_read_inventory.wildcard_reads, 0);
});
