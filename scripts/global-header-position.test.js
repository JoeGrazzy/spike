import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('central header system keeps a consistent 76px standard and a dedicated 68px Feed contract', () => {
  const css = readFileSync('css/spike-header-system.css', 'utf8');
  assert.match(css, /--spike-header-height:\s*76px/);
  assert.match(css, /--spike-header-feed-height:\s*68px/);
  assert.match(css, /top:\s*0\s*!important/);
  assert.match(css, /position:\s*sticky\s*!important/);
  assert.match(css, /position:\s*fixed\s*!important/);
});

test('all pages use the same cache-versioned header system', () => {
  const pages = readdirSync('.').filter(x => x.endsWith('.html'));
  assert.equal(pages.length, 30);
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    assert.match(html, /spike-header-system\.css\?v=20270101-header-system-v2/, page);
    assert.doesNotMatch(html, /spike-global-header-standard\.css/ , `${page} still loads legacy header CSS`);
  }
});
