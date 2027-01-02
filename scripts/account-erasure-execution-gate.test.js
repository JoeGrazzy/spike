import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const worker = readFileSync(new URL('../supabase/functions/spike-account-erasure/index.ts', import.meta.url), 'utf8');
const inventory = readFileSync(new URL('../SPIKE_ACCOUNT_DELETION_DEPENDENCY_INVENTORY_2027-01-01.md', import.meta.url), 'utf8');

test('server Edge Function performs immediate Auth deletion only after owner/MFA and database preflight', () => {
  assert.match(worker, /auth\/v1\/admin\/users/);
  assert.match(worker, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(worker, /auth\/v1\/user/);
  assert.match(worker, /auth\/v1\/factors/);
  assert.match(worker, /claims\.aal !== "aal2"/);
  assert.match(worker, /spike_admin_immediate_erasure_preflight/);
  assert.match(worker, /safe_to_delete !== true/);
  assert.match(worker, /spike_record_account_erasure_receipt/);
  assert.doesNotMatch(worker, /approved_for_erasure|EXECUTION_ENABLED/);
});

test('live dependency inventory requires manual mapping of all FK, financial, audit, shared-content and Storage blockers', () => {
  for (const term of [
    '35 foreign keys', '44 foreign keys', 'spike_withdrawal_requests.user_id',
    'spike_identity_verification_requests.user_id', 'conversations.created_by',
    'rooms.owner_id', 'avatars', 'chat-attachments', 'identity-documents', 'post-media', 'room-media',
  ]) assert.ok(inventory.includes(term), `Missing live blocker ${term}`);
});
