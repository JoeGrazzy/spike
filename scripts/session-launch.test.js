import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import worker from '../worker.js';

const launchSource = fs.readFileSync(new URL('../js/spike-session-launch.js', import.meta.url), 'utf8');

async function runLaunch(href, sessionResult, mfaResult = null, timerApi = { setTimeout, clearTimeout }) {
  const url = new URL(href);
  const replaced = [];
  const elements = new Map([
    ['launchMessage', { textContent: '' }],
    ['launchError', { hidden: true, textContent: '' }],
    ['launchContinue', { hidden: true, href: '/index.html?show_login=1', textContent: 'Continue to sign in' }]
  ]);
  let createdClientConfig;
  const auth = {
    async getSession() { return sessionResult; },
    ...(mfaResult ? { mfa: { async getAuthenticatorAssuranceLevel() { return mfaResult; } } } : {})
  };
  const window = { SPIKE_CONFIG: { supabaseUrl: 'https://new-project.supabase.co', supabasePublishableKey: 'sb_publishable_test_only' }, supabase: { createClient(_url, _key, config) { createdClientConfig = config; return { auth }; } } };
  const document = {
    readyState: 'complete',
    getElementById(id) { return elements.get(id); },
    querySelector() { return { setAttribute() {} }; }
  };
  const location = { href: url.href, origin: url.origin, replace(value) { replaced.push(value); } };
  const context = vm.createContext({ window, document, location, URL, URLSearchParams, console: { warn() {} }, setTimeout: timerApi.setTimeout, clearTimeout: timerApi.clearTimeout });
  vm.runInContext(launchSource, context);
  await new Promise(resolve => setImmediate(() => setImmediate(resolve)));
  return { replaced, elements, createdClientConfig };
}

test('Worker sends the site root to the launcher before index.html', async () => {
  const requested = [];
  const env = { ASSETS: { async fetch(request) { requested.push(new URL(request.url)); return new Response('asset'); } } };
  const response = await worker.fetch(new Request('https://spike.test/'), env);
  assert.equal(requested[0].pathname, '/launch.html');
  assert.match(response.headers.get('cache-control'), /no-store/);
});

test('Worker preserves OAuth, explicit sign-out, recovery and deliberate login routes', async () => {
  const requested = [];
  const env = { ASSETS: { async fetch(request) { requested.push(new URL(request.url)); return new Response('asset'); } } };
  for (const path of [
    '/?code=oauth-code&auth_callback=1',
    '/?signed_out=1',
    '/?show_login=1',
    '/?manage_accounts=1',
    '/?type=recovery&code=reset-code'
  ]) await worker.fetch(new Request(`https://spike.test${path}`), env);
  assert.deepEqual(requested.map(url => url.pathname), ['/index.html', '/index.html', '/index.html', '/index.html', '/recovery_password.html']);
  assert.equal(requested[0].searchParams.get('code'), 'oauth-code');
  assert.equal(requested[4].searchParams.get('code'), 'reset-code');
});

test('No saved session routes to the login page only after the independent launcher check', async () => {
  const result = await runLaunch('https://spike.test/launch.html?next=feed.html', { data: { session: null }, error: null });
  const target = new URL(result.replaced[0]);
  assert.equal(target.pathname, '/index.html');
  assert.equal(target.searchParams.get('next'), 'feed.html');
  assert.equal(target.searchParams.get('show_login'), '1');
  assert.equal(result.createdClientConfig.auth.detectSessionInUrl, false);
});

test('A valid session bypasses index and opens Feed', async () => {
  const result = await runLaunch('https://spike.test/launch.html', { data: { session: { user: { id: 'u1' } } }, error: null });
  assert.equal(new URL(result.replaced[0]).pathname, '/feed.html');
});

test('A valid session requiring MFA goes to the MFA challenge, not Feed', async () => {
  const result = await runLaunch('https://spike.test/launch.html', { data: { session: { user: { id: 'u1' } } }, error: null }, { data: { currentLevel: 'aal1', nextLevel: 'aal2' }, error: null });
  const target = new URL(result.replaced[0]);
  assert.equal(target.pathname, '/mfa.html');
  assert.equal(target.searchParams.get('next'), 'feed.html');
});

test('MFA assurance errors fail closed and offer a retry instead of sending the user to Feed or login', async () => {
  const result = await runLaunch(
    'https://spike.test/launch.html',
    { data: { session: { user: { id: 'u1' } } }, error: null },
    { data: null, error: new Error('MFA assurance unavailable') }
  );
  assert.equal(result.replaced.length, 0);
  assert.equal(result.elements.get('launchContinue').href, '/launch.html');
  assert.equal(result.elements.get('launchContinue').textContent, 'Retry security check');
  assert.equal(result.elements.get('launchContinue').hidden, false);
  assert.match(result.elements.get('launchError').textContent, /will not skip/i);
});

