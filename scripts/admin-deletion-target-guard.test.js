import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const detailStart = controller.indexOf('async function renderUserDetail(user)');
const detailEnd = controller.indexOf('\nasync function ', detailStart + 1);
const detail = controller.slice(detailStart, detailEnd > detailStart ? detailEnd : undefined);

test('owner account is excluded from all destructive account controls in the detail view', () => {
  assert.match(detail, /const isSelectedOwnerAccount\s*=\s*String\(user\.id[\s\S]*?String\(state\.user\?\.id/);
  assert.match(detail, /if\s*\(isOwner\s*&&\s*!isSelectedOwnerAccount\)/);
  assert.match(detail, /Delete user permanently/);
  assert.ok(detail.indexOf('if (isOwner && !isSelectedOwnerAccount)') < detail.indexOf('Delete user permanently'));
});

test('every non-owner account can use immediate delete without entering a pending or review state', () => {
  assert.match(detail, /Delete user permanently[\s\S]*?functions\.invoke\('spike-account-erasure'/);
  assert.match(detail, /pending_review_cleared/);
  assert.doesNotMatch(detail, /Start permanent deletion review|spike_admin_request_account_deletion|Deletion is pending/);
});
