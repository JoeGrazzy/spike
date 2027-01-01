import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readSpikePage('feed.html');
const search = readFileSync(new URL('../js/spike-universal-search.js', import.meta.url), 'utf8');
const features = readFileSync(new URL('../js/spike-feed-features.js', import.meta.url), 'utf8');

test('Feed header search has an accessible universal-search dialog and real result tabs', () => {
  assert.match(html, /id="feedHeaderSearch"/);
  assert.match(html, /id="spikeAiSearchOverlay"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /id="spikeSearchForm"/);
  for (const tab of ['all','people','posts','topics']) assert.match(html, new RegExp(`data-search-tab="${tab}"`));
  assert.match(html, /js\/spike-universal-search\.js/);
});

test('universal search queries published posts and profile identity fields without bypassing Supabase policies', () => {
  assert.match(search, /from\('profiles'\)/);
  assert.match(search, /from\('posts'\)/);
  assert.match(search, /\.eq\('status', 'published'\)/);
  assert.match(search, /\.ilike\('body', pattern\)/);
  assert.match(search, /\.ilike\('display_name', pattern\)/);
  assert.match(search, /\.ilike\('username', pattern\)/);
  assert.match(search, /\.range\(0, 29\)/);
  assert.match(search, /loadMorePosts/);
  assert.match(search, /spike-search-load-more/);
  assert.doesNotMatch(search, /service_role|SUPABASE_SERVICE_ROLE/);
});

test('search protects against stale responses and supports keyboard, backdrop and focus dismissal', () => {
  assert.match(search, /state\.sequence/);
  assert.match(search, /state\.sequence\+\+; setBusy\(false\)/);
  assert.match(search, /setTimeout\(\(\) => void search\(value\), 520\)/);
  assert.match(search, /event\.key === 'Escape'/);
  assert.match(search, /event\.key !== 'Tab'/);
  assert.match(search, /event\.target === overlay/);
  assert.match(search, /previousFocus\.focus/);
});

test('recent searches are local, bounded and clearable; results are created with safe text nodes', () => {
  assert.match(search, /spike-search-recent-v1/);
  assert.match(search, /\.slice\(0, 6\)/);
  assert.match(search, /removeItem\(RECENT_KEY\)/);
  assert.match(search, /textContent = value/);
  assert.match(search, /createElement\(tag\)/);
});

test('Explore search uses the sanitized query consistently for post and profile matching', () => {
  assert.match(features, /fetchPosts\(\{ search: safeTerm\.replace\(\/\^#\/, ''\), limit: 40 \}\)/);
});

test('Universal Search retries a network-failed query once connectivity returns while the search dialog remains open', () => {
  assert.match(search, /retryOnReconnect: ''/);
  assert.match(search, /const isNetworkFailure = error => navigator\.onLine === false/);
  assert.match(search, /if \(isNetworkFailure\(error\)\) state\.retryOnReconnect = term/);
  assert.match(search, /window\.addEventListener\('online', \(\) => \{/);
  assert.match(search, /if \(!state\.retryOnReconnect \|\| !overlay\.classList\.contains\('open'\)\) return/);
  assert.match(search, /void search\(term\)/);
  assert.match(search, /state\.retryOnReconnect = ''/);
});