test('A stalled MFA assurance request times out safely and never routes around verification', async () => {
  const timerApi = {
    setTimeout(callback, delay) {
      const handle = { cancelled: false };
      if (delay === 12000) setImmediate(() => { if (!handle.cancelled) callback(); });
      return handle;
    },
    clearTimeout(handle) { if (handle) handle.cancelled = true; }
  };
  const result = await runLaunch(
    'https://spike.test/launch.html',
    { data: { session: { user: { id: 'u1' } } }, error: null },
    new Promise(() => {}),
    timerApi
  );
  assert.equal(result.replaced.length, 0);
  assert.equal(result.elements.get('launchContinue').href, '/launch.html');
  assert.equal(result.elements.get('launchContinue').hidden, false);
});

test('A recovery fragment bypasses session lookup and opens the dedicated recovery page', async () => {
  const result = await runLaunch('https://spike.test/launch.html#access_token=x&type=recovery', { data: { session: null }, error: null });
  const target = new URL(result.replaced[0]);
  assert.equal(target.pathname, '/recovery_password.html');
  assert.match(target.hash, /type=recovery/);
  assert.equal(result.createdClientConfig, undefined);
});

test('Root launch page is separate from the sign-in document', () => {
  const launchHtml = fs.readFileSync(new URL('../launch.html', import.meta.url), 'utf8');
  const workerSource = fs.readFileSync(new URL('../worker.js', import.meta.url), 'utf8');
  assert.match(launchHtml, /spike-session-launch\.js/);
  assert.match(workerSource, /url\.pathname = '\/launch\.html'/);
  assert.doesNotMatch(launchHtml, /id="loginForm"|id="registerForm"/);
});


test('Session lookup failures show a working sign-in fallback instead of trapping the visitor', async () => {
  const url = new URL('https://spike.test/launch.html');
  const elements = new Map([
    ['launchMessage', { textContent: '' }],
    ['launchError', { hidden: true, textContent: '' }],
    ['launchContinue', { hidden: true, href: '/index.html?show_login=1', textContent: 'Continue to sign in' }]
  ]);
  const window = { SPIKE_CONFIG: { supabaseUrl: 'https://new-project.supabase.co', supabasePublishableKey: 'sb_publishable_test_only' }, supabase: { createClient() { return { auth: { async getSession() { throw new Error('offline'); } } }; } } };
  const document = { readyState: 'complete', getElementById(id) { return elements.get(id); }, querySelector() { return { setAttribute() {} }; } };
  const location = { href: url.href, origin: url.origin, replace() { assert.fail('failed lookup must not auto-route'); } };
  const context = vm.createContext({ window, document, location, URL, URLSearchParams, console: { warn() {} }, setTimeout, clearTimeout });
  vm.runInContext(launchSource, context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(elements.get('launchError').hidden, false);
  assert.equal(elements.get('launchContinue').hidden, false);
  const launchHtml = fs.readFileSync(new URL('../launch.html', import.meta.url), 'utf8');
  assert.match(launchHtml, /index\.html\?show_login=1/);
});

test('Root launcher has inline first-paint styling if its external stylesheet fails', () => {
  const launchHtml = fs.readFileSync(new URL('../launch.html', import.meta.url), 'utf8');
  assert.match(launchHtml, /Critical first-paint fallback/);
  assert.match(launchHtml, /min-height:100vh/);
  assert.match(launchHtml, /launchContinue/);
});

test('Root launcher exposes a sign-in fallback if its startup script fails to execute', () => {
  const launchHtml = fs.readFileSync(new URL('../launch.html', import.meta.url), 'utf8');
  const launchSource = fs.readFileSync(new URL('../js/spike-session-launch.js', import.meta.url), 'utf8');
  assert.match(launchHtml, /__SPIKE_LAUNCH_STARTED__/);
  assert.match(launchHtml, /did not execute/);
  assert.match(launchHtml, /unhandledrejection/);
  assert.match(launchSource, /window\.__SPIKE_LAUNCH_STARTED__ = true/);
});

test('Launcher CSS has legacy viewport-height fallback and permits short-screen scrolling', () => {
  const css = fs.readFileSync(new URL('../css/spike-session-launch.css', import.meta.url), 'utf8');
  assert.match(css, /min-height:100vh/);
  assert.match(css, /overflow-y:auto/);
  assert.match(css, /@media\(max-height:560px\)/);
});
