import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Admin overview polling exists only while the overview is active and the page is visible', () => {
  assert.match(source, /function stopOverviewPolling\(\)/);
  assert.match(source, /function syncOverviewPolling\(\)/);
  assert.match(source, /if \(document\.hidden \|\| state\.activeView !== 'overview'\)/);
  assert.match(source, /if \(state\.overviewTimer\) return;/);
  assert.match(source, /state\.overviewTimer = window\.setInterval\([\s\S]*?60000\)/);
  assert.match(source, /state\.activeView = name;\s*syncOverviewPolling\(\)/);
});

test('Admin polling pauses on pagehide and synchronizes after visibility or BFCache return', () => {
  assert.match(source, /document\.addEventListener\('visibilitychange',[\s\S]*?syncOverviewPolling\(\)/);
  assert.match(source, /window\.addEventListener\('pageshow', syncOverviewPolling\)/);
  assert.match(source, /window\.addEventListener\('pagehide',[\s\S]*?stopOverviewPolling\(\)/);
});
