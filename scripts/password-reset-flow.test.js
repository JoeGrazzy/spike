import test from 'node:test';
import assert from 'node:assert/strict';

class Element {
  constructor(id) {
    this.id = id;
    this.value = '';
    this.type = id === 'password' || id === 'confirm' ? 'password' : 'button';
    this.disabled = false;
    this.hidden = false;
    this.textContent = '';
    this.className = '';
    this.dataset = {};
    this.listeners = new Map();
    this.attributes = new Map();
    const classes = new Set();
    this.classList = {
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
      contains: (name) => classes.has(name)
    };
  }
  addEventListener(name, callback) {
    const callbacks = this.listeners.get(name) || [];
    callbacks.push(callback);
    this.listeners.set(name, callbacks);
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  focus() { this.focused = true; }
  async dispatch(name, event = {}) {
    for (const callback of this.listeners.get(name) || []) await callback({ preventDefault() {}, ...event });
  }
}

const sharedClient = {};

async function loadReset({ href, session = null, updateError = null } = {}) {
  const nodes = new Map();
  for (const id of ['resetForm', 'saveBtn', 'password', 'confirm', 'status', 'confirmFeedback', 'r1', 'r2', 'r3', 'r4', 'r5', 'formView', 'verifyingView', 'invalidView', 'doneView', 'backBtn', 'continueBtn']) {
    nodes.set(id, new Element(id));
  }
  nodes.get('formView').hidden = true;
  nodes.get('invalidView').hidden = true;
  nodes.get('doneView').hidden = true;
  const toggles = ['password', 'confirm'].map((id) => {
    const button = new Element(`toggle-${id}`);
    button.dataset.target = id;
    return button;
  });
  const callbacks = [];
  const calls = { exchanged: [], updated: [], signedOut: 0 };
  const activeSession = session || { user: { id: 'user-1' } };
  let currentHref = href;
  const timers = [];
  const client = sharedClient;
  client.auth = {
      onAuthStateChange(callback) {
        callbacks.push(callback);
        return { data: { subscription: { unsubscribe() {} } } };
      },
      async exchangeCodeForSession(code, options) {
        calls.exchanged.push({ code, options });
        if (code !== 'valid-code') return { data: null, error: new Error('invalid code') };
        // Supabase PKCE exchange can return a valid session without redirectType.
        const data = { session: activeSession };
        callbacks[0]?.('PASSWORD_RECOVERY', activeSession);
        return { data, error: null };
      },
      async verifyOtp(params) {
        calls.verifiedOtp = params;
        if (params.token_hash !== 'valid-token-hash' || params.type !== 'recovery') return { data: null, error: new Error('expired token') };
        const data = { session: activeSession, user: activeSession.user };
        callbacks[0]?.('PASSWORD_RECOVERY', activeSession);
        return { data, error: null };
      },
      async getSession() { return { data: { session: activeSession }, error: null }; },
      async setSession(tokens) {
        calls.tokens = tokens;
        callbacks[0]?.('SIGNED_IN', activeSession);
        return { data: { session: activeSession }, error: null };
      },
      async getUser() { return { data: { user: activeSession?.user || null }, error: null }; },
      async updateUser(payload) {
        calls.updated.push(payload);
        return updateError
          ? { data: { user: null }, error: updateError }
          : { data: { user: activeSession.user }, error: null };
      },
      async signOut() { calls.signedOut += 1; callbacks[0]?.('SIGNED_OUT', null); return { error: null }; }
  };
  globalThis.window = {
    SPIKE_SUPABASE: client,
    addEventListener() {},
    setTimeout(callback) { timers.push(callback); return timers.length; }
  };
  globalThis.document = {
    getElementById(id) { return nodes.get(id) || null; },
    querySelectorAll(selector) { return selector === '[data-target]' ? toggles : []; }
  };
  globalThis.location = {
    get href() { return currentHref; },
    set href(value) { currentHref = value; },
    replace(value) { currentHref = value; }
  };
  globalThis.history = {
    state: null,
    replaceState(_state, _title, value) { currentHref = value; }
  };
  const storage = new Map();
  globalThis.sessionStorage = {
    getItem(key) { return storage.get(key) ?? null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); }
  };
  await import(`../js/spike-recovery-password.js?test=${Math.random()}`);
  await new Promise((resolve) => setImmediate(resolve));
  return { nodes, toggles, calls, timers, get href() { return currentHref; } };
}

