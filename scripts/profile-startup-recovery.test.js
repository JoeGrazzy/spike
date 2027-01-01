import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-profile-runtime.js', import.meta.url), 'utf8');

test('Profile critical auth and identity requests have bounded timeouts', () => {
  assert.match(source, /withTimeout\(client\.auth\.getUser\(\),12000/);
  assert.match(source, /withTimeout\(client\.from\('profiles'\)[\s\S]*?\.maybeSingle\(\),15000/);
});

test('Profile retry requested during an in-flight boot is queued instead of silently ignored', () => {
  assert.match(source, /if\(state\.loading\)\{state\.retryRequested=true;return;\}/);
  assert.match(source, /if\(state\.retryRequested&&!bootSucceeded\)\{state\.retryRequested=false;window\.setTimeout\(\(\)=>boot\(\),0\);\}/);
});

test('Profile event bindings are registered once across startup retries', () => {
  assert.match(source, /if\(!state\.bound\)\{state\.bound=true;bind\(\);\}/);
  assert.match(source, /bound: false/);
});

test('Profile verification and mute migration do not block the critical identity render', () => {
  assert.match(source, /state\.user=data\.user;void migrateLocalMutes\(\)/);
  assert.match(source, /state\.profile=result\.data;paintProfile\(\)/);
  assert.match(source, /void withTimeout\(client\.rpc\('get_public_profiles'/);
});
