import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class FakeElement {
  constructor(id) {
    this.id = id;
    this.value = '';
    this.disabled = false;
    this.dataset = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.classList = { toggle() {}, add() {}, remove() {} };
    this.innerHTML = id === 'googleLoginBtn' ? 'Google' : id === 'githubLoginBtn' ? 'GitHub' : '';
    this.textContent = '';
  }
  addEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    list.push(fn);
    this.listeners.set(type, list);
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  replaceChildren(child) { this.innerHTML = child?.textContent || ''; }
  focus() {}
  async dispatch(type, event = {}) {
    for (const fn of this.listeners.get(type) || []) await fn({ preventDefault() {}, ...event });
  }
}

async function boot(provider) {
  const ids = [
    'status', 'loginForm', 'loginEmail', 'loginPassword', 'loginBtn', 'registerForm',
    'registerBtn', 'loginTab', 'registerTab', 'googleLoginBtn', 'githubLoginBtn',
    'goCreate', 'goLogin', 'regName', 'regEmail', 'regPassword', 'regConfirm', 'terms'
  ];
  const nodes = new Map(ids.map(id => [id, new FakeElement(id)]));
  const panels = ['loginPanel', 'registerPanel'].map(id => {
    const node = new FakeElement(id);
    node.classList = { toggle() {} };
    return node;
  });
  const oauthCalls = [];
  const supabase = {
    auth: {
      async getSession() { return { data: { session: null }, error: null }; },
      async signInWithOAuth(args) { oauthCalls.push(args); return { data: {}, error: null }; }
    }
  };
  const url = new URL('https://spike.mediachat.workers.dev/?next=feed.html');
  const location = { href: url.href, origin: url.origin, search: url.search, hash: '', replace() {} };
  const window = {
    SPIKE_SUPABASE: supabase,
    setTimeout() { return 1; },
    clearTimeout() {},
    matchMedia() { return { matches: true }; }
  };
  const document = {
    readyState: 'complete',
    getElementById(id) { return nodes.get(id) || null; },
    createElement() { return new FakeElement('generated'); },
    querySelectorAll(selector) {
      if (selector === '.panel') return panels;
      return [];
    }
  };
  const context = vm.createContext({ window, document, location, URL, URLSearchParams, console: { warn() {}, error() {} }, Object, String, Boolean, Promise, Math, Date });
  vm.runInContext(fs.readFileSync(new URL('../js/spike-auth.js', import.meta.url), 'utf8'), context);
  await nodes.get(provider === 'google' ? 'googleLoginBtn' : 'githubLoginBtn').dispatch('click');
  await new Promise(resolve => setImmediate(resolve));
  return { oauthCalls, nodes };
}

test('Google OAuth button starts Supabase OAuth and returns through the safe SPIKE callback', async () => {
  const { oauthCalls } = await boot('google');
  assert.equal(oauthCalls.length, 1);
  assert.equal(oauthCalls[0].provider, 'google');
  const callback = new URL(oauthCalls[0].options.redirectTo);
  assert.equal(callback.origin, 'https://spike.mediachat.workers.dev');
  assert.equal(callback.searchParams.get('auth_callback'), '1');
  assert.equal(callback.searchParams.get('next'), 'feed.html');
});

test('GitHub OAuth button starts Supabase OAuth and returns through the safe SPIKE callback', async () => {
  const { oauthCalls } = await boot('github');
  assert.equal(oauthCalls.length, 1);
  assert.equal(oauthCalls[0].provider, 'github');
  const callback = new URL(oauthCalls[0].options.redirectTo);
  assert.equal(callback.searchParams.get('auth_callback'), '1');
  assert.equal(callback.searchParams.get('next'), 'feed.html');
});

test('Google and GitHub controls are shared outside both account panels', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const loginPanel = html.indexOf('id="loginPanel"');
  const registerPanel = html.indexOf('id="registerPanel"');
  const shared = html.indexOf('class="shared-provider-access"');
  const google = html.indexOf('id="googleLoginBtn"');
  const github = html.indexOf('id="githubLoginBtn"');
  assert.ok(shared > registerPanel && google > shared && github > google);
  assert.ok(shared > loginPanel);
  assert.match(html, /Your account will be created securely with your chosen provider/);
});