test('password reset verifies recovery, validates input, updates Supabase once and returns to sign in', async () => {
  const app = await loadReset({ href: 'https://spike.test/recovery_password.html?code=valid-code' });
  const password = app.nodes.get('password');
  const confirm = app.nodes.get('confirm');
  const save = app.nodes.get('saveBtn');

  assert.equal(app.calls.exchanged.length, 1);
  assert.equal(app.calls.exchanged[0].code, 'valid-code');
  assert.match(app.nodes.get('status').textContent, /Recovery link verified/);
  assert.equal(app.nodes.get('formView').hidden, false);
  assert.equal(app.nodes.get('invalidView').hidden, true);
  assert.equal(save.disabled, true);

  const passwordToggle = app.toggles[0];
  await passwordToggle.dispatch('click');
  assert.equal(password.type, 'text');
  assert.equal(passwordToggle.textContent, 'Hide');
  await passwordToggle.dispatch('click');
  assert.equal(password.type, 'password');

  password.value = 'short';
  await password.dispatch('input');
  assert.equal(save.disabled, true);
  assert.equal(app.nodes.get('r1').classList.contains('ok'), false);

  password.value = 'GoodPass1!';
  await password.dispatch('input');
  assert.equal(app.nodes.get('r1').classList.contains('ok'), true);
  assert.equal(app.nodes.get('r2').classList.contains('ok'), true);
  assert.equal(app.nodes.get('r3').classList.contains('ok'), true);
  assert.equal(app.nodes.get('r4').classList.contains('ok'), true);
  assert.equal(app.nodes.get('r5').classList.contains('ok'), true);
  assert.equal(save.disabled, true, 'confirmation is required');
  confirm.value = 'GoodPass1?';
  await confirm.dispatch('input');
  assert.equal(save.disabled, true, 'mismatched confirmation must keep save disabled');
  assert.match(app.nodes.get('confirmFeedback').textContent, /do not match/);
  confirm.value = password.value;
  await confirm.dispatch('input');
  assert.equal(save.disabled, false);

  await Promise.all([
    app.nodes.get('resetForm').dispatch('submit'),
    app.nodes.get('resetForm').dispatch('submit')
  ]);
  assert.deepEqual(app.calls.updated, [{ password: 'GoodPass1!' }]);
  assert.equal(app.calls.signedOut, 1);
  await app.nodes.get('resetForm').dispatch('submit');
  assert.equal(app.calls.updated.length, 1, 'a completed recovery must never submit a second password update');
  assert.match(app.nodes.get('status').textContent, /updated/);
  assert.equal(app.nodes.get('doneView').hidden, false);
  assert.equal(app.timers.length, 1);
  app.timers[0]();
  assert.match(app.href, /password_reset=success/);
  assert.match(app.href, /signed_out=1/);
});

test('ordinary session and forged recovery marker cannot authorize a password reset', async () => {
  const app = await loadReset({ href: 'https://spike.test/recovery_password.html?password_recovery=1' });
  assert.equal(app.nodes.get('saveBtn').disabled, true);
  assert.equal(app.nodes.get('formView').hidden, true);
  assert.equal(app.nodes.get('invalidView').hidden, false);
  await app.nodes.get('resetForm').dispatch('submit');
  assert.equal(app.calls.updated.length, 0);
  assert.match(app.nodes.get('status').textContent, /normal signed-in session cannot reset/i);
});

test('Supabase recovery token_hash callback is verified as recovery before showing the form', async () => {
  const app = await loadReset({ href: 'https://spike.test/recovery_password.html?type=recovery&token_hash=valid-token-hash' });
  assert.deepEqual(app.calls.verifiedOtp, { token_hash: 'valid-token-hash', type: 'recovery' });
  assert.equal(app.nodes.get('formView').hidden, false);
  assert.equal(app.nodes.get('invalidView').hidden, true);
});

test('expired links and Supabase update errors never show success', async () => {
  const expired = await loadReset({ href: 'https://spike.test/recovery_password.html?error=access_denied&error_description=expired' });
  assert.match(expired.nodes.get('status').textContent, /invalid or expired/i);
  assert.equal(expired.nodes.get('formView').hidden, true);
  assert.equal(expired.nodes.get('invalidView').hidden, false);
  assert.equal(expired.calls.updated.length, 0);

  const failed = await loadReset({ href: 'https://spike.test/recovery_password.html?code=valid-code', updateError: new Error('server rejected update') });
  failed.nodes.get('password').value = 'GoodPass1!';
  failed.nodes.get('confirm').value = 'GoodPass1!';
  await failed.nodes.get('password').dispatch('input');
  await failed.nodes.get('confirm').dispatch('input');
  await failed.nodes.get('resetForm').dispatch('submit');
  assert.equal(failed.calls.updated.length, 1);
  assert.match(failed.nodes.get('status').textContent, /could not update/i);
  assert.equal(failed.nodes.get('doneView').hidden, true);
});
