import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const html = read('feed.html');
const css = read('css/spike-feed-signal-v5.css');
const feed = read('js/spike-feed-supabase.js');
const composer = read('js/spike-feed-composer-view.js');

test('Signal Feed v5 stylesheet is loaded once after the feed foundation', () => {
  const link = '<link rel="stylesheet" href="css/spike-feed-signal-v5.css">';
  assert.equal(html.split(link).length - 1, 1);
  assert.ok(html.indexOf('css/spike-feed-supabase.css') < html.indexOf(link));
});

test('feed refresh preserves the single post renderer and existing social action attachment', () => {
  assert.match(feed, /function renderPost\(post,profile,media\)/);
  assert.match(feed, /SPIKE_SOCIAL_ACTIONS\?\.attach\(card,post,user\?\.id\)/);
  assert.match(feed, /card\.dataset\.postId=post\.id/);
});

test('composer remains one modular component with one audience and publish control', () => {
  assert.equal((composer.match(/spikeComposerAudience/g) || []).length, 1);
  assert.equal((composer.match(/spike-composer-publish/g) || []).length, 1);
  assert.match(html, /js\/spike-feed-composer\.js/);
});

test('Signal Feed v5 includes responsive media, keyboard focus and reduced-motion support', () => {
  for (const selector of ['.spike-db-post', '.spike-db-post-media', '.feed-v2-nav', ':focus-visible', '@media(max-width:600px)', 'prefers-reduced-motion']) assert.ok(css.includes(selector), `missing ${selector}`);
});
