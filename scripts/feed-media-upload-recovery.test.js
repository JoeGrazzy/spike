import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const publisher = await readFile(new URL('../js/spike-post-publisher.js', import.meta.url), 'utf8');
const composer = await readFile(new URL('../js/spike-feed-composer.js', import.meta.url), 'utf8');

test('Feed media uploads retry transient failures at the same unique object path', () => {
  assert.match(publisher, /async function uploadMediaObject\(storage, path, file\)/);
  assert.match(publisher, /for \(let attempt = 0; attempt < 3; attempt \+= 1\)/);
  assert.match(publisher, /upsert: attempt > 0/);
  assert.match(publisher, /if \(attempt === 2 \|\| !retryableUploadError\(error\)\) throw error/);
  assert.match(publisher, /await wait\(500 \* \(attempt \+ 1\)\)/);
  assert.match(publisher, /uploadMediaObject\(db\.storage\.from\(BUCKET\), path, file\)/);
});

test('Feed media upload retries are limited to transient/network failures', () => {
  assert.match(publisher, /status === 408 \|\| status === 425 \|\| status === 429 \|\| status >= 500/);
  assert.match(publisher, /network\|fetch\|timeout\|temporarily unavailable\|connection reset\|offline/i);
  assert.match(publisher, /if \(attempt === 2 \|\| !retryableUploadError\(error\)\) throw error/);
});

test('Failed publishing retains the composer draft and selected attachments for an explicit retry', () => {
  assert.match(composer, /catch \(error\) \{\s*announce\(view, error\?\.message/);
  assert.match(composer, /media\.getFiles\(\)/);
  const submitFlow = composer.slice(composer.indexOf("form.addEventListener('submit'"));
  assert.doesNotMatch(submitFlow, /catch \(error\) \{[\s\S]{0,300}media\.clear\(\)/);
});
