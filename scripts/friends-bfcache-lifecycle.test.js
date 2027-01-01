import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-friends-controller.js', import.meta.url), 'utf8');

test('Friends preserves its live controller and subscriptions when the browser stores the page in BFCache', () => {
  assert.match(source, /window\.addEventListener\('pagehide',event=>\{if\(event\.persisted\)return;state\.disposed=true/);
  assert.doesNotMatch(source, /pagehide',[\s\S]{0,500}\{once:true\}/);
  assert.match(source, /if \(state\.disposed\) return Promise\.resolve\(\)/);
  assert.match(source, /window\.addEventListener\('focus',\s*refreshIfStale\)/);
  assert.match(source, /document\.addEventListener\('visibilitychange',\s*refreshIfStale\)/);
});

test('Friends fallback presence polling skips hidden, offline and disposed pages', () => {
  assert.match(source, /state\.poll=setInterval\(async\(\)=>\{if\(document\.hidden\|\|!navigator\.onLine\|\|state\.disposed\)return;/);
});

test('Friends refreshes stale connection data after BFCache restoration and immediately after network recovery', () => {
  assert.match(source, /const refreshOnReconnect = \(\) => \{ if \(!state\.disposed && navigator\.onLine\) void refresh\(\{ force: true \}\); \};/);
  assert.match(source, /const refreshAfterRestore = event => \{ if \(event\.persisted\) refreshIfStale\(\); \};/);
  assert.match(source, /window\.addEventListener\('online', refreshOnReconnect\)/);
  assert.match(source, /window\.addEventListener\('pageshow', refreshAfterRestore\)/);
  assert.match(source, /window\.removeEventListener\('online',refreshOnReconnect\)/);
  assert.match(source, /window\.removeEventListener\('pageshow',refreshAfterRestore\)/);
});
