import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const sql = fs.readFileSync('supabase/migrations/20270102104147_spike_profile_identity_foundation.sql', 'utf8');

test('profile identity is anchored to auth.users and cascades on deletion', () => {
  assert.match(sql, /id uuid primary key references auth\.users\(id\) on delete cascade/i);
});

test('signup trigger provisions profile from allowlisted display name only', () => {
  assert.match(sql, /after insert on auth\.users/i);
  assert.match(sql, /new\.raw_user_meta_data ->> 'display_name'/i);
  assert.doesNotMatch(sql, /raw_user_meta_data\s*->>\s*'(role|account_status|is_verified)'/i);
  assert.match(sql, /on conflict \(id\) do nothing/i);
});

test('profiles are RLS protected and only owner policies are installed', () => {
  assert.match(sql, /alter table public\.profiles enable row level security/i);
  assert.match(sql, /using \(id = \(select auth\.uid\(\)\)\)/i);
  assert.match(sql, /with check \(id = \(select auth\.uid\(\)\)\)/i);
  assert.doesNotMatch(sql, /to anon[\s\S]{0,100}using \(true\)/i);
});

test('username uniqueness is case insensitive and privileged fields are guarded', () => {
  assert.match(sql, /unique index if not exists profiles_username_lower_unique\s+on public\.profiles \(lower\(username\)\)/i);
  assert.match(sql, /new\.role is distinct from old\.role/i);
  assert.match(sql, /new\.is_verified is distinct from old\.is_verified/i);
});
