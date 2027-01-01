import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const html = readSpikePage('feed.html');
const css = fs.readFileSync(path.join(root, 'css/spike-feed-header-layout-fix.css'), 'utf8');
test('Feed header layout override is loaded after existing header authorities', () => {
  const link = '<link rel="stylesheet" href="/css/spike-feed-header-layout-fix.css?v=20270101-feed-header-v3">';
  assert.ok(html.includes(link));
  assert.ok(html.indexOf(link) > html.indexOf('spike-header-system.css'));
  assert.doesNotMatch(html, /spike-feed-mobile-header\.css/, 'legacy 58px mobile header override must not load');
});
test('Feed header stays flush, single-row, unclipped and keeps all existing controls', () => {
  assert.match(css, /position:\s*fixed\s*!important/);
  assert.match(css, /transform:\s*none\s*!important/);
  assert.match(css, /top:\s*0\s*!important/);
  assert.match(css, /margin-block-start:\s*0\s*!important/);
  assert.match(css, /padding-top:\s*0\s*!important/);
  assert.match(css, /flex-flow:\s*row nowrap\s*!important/);
  assert.match(css, /overflow:\s*visible\s*!important/);
  assert.match(css, /#menuBtn[\s\S]*?opacity:\s*1\s*!important/);
  for (const cls of ['brand-logo', 'feed-header-title', 'feed-header-search', 'spike-notification-trigger']) {
    assert.ok(html.includes(`class="${cls}`), `missing ${cls}`);
  }
  assert.match(html, /id="menuBtn"/);
});
test('Feed posts, composer and bottom navigation markup remain intact', () => {
  assert.match(html, /id="posts"/);
  assert.match(html, /id="spikeBottomNav"/);
  assert.match(html, /data-spike-nav="home"/);
  assert.match(html, /class="filters" id="filters"/);
  assert.match(html, /data-filter="forYou"/);
  assert.match(html, /data-filter="following"/);
});
