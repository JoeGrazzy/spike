import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../feed.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/spike-premium-loader.css', import.meta.url), 'utf8');

test('Feed watchdog reports startup failure inside the page and releases the full-screen overlay', () => {
  assert.match(html, /spike-feed-startup-error/);
  assert.match(html, /Could not load/);
  assert.match(html, /loader\.classList\.add\('is-hidden'\)/);
  assert.match(html, /failedAssets/);
  assert.match(html, /Retry Feed/);
  assert.match(css, /\.spike-feed-startup-error/);
});
