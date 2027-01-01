import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const pages = readdirSync(new URL('../', import.meta.url))
  .filter(name => name.endsWith('.html'));

test('every SPIKE HTML page loads the shared global header standard', () => {
  assert.equal(pages.length, 30, 'the page inventory changed; review coverage');
  for (const page of pages) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /css\/spike-global-header-standard\.css\?v=20270101-header-v3/, `${page} is missing the shared header stylesheet`);
  }
});

test('global header standard uses top-edge sticky flow and safe-area insets without an arbitrary top gap', () => {
  const css = readFileSync(new URL('../css/spike-global-header-standard.css', import.meta.url), 'utf8');
  assert.match(css, /position:\s*sticky\s*!important/);
  assert.match(css, /inset-block-start:\s*0\s*!important/);
  assert.match(css, /env\(safe-area-inset-top,\s*0px\)/);
  assert.doesNotMatch(css, /max\(18px,\s*env\(safe-area-inset-top/);
  assert.match(css, /body > header\.header/);
  assert.match(css, /scanner-top|camera/i);
});

test('shared header standard covers the additional primary page header variants', () => {
  const css = readFileSync(new URL('../css/spike-global-header-standard.css', import.meta.url), 'utf8');
  for (const selector of ['.ref-top', '.friends-header', '.social-top', '.room-header', '.hc-header']) {
    assert.ok(css.includes(selector), `missing global header coverage for ${selector}`);
  }
});
