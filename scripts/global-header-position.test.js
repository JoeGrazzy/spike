import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('global header standard matches Feed 76px top-edge geometry', () => {
  const css = readFileSync('css/spike-global-header-standard.css', 'utf8');
  assert.match(css, /height:\s*76px\s*!important/);
  assert.match(css, /min-height:\s*76px\s*!important/);
  assert.match(css, /max-height:\s*76px\s*!important/);
  assert.match(css, /top:\s*0\s*!important/);
  assert.match(css, /padding-block:\s*7px\s*!important/);
});

test('all pages loading the shared header standard use the current cache version', () => {
  const pages = readdirSync('.').filter(x => x.endsWith('.html'));
  const linked = pages.filter(x => readFileSync(x, 'utf8').includes('spike-global-header-standard.css'));
  assert.ok(linked.length >= 25, `Expected broad page coverage, found ${linked.length}`);
  for (const page of linked) {
    assert.match(readFileSync(page, 'utf8'), /spike-global-header-standard\.css\?v=20270101-header-v3/ , page);
  }
});
