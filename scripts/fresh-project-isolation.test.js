import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

 test('fresh Supabase project isolation guard passes', () => {
  const result = spawnSync(process.execPath, ['scripts/check-fresh-project-isolation.js'], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /Fresh-project isolation check passed/);
});
