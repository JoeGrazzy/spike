import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const report = readFileSync(new URL('../SPIKE_ACCOUNT_DELETION_DEPENDENCY_INVENTORY_2027-01-01.md', import.meta.url), 'utf8');

test('live account-deletion dependency inventory records both profile and Auth blockers', () => {
  assert.match(report, /35 foreign keys\*\* referencing `public\.profiles`/);
  assert.match(report, /44 foreign keys\*\* referencing `auth\.users`/);
  assert.match(report, /19 NO ACTION/);
  assert.match(report, /spike_account_deletion_requests\.target_user_id/);
  assert.match(report, /spike_admin_action_events\.actor_id/);
  assert.match(report, /identity-documents/);
  assert.match(report, /NOT IMPLEMENTED and NOT DEPLOYED/);
});
