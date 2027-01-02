import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const report = readFileSync(new URL('../SPIKE_ACCOUNT_DELETION_LIVE_BACKEND_AUDIT_2027-01-01.md', import.meta.url), 'utf8');

test('admin deletion review never claims that it physically erases an account', () => {
  assert.match(controller, /Start permanent deletion review/);
  assert.match(controller, /It does NOT immediately erase authentication, storage or legally retained financial records/);
  assert.match(controller, /Permanent erasure has not yet occurred/);
  assert.doesNotMatch(controller, /spike_admin_permanently_delete_account/);
});

test('account deletion implementation gap and production safety requirements stay documented', () => {
  assert.match(report, /no permanent-deletion RPC and no deployed account-deletion Edge Function/i);
  assert.match(report, /financial ledgers or audit evidence/i);
  assert.match(report, /active owner profile, AAL2\/MFA/i);
  assert.match(report, /Permanent account deletion is \*\*not implemented or deployed\*\*/);
});
