import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const messagesHtml = readFileSync(new URL('../messages.html', import.meta.url), 'utf8');
const friendsHtml = readFileSync(new URL('../friends.html', import.meta.url), 'utf8');
const messages = readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');
const friends = readFileSync(new URL('../js/spike-friends-controller.js', import.meta.url), 'utf8');
const bootstrap = readFileSync(new URL('../js/spike-platform-bootstrap.js', import.meta.url), 'utf8');

function scriptPosition(html, path) {
  const index = html.indexOf(path);
  assert.notEqual(index, -1, `${path} must be present`);
  return index;
}

test('Messages keeps SDK, shared bootstrap and dialog before its single controller', () => {
  assert.ok(scriptPosition(messagesHtml, 'js/supabase.min.js') < scriptPosition(messagesHtml, 'js/spike-platform-bootstrap.js'));
  assert.ok(scriptPosition(messagesHtml, 'js/spike-platform-bootstrap.js') < scriptPosition(messagesHtml, 'js/spike-dialog.js'));
  assert.ok(scriptPosition(messagesHtml, 'js/spike-dialog.js') < scriptPosition(messagesHtml, 'js/spike-messages.js'));
  assert.equal((messagesHtml.match(/js\/spike-messages\.js/g) || []).length, 1);
});

test('Messages installs the matching authenticated session before private Realtime subscriptions', () => {
  const userCheck = messages.indexOf("db().auth.getUser()");
  const sessionCheck = messages.indexOf("db().auth.getSession()", userCheck);
  const setAuth = messages.indexOf('db().realtime.setAuth(session.access_token)', sessionCheck);
  const setupThread = messages.indexOf('await setupThread()', setAuth);
  assert.ok(userCheck >= 0 && sessionCheck > userCheck && setAuth > sessionCheck && setupThread > setAuth);
  assert.match(messages, /session\.user\?\.id !== data\.user\.id/);
});

test('Messages resume reconciliation is deduplicated and BFCache-safe', () => {
  assert.match(messages, /lifecycleRefreshPromise/);
  assert.match(messages, /window\.addEventListener\('pageshow'/);
  assert.match(messages, /if \(event\.persisted\) return/);
  assert.match(messages, /window\.addEventListener\('online', refreshAfterResume\)/);
});

test('Friends keeps SDK and platform bootstrap before its single page controller', () => {
  assert.ok(scriptPosition(friendsHtml, 'js/supabase.min.js') < scriptPosition(friendsHtml, 'js/spike-platform-bootstrap.js'));
  assert.ok(scriptPosition(friendsHtml, 'js/spike-platform-bootstrap.js') < scriptPosition(friendsHtml, 'js/spike-friends-controller.js'));
  assert.equal((friendsHtml.match(/js\/spike-friends-controller\.js/g) || []).length, 1);
  assert.match(friends, /if \(window\.__SPIKE_FRIENDS_CONTROLLER__\) return/);
});

test('Friends waits for shared readiness and uses the guarded social API', () => {
  assert.match(friends, /while \(!window\.SPIKE_SUPABASE_READY && Date\.now\(\) < deadline\)/);
  assert.match(friends, /!window\.SPIKE\?\.social/);
  assert.match(bootstrap, /SPIKE_SUPABASE_READY/);
});

test('Friends presence fallback remains conditional and lifecycle refresh is retained', () => {
  assert.match(friends, /if\(window\.SPIKE_PRESENCE\)/);
  assert.match(friends, /else \{\s*state\.poll=setInterval/);
  assert.match(friends, /window\.addEventListener\('online',\s*refreshOnReconnect\)/);
  assert.match(friends, /window\.addEventListener\('pageshow',\s*refreshAfterRestore\)/);
  assert.match(friends, /if\(event\.persisted\)return;state\.disposed=true/);
});
