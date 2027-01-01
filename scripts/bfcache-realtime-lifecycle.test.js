import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const feed = await readFile(new URL('../js/spike-feed-supabase.js', import.meta.url), 'utf8');
const notifications = await readFile(new URL('../js/spike-notifications.js', import.meta.url), 'utf8');

test('Feed keeps infinite-scroll and realtime services alive when restored from BFCache', () => {
  assert.match(feed, /pagehide',event=>\{if\(!event\.persisted\)observer\.disconnect\(\);\}/);
  assert.match(feed, /window\.addEventListener\('pagehide',event=>\{[\s\S]*?if\(event\.persisted\)return;[\s\S]*?removeRealtimeChannel\(\)/);
  assert.match(feed, /window\.addEventListener\('pageshow',handlePageShow\)/);
  assert.doesNotMatch(feed, /pagehide',[^\n]*once:true/);
});

test('Notifications keeps its realtime channel on BFCache pages and refreshes data on resume', () => {
  assert.match(notifications, /pagehide',event=>\{if\(event\.persisted\)return;/);
  assert.doesNotMatch(notifications, /pagehide',[^\n]*once:true/);
  assert.match(notifications, /window\.addEventListener\('pageshow',[\s\S]*?refreshOnResume\(\)/);
});
