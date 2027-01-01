import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

const assetEnv = (status = 200) => ({
  ASSETS: { async fetch() { return new Response('asset', { status, headers: { 'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=60' } }); } }
});

test('Worker applies baseline security headers to ordinary static assets', async () => {
  const response = await worker.fetch(new Request('https://spike.test/profile.html'), assetEnv());
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000');
  assert.equal(response.headers.get('cache-control'), 'public, max-age=60');
  assert.equal(await response.text(), 'asset');
});

test('Worker does not emit HSTS on plain HTTP requests', async () => {
  const response = await worker.fetch(new Request('http://spike.test/profile.html'), assetEnv());
  assert.equal(response.headers.get('strict-transport-security'), null);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
});

test('Worker preserves the service-worker scope and no-cache directives', async () => {
  const response = await worker.fetch(new Request('https://spike.test/spike-push-sw.js'), assetEnv());
  assert.equal(response.headers.get('service-worker-allowed'), '/');
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
});

test('Worker applies security headers to password-recovery routing too', async () => {
  const response = await worker.fetch(new Request('https://spike.test/?type=recovery'), assetEnv());
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
});

test('Worker preserves upstream error status while adding security headers', async () => {
  const response = await worker.fetch(new Request('https://spike.test/missing.html'), assetEnv(404));
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
});

test('Worker never serves a cached legacy Admin HTML document', async () => {
  const response = await worker.fetch(new Request('https://spike.test/admin.html'), assetEnv());
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.match(response.headers.get('cache-control'), /no-cache/);
  assert.equal(response.headers.get('pragma'), 'no-cache');
  assert.equal(response.headers.get('expires'), '0');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(await response.text(), 'asset');
});
