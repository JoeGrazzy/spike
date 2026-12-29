import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor(id) {
    this.id = id;
    this.value = id === 'loginEmail' ? 'user@example.com' : id === 'loginPassword' ? 'GoodPass1!' : '';
    this.disabled = false;
    this.dataset = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.classList = { toggle() {} };
    this.innerHTML = id === 'loginBtn' ? 'Sign in' : '';
  }
  addEventListener(name, callback) {
    const list = this.listeners.get(name) || [];
    list.push(callback);
    this.listeners.set(name, list);
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  replaceChildren(child) { this.innerHTML = child?.textContent || ''; }
  async dispatch(name, event = {}) {
    for (const callback of this.listeners.get(name) || []) await callback({ preventDefault() {}, ...event });
  }
}

async function bootEntry(href, { existingSession = null } = {}) {
  const url = new URL(href);
  const nodes = new Map(['status', 'loginForm', 'loginEmail', 'loginPassword', 'loginBtn'].map(id => [id, new Element(id)]));
  let session = existingSession;
  const calls = { getSession: 0, signIn: 0 };
  const supabase = {
    auth: {
      async getSession() { calls.getSession += 1; return { data: { session }, error: null }; },
      async signInWithPassword() { calls.signIn += 1; session = { user: { id: 'user-1' } }; return { error: null }; }
    }
  };
  const replaced = [];
  const location = {
    href: url.href,
    origin: url.origin,
    search: url.search,
    hash: url.hash,
    replace(value) { replaced.push(value); }
  };
  const window = {
    SPIKE_SUPABASE: supabase,
    setTimeout() { return 1; },
    clearTimeout() {},
    matchMedia() { return { matches: true }; }
  };
  const bodyClasses = new Set(['spike-session-checking']);
  const body = { classList: { add(name) { bodyClasses.add(name); }, remove(name) { bodyClasses.delete(name); }, contains(name) { return bodyClasses.has(name); } }, removeAttribute() {} };
  const document = {
    body,
    readyState: 'complete',
    getElementById(id) { return nodes.get(id) || null; },
    createElement() { return new Element('generated'); },
    querySelectorAll() { return []; }
  };
  const context = vm.createContext({ window, document, location, URL, URLSearchParams, console: { warn() {}, error() {} }, Object, String, Boolean, Promise, Math, Date });
  vm.runInContext(fs.readFileSync(new URL('../js/spike-auth.js', import.meta.url), 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  return { nodes, calls, replaced, bodyClasses };
}

test('normal login and existing sessions go to Feed, recovery flags do not hijack entry, logout stays signed out', async () => {
  const login = await bootEntry('https://spike.test/?next=password_reset.html');
  await login.nodes.get('loginForm').dispatch('submit');
  assert.equal(login.calls.signIn, 1);
  assert.equal(login.replaced.at(-1), 'https://spike.test/feed.html');

  const existing = await bootEntry('https://spike.test/?password_recovery=1', { existingSession: { user: { id: 'user-1' } } });
  assert.equal(existing.replaced.at(-1), 'https://spike.test/feed.html');
  assert.equal(existing.bodyClasses.has('spike-session-checking'), true, 'authenticated users stay on the branded startup screen until navigation');
  assert.equal(login.bodyClasses.has('spike-session-checking'), false, 'signed-out visitors see the login page only after the session check');

  const genericCode = await bootEntry('https://spike.test/?code=not-a-recovery-callback');
  assert.equal(genericCode.replaced.length, 0, 'an arbitrary auth code must not route entry to password recovery');

  const loggedOut = await bootEntry('https://spike.test/?signed_out=1', { existingSession: { user: { id: 'user-1' } } });
  assert.equal(loggedOut.calls.getSession, 0);
  assert.equal(loggedOut.replaced.length, 0);
});


test('entry callback routing sends only explicitly typed recovery callbacks to the dedicated password recovery page', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/)?.[1];
  assert.ok(script, 'entry callback router exists');
  const route = (href) => {
    const url = new URL(href);
    const replaced = [];
    const context = vm.createContext({
      URL,
      location: { href: url.href, origin: url.origin, search: url.search, hash: url.hash,
        replace(value) { replaced.push(value); } }
    });
    vm.runInContext(script, context);
    return replaced[0] || null;
  };

  assert.equal(route('https://spike.test/?code=oauth-pkce-code&auth_callback=1&next=feed.html'), null,
    'Google/GitHub OAuth PKCE callback must stay on the sign-in entry route');
  assert.equal(route('https://spike.test/?code=generic-pkce-code'), null,
    'a generic PKCE code must never be mistaken for password recovery');
  assert.match(route('https://spike.test/?type=recovery&code=recovery-code'), /recovery_password\.html/,
    'explicit recovery query callback must open the new-password page');
  assert.match(route('https://spike.test/#access_token=a&refresh_token=b&type=recovery'), /recovery_password\.html/,
    'explicit recovery hash callback must open the new-password page');
});


test('session check runs on a separate launch document before the sign-in document is requested', () => {
  const launch = fs.readFileSync(new URL('../launch.html', import.meta.url), 'utf8');
  const launchJs = fs.readFileSync(new URL('../js/spike-session-launch.js', import.meta.url), 'utf8');
  const worker = fs.readFileSync(new URL('../worker.js', import.meta.url), 'utf8');
  const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(launch, /spike-session-launch\.js/);
  assert.match(launch, /launch-symbol/);
  assert.doesNotMatch(launch, /id="loginForm"|id="registerForm"/);
  assert.match(worker, /url\.pathname = '\/launch\.html'/);
  assert.match(launchJs, /client\.auth\.getSession\(\)/);
  assert.match(launchJs, /new URL\('\/feed\.html'/);
  assert.match(launchJs, /show_login/);
  assert.match(index, /id="loginForm"/);
});
