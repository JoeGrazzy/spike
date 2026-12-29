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
