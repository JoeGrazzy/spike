import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const pages = (await readdir(new URL('../', import.meta.url))).filter(name => name.endsWith('.html'));
const noncritical = new Set([
  'js/ui-fix.js',
  'js/spike-surface-controls.js',
  'js/spike-feedback-center.js',
  'js/spike-select-experience.js',
  'js/spike-notification-sound.js'
]);

test('Noncritical shared UI enhancements are deferred on every page that loads them', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const match of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
      if (!noncritical.has(match[1])) continue;
      assert.match(match[0], /\bdefer\b/, `${page} should defer ${match[1]}`);
    }
  }
});
