import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Admin purchase search debounces backend requests while dropdown filters remain immediate', () => {
  assert.match(source, /purchaseSearchTimer: null/);
  assert.match(source, /\$\('purchaseSearch'\)\?\.addEventListener\('input',[\s\S]*?window\.setTimeout\([\s\S]*?260\)/);
  assert.match(source, /\['coinOrderFilter','verifiedOrderFilter'\]\.forEach\(id => \$\(id\)\?\.addEventListener\('change'/);
  assert.doesNotMatch(source, /\['coinOrderFilter','verifiedOrderFilter','purchaseSearch'\]/);
  assert.match(source, /pagehide', event => \{ stopOverviewPolling\(\); if \(event\.persisted\) return;[\s\S]*?purchaseSearchTimer\)/);
});
