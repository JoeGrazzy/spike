import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const js = readFileSync(new URL('../js/spike-social-actions.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/spike-social-actions.css', import.meta.url), 'utf8');

test('comment panel provides an accessible close action without affecting comment submission', () => {
  assert.match(js, /spike-social-comments-close/);
  assert.match(js, /aria-label',\s*'Close comments'/);
  assert.match(js, /panel\.hidden=true;comment\.setAttribute\('aria-expanded','false'\)/);
  assert.match(js, /comment\.focus\(\{preventScroll:true\}\)/);
  assert.match(js, /db\(\)\.from\('comments'\)\.insert/);
  assert.match(css, /\.spike-social-comments-close:focus-visible/);
});
