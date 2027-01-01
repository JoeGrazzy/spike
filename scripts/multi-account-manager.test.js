import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../js/spike-account-manager.js', import.meta.url), 'utf8');
function boot() {
  const store = new Map();
  const localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)) };
  const document = { readyState: 'complete', getElementById: () => null, addEventListener() {} };
  const window = {};
  const context = vm.createContext({ window, document, localStorage, location: { origin: 'https://spike.example' }, URL, URLSearchParams, console: { warn() {} }, String, JSON, Array, Object });
  vm.runInContext(source, context);
  return { manager: window.SPIKE_ACCOUNT_MANAGER, store };
}

test('saved account manager stores labels only and never persists auth tokens or passwords', () => {
  const { manager, store } = boot();
  manager.rememberSession({ access_token: 'access-secret', refresh_token: 'refresh-secret', user: {
    email: 'One@example.com', app_metadata: { provider: 'google' }, user_metadata: { full_name: 'One', avatar_url: 'https://cdn.example/avatar.png' }
  } });
  const raw = store.get('spike.saved-accounts.v1');
  assert.match(raw, /one@example.com/);
  assert.match(raw, /google/);
  assert.doesNotMatch(raw, /access-secret|refresh-secret|password|user_id|access_token|refresh_token/);
});

test('supports up to five distinct accounts including multiple accounts from one provider', () => {
  const { manager } = boot();
  for (let i = 1; i <= 7; i++) manager.rememberSession({ user: { email: `user${i}@example.com`, app_metadata: { provider: 'github' } } });
  assert.equal(manager.limit, 5);
  assert.equal(manager.list().length, 5);
  assert.equal(manager.list()[0].email, 'user7@example.com');
  assert.ok(manager.list().every((item) => item.provider === 'github'));
});

test('removing a saved account only removes its local label', () => {
  const { manager } = boot();
  manager.rememberSession({ user: { email: 'keep@example.com', app_metadata: { provider: 'email' } } });
  manager.rememberSession({ user: { email: 'remove@example.com', app_metadata: { provider: 'email' } } });
  manager.remove('remove@example.com');
  assert.deepEqual(manager.list().map((item) => item.email), ['keep@example.com']);
});

test('entry and logout flows expose account management without changing provider identity linking', () => {
  const entry = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const feed = fs.readFileSync(new URL('../feed.html', import.meta.url), 'utf8');
  const auth = fs.readFileSync(new URL('../js/spike-auth.js', import.meta.url), 'utf8');
  const guard = fs.readFileSync(new URL('../js/spike-supabase-guard.js', import.meta.url), 'utf8');
  assert.match(entry, /id="spikeAccountManager"/);
  assert.match(entry, /spike-account-manager\.js/);
  assert.match(feed, /id="logoutManageAccounts"/);
  assert.match(guard, /signOut\(\{ scope: 'local' \}\)[\s\S]*manage_accounts=1/);
  assert.match(auth, /prompt: 'select_account'/);
  assert.match(auth, /rememberSession\(data\?\.session\)/);
});
