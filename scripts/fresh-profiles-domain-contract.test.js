import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const contract = JSON.parse(fs.readFileSync('supabase/FRESH_DATABASE_COLUMN_CONTRACT.json', 'utf8'));
const profileColumns = Object.keys(contract.tables.profiles.columns).sort();
const spec = fs.readFileSync('supabase/FRESH_PROFILES_DOMAIN_CONTRACT.md', 'utf8');

test('profiles domain specification covers every observed frontend column', () => {
  for (const column of profileColumns) assert.match(spec, new RegExp('`' + column + '`'), `missing profiles column ${column}`);
  assert.equal(profileColumns.length, 22);
});

test('profiles domain specification preserves critical security and unresolved blockers', () => {
  for (const phrase of ['raw_user_meta_data', 'WITH CHECK', 'security_invoker', 'cross-user', 'role', 'account_status', 'is_verified', 'schema-empty']) {
    assert.ok(spec.includes(phrase), `missing security requirement: ${phrase}`);
  }
  assert.match(spec, /not deployable SQL/i);
  assert.match(spec, /Do not solve this with `USING \(true\)`/);
});
