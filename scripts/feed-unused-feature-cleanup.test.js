import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../feed.html', import.meta.url), 'utf8');
const features = readFileSync(new URL('../js/spike-feed-features.js', import.meta.url), 'utf8');
const nav = readFileSync(new URL('../js/spike-adaptive-nav.js', import.meta.url), 'utf8');
const settings = readFileSync(new URL('../settings.html', import.meta.url), 'utf8');

test('Feed removes unreachable safety panel while retaining supported controls in Settings', () => {
  assert.doesNotMatch(html, /data-v2-panel="safety"|id="v2Sensitive"|id="v2Spoilers"|id="v2Political"/);
  assert.doesNotMatch(features, /setupSafetyControls|v2FollowingOnly|v2MutedKeywords/);
  for (const id of ['feedFollowingOnly', 'feedMutedKeywords']) assert.ok(settings.includes(`id="${id}"`));
  assert.match(features, /loadNearby\(\)/);
  assert.match(features, /loadReels\(\)/);
});

test('Feed removes dead legacy ranking, story suppression, Reels shell and long-press markup', () => {
  for (const token of ['FEED_RANKING_CONFIG', 'FeedRankingEngine', 'spike-permanent-feature-removal-v23-runtime', 'publishStory', 'openStory', 'reelsShell', 'reelsFullList', 'spikeMediaLongpress']) {
    assert.ok(!html.includes(token), `obsolete Feed hook remains: ${token}`);
  }
  assert.doesNotMatch(nav, /spikeMediaLongpress/);
  assert.match(html, /id="signalTopPicks"/);
  assert.match(html, /id="feedImageViewer"/);
  assert.match(html, /id="spikePostShareOverlay"/);
});

test('Feed keeps its single active composer and supported discovery surfaces', () => {
  assert.match(html, /id="posts"/);
  assert.match(html, /data-v2="forYou"/);
  assert.match(html, /data-v2="discover"/);
  assert.match(html, /data-v2="moments"/);
  assert.match(html, /data-v2="trending"/);
  assert.match(html, /data-v2="reels"/);
  assert.match(html, /data-v2="nearby"/);
  assert.match(features, /setupNearby\(\)/);
  assert.match(features, /loadTopPicks\(\)/);
});

 test('Feed styles do not retain suppression rules for retired markup or the removed safety panel', () => {
  const css = readFileSync(new URL('../css/feed-experience-bundle.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /data-v2-panel="safety"/);
  assert.doesNotMatch(css, /spike-permanent-feature-removal-v23/);
  assert.doesNotMatch(css, /#storiesRow|#storyComposer|\.story-viewer|#postComposer|\.feed-compose/);
  assert.match(css, /\.feed-v2-panel\[data-v2-panel="forYou"\]/);
});
