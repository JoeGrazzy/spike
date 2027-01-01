import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../js/spike-owner-admin-entry.js', import.meta.url), 'utf8');

test('Admin Shield cancels the startup fallback when verification begins', () => {
  assert.match(source, /window\.clearTimeout\(fallbackTimer\)/);
  assert.match(source, /fallbackTimer = 0/);
});

test('Admin Shield refreshes stale owner status after focus or visibility return', () => {
  assert.match(source, /STATUS_MAX_AGE_MS = 30000/);
  assert.match(source, /Date\.now\(\) - lastVerifiedAt >= STATUS_MAX_AGE_MS/);
  assert.match(source, /window\.addEventListener\('focus', refreshIfStale\)/);
  assert.match(source, /document\.addEventListener\('visibilitychange'/);
});

test('Admin Shield keeps online recovery and server-side authorization independent', () => {
  assert.match(source, /window\.addEventListener\('online'/);
  assert.match(source, /profile\?\.role === 'admin' && profile\?\.account_status === 'active'/);
  const guard = fs.readFileSync(new URL('../js/spike-supabase-guard.js', import.meta.url), 'utf8');
  assert.match(guard, /path === 'admin\.html'.*profile\.role !== 'admin'/s);
});
