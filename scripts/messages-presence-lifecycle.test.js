import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-messages.js', import.meta.url), 'utf8');

test('Messages fallback presence polling does not wake while the page is hidden', () => {
  assert.match(source, /function stopPresenceFallback\(\)/);
  assert.match(source, /function startPresenceFallback\(\)/);
  assert.match(source, /document\.hidden \|\| !presenceFallbackRefresh/);
  assert.match(source, /setInterval\(\(\) => \{ if \(!document\.hidden\) presenceFallbackRefresh\(\); \}, 60000\)/);
  assert.match(source, /if \(document\.hidden\) stopPresenceFallback\(\)/);
});

test('Messages resumes fallback presence and refreshes immediately when the page becomes visible', () => {
  assert.match(source, /else \{ startPresenceFallback\(\); refresh\(\); \}/);
  assert.match(source, /window\.addEventListener\('pagehide', event => \{\s*if \(event\.persisted\) return;/);
});
