import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../feed.html', import.meta.url), 'utf8');

test('Feed defers noncritical compatibility and interaction enhancements until HTML parsing completes', () => {
  for (const src of ['js/spike-feedback-center.js','js/spike-select-experience.js','js/spike-feed-deep-links.js']) {
    const tag = html.match(new RegExp(`<script\\b[^>]*src=["']${src.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}["'][^>]*>`))?.[0];
    assert.ok(tag, `Feed is missing ${src}`);
    assert.match(tag, /\bdefer\b/, `${src} should not block Feed HTML parsing`);
  }
  assert.match(html, /<script src="js\/spike-platform-bootstrap\.js[^>]*><\/script>/);
  assert.match(html, /<script src="js\/spike-theme-bootstrap\.js"><\/script>/);
});
