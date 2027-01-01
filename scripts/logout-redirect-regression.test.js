import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../worker.js';

const source = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');

test('intentional logout root URL is served by the sign-in document, not the session launcher', async () => {
  let requestedPath = '';
  const response = await worker.fetch(new Request('https://spike.test/?signed_out=1'), {
    ASSETS: { async fetch(request) { requestedPath = new URL(request.url).pathname; return new Response('ok'); } }
  });
  assert.equal(response.status, 200);
  assert.equal(requestedPath, '/index.html');
  assert.match(response.headers.get('cache-control'), /no-store/);
});

test('account-management root route opens the sign-in page directly and is not sent to the session launcher', async () => {
  let requestedPath = '';
  const response = await worker.fetch(new Request('https://spike.test/?manage_accounts=1'), {
    ASSETS: { async fetch(request) { requestedPath = new URL(request.url).pathname; return new Response('ok'); } }
  });
  assert.equal(response.status, 200);
  assert.equal(requestedPath, '/index.html');
  assert.match(response.headers.get('cache-control'), /no-store/);
});

test('ordinary root visits still pass through the secure session launcher', async () => {
  let requestedPath = '';
  const response = await worker.fetch(new Request('https://spike.test/'), {
    ASSETS: { async fetch(request) { requestedPath = new URL(request.url).pathname; return new Response('ok'); } }
  });
  assert.equal(response.status, 200);
  assert.equal(requestedPath, '/launch.html');
});

test('protected pages redirect immediately when the auth client reports SIGNED_OUT', () => {
  const guard = source('../js/spike-supabase-guard.js');
  assert.match(guard, /supabase\.auth\.onAuthStateChange\(\(event\)\s*=>\s*\{/);
  assert.match(guard, /event === 'SIGNED_OUT'[\s\S]*?location\.replace\('\/\?signed_out=1'\)/);
});

test('Feed checks for a persisted session before getUser and routes missing sessions to sign-in', () => {
  const feed = source('../js/spike-feed-supabase.js');
  assert.ok(feed.indexOf("db().auth.getSession()") < feed.indexOf("db().auth.getUser()"));
  assert.match(feed, /if\(!sessionResult\.data\?\.session\?\.user\)\{location\.replace\('\/\?signed_out=1'\);return;\}/);
  assert.match(feed, /AuthSessionMissingError[\s\S]*?location\.replace\('\/\?signed_out=1'\)/);
});
