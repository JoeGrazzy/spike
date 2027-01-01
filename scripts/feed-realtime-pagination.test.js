import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-feed-supabase.js', import.meta.url), 'utf8');

test('Feed pagination is deterministic and a failed next page pauses automatic retries', () => {
  assert.match(source, /\.order\('created_at',\{ascending:false\}\)\.order\('id',\{ascending:false\}\)\.range\(feedOffset,feedOffset\+19\)/);
  assert.match(source, /else if\(!feedHasMore\|\|paginationPaused\)return/);
  assert.match(source, /paginationPaused=true;host\.append\(panel\)/);
  assert.match(source, /if\(!reset\)paginationPaused=false;panel\.remove\(\);loadFeed\(reset\)/);
  assert.match(source, /!paginationPaused&&!loading&&navigator\.onLine/);
});

test('Feed ignores duplicate load-more requests while a page is already loading', () => {
  assert.match(source, /if\(loading\)\{if\(reset\)reloadQueued=true;return;\}/);
});

test('Feed realtime refreshes are coalesced and recover with bounded backoff', () => {
  assert.match(source, /realtimeRefreshTimer=window\.setTimeout\(\(\)=>\{realtimeRefreshTimer=0;loadFeed\(true\);\},350\)/);
  assert.match(source, /Math\.min\(30000,1000\*Math\.pow\(2,Math\.min\(realtimeRetryAttempt\+\+,5\)\)\)/);
  assert.match(source, /channel\.subscribe\(\(state,error\)=>/);
  assert.match(source, /state==='CHANNEL_ERROR'\|\|state==='TIMED_OUT'\|\|state==='CLOSED'/);
  assert.match(source, /await db\(\)\.removeChannel\(previous\)/);
});

test('Feed refreshes after network recovery, visibility return and BFCache restoration', () => {
  assert.match(source, /window\.addEventListener\('online',handleOnline\)/);
  assert.match(source, /realtimeChannel\.state==='closed'\|\|realtimeChannel\.state==='errored'/);
  assert.match(source, /document\.addEventListener\('visibilitychange',handleVisibility\)/);
  assert.match(source, /window\.addEventListener\('pageshow',handlePageShow\)/);
  assert.match(source, /if\(Date\.now\(\)-lastFeedSuccessAt>45000\)loadFeed\(true\)/);
  assert.match(source, /if\(event\.persisted\)return/);
  assert.match(source, /pageDisposed=true;window\.clearTimeout\(realtimeRetryTimer\)/);
});
