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
  assert.match(detail, /Start permanent deletion review/);
  assert.ok(detail.indexOf('if (isOwner && !isSelectedOwnerAccount)') < detail.indexOf('Start permanent deletion review'));
});

test('a pending deletion cannot be submitted again from the user detail actions', () => {
  assert.match(detail, /if \(user\.account_status === 'deletion_pending'\)[\s\S]*?Deletion is pending/);
  assert.match(detail, /if \(user\.account_status !== 'deletion_pending'\)[\s\S]*?Start permanent deletion review/);
});
