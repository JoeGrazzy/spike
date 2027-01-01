import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'supabase/production-migration-baseline.json'), 'utf8'));
const active = fs.readdirSync(path.join(root, 'supabase/migrations')).filter(name => name.endsWith('.sql'));
const review = fs.readdirSync(path.join(root, 'supabase/migrations-unapplied-review')).filter(name => name.endsWith('.sql'));

test('Active migrations match the reviewed production-shared snapshot exactly', () => {
  assert.deepEqual(active.map(name => name.slice(0, 14)).sort(), [...manifest.shared_versions].sort());
  assert.equal(active.length, 104);
});

test('Remote-only migration sources are recorded, never fabricated', () => {
  assert.equal(manifest.live_migration_count, 110);
  assert.equal(manifest.live_only_versions.length, 6);
  for (const version of manifest.live_only_versions) assert.ok(!active.some(name => name.startsWith(version)));
});

test('Local-only and pending migrations are quarantined outside the Supabase CLI migration directory', () => {
  assert.equal(manifest.unapplied_review_versions.length, 4);
  for (const version of manifest.unapplied_review_versions) {
    assert.ok(review.some(name => name.startsWith(version)), `${version} must be archived`);
    assert.ok(!active.some(name => name.startsWith(version)), `${version} must not be active`);
  }
});

test('Migration safety preflight succeeds for the checked-in baseline', () => {
  const result = spawnSync(process.execPath, ['scripts/migration-safety.js'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('Unsafe historical calling migration remains blocked from active migration discovery', () => {
  const unsafe = fs.readFileSync(path.join(root, 'supabase/migrations-unapplied-review/20261228120000_spike_remove_calling_permanently.sql'), 'utf8');
  assert.match(unsafe, /p\.proname ilike '%call%'/);
  assert.ok(!active.some(name => name.startsWith('20261228120000')));
});

test('Storage private-helper privilege migration removes PUBLIC access and preserves authenticated RLS execution', () => {
  const migration = fs.readFileSync(path.join(root, 'supabase/migrations/20270101182130_spike_storage_private_helper_execute_least_privilege_v1.sql'), 'utf8');
  for (const fn of ['can_view_conversation_path', 'can_view_post_media_path', 'can_view_room_path']) {
    assert.match(migration, new RegExp(`revoke execute on function private\\.${fn}\\(text\\) from public`, 'i'));
    assert.match(migration, new RegExp(`grant execute on function private\\.${fn}\\(text\\) to authenticated`, 'i'));
  }
  assert.match(migration, /has_function_privilege\('anon'/);
  assert.match(migration, /has_function_privilege\('authenticated'/);
});
