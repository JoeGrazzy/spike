import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const contract = JSON.parse(readFileSync(new URL('../supabase/SPIKE_ROOMS_LIVE_SESSIONS_CONTRACT.json', import.meta.url), 'utf8'));
const report = readFileSync(new URL('../SPIKE_PHASE2_ROOMS_LIVE_SESSIONS_CONTRACT_2027-01-02.md', import.meta.url), 'utf8');
const bootstrap = readFileSync(new URL('../js/spike-room-bootstrap.js', import.meta.url), 'utf8');
const features = readFileSync(new URL('../js/spike-room-features.js', import.meta.url), 'utf8');
const chat = readFileSync(new URL('../js/spike-room-chat.js', import.meta.url), 'utf8');

test('Rooms contract inventories the four frontend-observed room tables and key fields', () => {
  assert.deepEqual(Object.keys(contract.tables).sort(), ['room_invites', 'room_members', 'room_messages', 'rooms']);
  for (const field of ['owner_id', 'visibility', 'status', 'capacity', 'active_host_id']) assert.ok(contract.tables.rooms.includes(field));
  for (const field of ['room_id', 'user_id', 'member_role', 'joined_at', 'left_at']) assert.ok(contract.tables.room_members.includes(field));
});

test('Rooms contract inventories the source-observed moderation, lifecycle and gift RPC surface', () => {
  for (const name of ['spike_room_accept_invite','spike_room_moderate_member','spike_room_transfer_host','spike_rooms_start','spike_rooms_end','spike_rooms_leave','spike_room_report','spike_send_room_gift']) assert.ok(contract.rpcs[name]);
  assert.match(features, /p_idempotency_key/);
});

test('Room join and rejoin direct writes are explicitly gated by server-side authorization requirements', () => {
  assert.match(bootstrap, /from\('room_members'\)\.insert/);
  assert.match(bootstrap, /from\('room_members'\)\.update/);
  assert.match(report, /atomically enforce room visibility, bans, capacity/);
  assert.match(report, /Prefer a single server-side join\/rejoin RPC/);
});

test('Room Realtime is private and requires active membership; presence is not durable membership', () => {
  assert.equal(contract.realtime.private, true);
  assert.match(chat, /config:\{private:true/);
  assert.match(report, /Presence is ephemeral and must not be treated as durable membership/);
  assert.equal(contract.deployment_allowed, false);
});
