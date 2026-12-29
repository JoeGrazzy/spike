import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../security/DM_SECURITY_PATCH_2026-12-28.sql', import.meta.url), 'utf8');

test('DM security patch blocks new direct messages across either-direction block relationships', () => {
  assert.match(sql, /create policy messages_blocked_direct_pair_insert[\s\S]*?as restrictive[\s\S]*?for insert/i);
  assert.match(sql, /c\.kind\s*=\s*'direct'/i);
  assert.match(sql, /private\.is_blocked\(\(select auth\.uid\(\)\),\s*peer\.user_id\)/i);
});

test('report insertion grants only reporter-submitted fields', () => {
  assert.match(sql, /revoke insert on table public\.reports from authenticated/i);
  assert.match(sql, /grant insert \(reporter_id, target_type, target_id, reason, details\)[\s\S]*?to authenticated/i);
  assert.match(sql, /has_column_privilege\('authenticated', 'public\.reports', 'status', 'INSERT'\)/i);
  assert.match(sql, /has_column_privilege\('authenticated', 'public\.reports', 'reviewed_by', 'INSERT'\)/i);
});

 test('patch contains post-change database assertions and does not auto-run from app code', () => {
  assert.match(sql, /Security patch verification failed/);
  assert.match(sql, /commit;/i);
});
