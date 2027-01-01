import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const policy = readFileSync(new URL('../SPIKE_ACCOUNT_ERASURE_RETENTION_POLICY_2027-01-01.md', import.meta.url), 'utf8');

test('account-erasure retention decisions cover financial, audit, identity and user content separately', () => {
  for (const term of ['Wallet ledger', 'Withdrawal requests', 'Moderation, reports', 'Identity verification documents', 'Supabase Storage objects', 'Shared conversations and rooms']) {
    assert.ok(policy.toLowerCase().includes(term.toLowerCase()), `Missing retention class: ${term}`);
  }
  assert.match(policy, /six years from record creation/i);
  assert.match(policy, /24 months after case closure/i);
  assert.match(policy, /The six-year period applies to required accounting records, not every item of user data/i);
});

test('erasure retry policy requires idempotency, checkpoints, fail-closed unknown dependencies and privacy-safe receipts', () => {
  assert.match(policy, /One immutable request UUID/);
  assert.match(policy, /Storage removals are idempotent/);
  assert.match(policy, /fails closed/i);
  assert.match(policy, /must not contain the original user UUID, email, phone, IP address, document path/i);
  assert.match(policy, /Auth identity is deleted only after the database transaction/i);
});

test('Cloudinary stays excluded and owner/MFA authorization remains mandatory', () => {
  assert.match(policy, /Cloudinary is explicitly excluded/i);
  assert.match(policy, /configured owner identity, active profile and existing MFA\/AAL2 guard/i);
});
