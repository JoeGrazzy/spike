import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const c = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_MESSAGING_CONTRACT_V1.json'), 'utf8'));
const dm = fs.readFileSync(path.join(root, 'js/spike-messages.js'), 'utf8');
const room = fs.readFileSync(path.join(root, 'js/spike-room-chat.js'), 'utf8');

test('messaging contract covers the direct/group and room-chat table families', () => {
  for (const name of ['conversations','conversation_members','messages','message_reactions','rooms','room_members','room_messages']) assert.ok(c.tables[name], `missing ${name}`);
  assert.match(dm, /from\('conversation_members'\)/);
  assert.match(dm, /from\('message_reactions'\)/);
  assert.match(room, /from\('room_messages'\)/);
});

test('observed direct-message RPC arguments match frontend callsites', () => {
  assert.match(dm, /rpc\('can_message_spike_user',\s*\{\s*p_sender:\s*user\.id,\s*p_recipient:/);
  assert.match(dm, /rpc\('create_conversation',\s*\{\s*participant_ids:\s*participantIds,\s*conversation_title:\s*title/);
  assert.deepEqual(c.observed_rpc_contracts.create_conversation.arguments, { participant_ids: 'uuid[]', conversation_title: 'text or null' });
});

test('room-chat RPC contracts retain source uncertainty instead of inventing returns', () => {
  assert.match(room, /rpc\('spike_room_send_message'/);
  assert.match(room, /rpc\('spike_room_send_reply'/);
  assert.equal(c.observed_rpc_contracts.spike_room_send_message.returns, 'not inferred');
  assert.ok(c.not_inferred.some(x => x.includes('Complete room RPC arguments')));
});

test('security and fresh-project deployment gates remain explicit', () => {
  assert.ok(c.security_requirements.some(x => x.includes('active conversation members')));
  assert.ok(c.security_requirements.some(x => x.includes('chat-attachments remains private')));
  assert.equal(c.status, 'SOURCE_CONTRACT_REVIEWED_SQL_NOT_APPROVED');
  assert.match(c.deployment_gate, /^BLOCKED_UNTIL_/);
});
