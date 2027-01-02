import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const c = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_SOCIAL_RELATIONSHIPS_CONTRACT_V1.json'), 'utf8'));
const bootstrap = fs.readFileSync(path.join(root, 'js/spike-platform-bootstrap.js'), 'utf8');
const socialActions = fs.readFileSync(path.join(root, 'js/spike-social-actions.js'), 'utf8');

test('social relationship contract defines reciprocal accepted friendship and directional pending requests', () => {
  assert.match(c.relationship_semantics.friendship_definition, /Both directed follows rows/);
  assert.match(c.relationship_semantics.pending_incoming, /auth\.uid\(\)/);
  assert.ok(c.tables.follows.required_invariants.includes('at most one edge per ordered follower/following pair'));
});

test('reviewed friend-request RPC arguments match retained SQL and frontend callers', () => {
  assert.match(bootstrap, /rpc\('spike_send_friend_request',\s*\{\s*p_target_user_id:/);
  assert.match(bootstrap, /rpc\('spike_accept_friend_request',\s*\{\s*p_from_user_id:/);
  assert.match(bootstrap, /rpc\('spike_decline_friend_request',\s*\{\s*p_from_user_id:/);
  assert.match(bootstrap, /rpc\('spike_cancel_friend_request',\s*\{\s*p_target_user_id:/);
  assert.equal(c.observed_rpc_contracts.spike_list_mutual_friends.returns, 'table(user_id uuid, created_at timestamptz)');
});

test('contract explicitly captures client-side write-path conflicts for remediation', () => {
  assert.match(bootstrap, /from\('follows'\)\.delete\(\)/);
  assert.match(socialActions, /from\('blocks'\)\.insert\(/);
  assert.ok(c.source_conflicts_and_gaps.some(x => x.includes('legacy unfriend fallback')));
  assert.ok(c.source_conflicts_and_gaps.some(x => x.includes('social post action inserts into blocks')));
});

test('fresh social SQL remains blocked until schema, RLS and RPC gaps are resolved', () => {
  assert.equal(c.status, 'SOURCE_CONTRACT_REVIEWED_SQL_NOT_APPROVED');
  assert.match(c.deployment_gate, /^BLOCKED_UNTIL_/);
  assert.ok(c.not_inferred.length >= 5);
});
