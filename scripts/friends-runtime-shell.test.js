import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'friends.html'), 'utf8');
const controller = fs.readFileSync(path.join(root, 'js/spike-friends-controller.js'), 'utf8');
const guard = fs.readFileSync(path.join(root, 'js/spike-supabase-guard.js'), 'utf8');

test('Friends shell is present synchronously with stats and all five tabs', () => {
  for (const id of ['content', 'friendsHeroTitle', 'friendsCount', 'requestsCount', 'onlineCount', 'tabs', 'friendsSection', 'friendsContainer']) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `missing ${id}`);
  }
  for (const tab of ['all', 'requests', 'online', 'suggestions', 'blocked']) {
    assert.match(html, new RegExp(`data-tab=["']${tab}["']`), `missing tab ${tab}`);
  }
});

test('Friends shell has explicit stacking and visibility protection', () => {
  assert.match(html, /friends-header\{display:flex!important;visibility:visible!important;opacity:1!important/);
  assert.match(html, /main\.friends-content\{display:block!important;visibility:visible!important;opacity:1!important/);
  assert.match(html, /friends-tabs\{display:grid!important\}/);
});

test('signed-out state does not redirect away from Friends', () => {
  assert.match(controller, /if \(!data\?\.user\)\s*\{/);
  assert.match(controller, /showAuthState\('Your Friends page is ready/);
  assert.doesNotMatch(controller, /if \(!data\?\.user\)\s*\{\s*location\.replace/);
});

test('session lookup is bounded and startup failures have visible retry UI', () => {
  assert.match(controller, /withTimeout\(state\.db\.auth\.getUser\(\),\s*10000/);
  assert.match(controller, /Friends is having trouble connecting/);
  assert.match(controller, /Try again/);
  assert.match(controller, /unhandledrejection/);
});

test('Supabase guard retains account/MFA checks but uses inline Friends recovery', () => {
  assert.match(html, /js\/spike-supabase-guard\.js/);
  assert.match(guard, /path === 'friends\.html'/);
  assert.match(guard, /friendsGuardRetry/);
  assert.match(guard, /Sign in to see your friends/);
  assert.match(guard, /getAuthenticatorAssuranceLevel/);
  assert.match(guard, /account_status !== 'active'/);
});

test('all local script and stylesheet references resolve with exact casing', () => {
  const refs = [];
  for (const match of html.matchAll(/<(script|link)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase();
    const attrs = Object.fromEntries([...match[2].matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(x => [x[1].toLowerCase(), x[2]]));
    if (tag === 'script' && attrs.src) refs.push(attrs.src);
    if (tag === 'link' && attrs.href && (attrs.rel || '').split(/\s+/).includes('stylesheet')) refs.push(attrs.href);
  }
  for (const ref of refs) {
    if (/^(https?:)?\/\//i.test(ref)) continue;
    const pathname = ref.split(/[?#]/, 1)[0].replace(/^\//, '');
    assert.ok(fs.existsSync(path.join(root, pathname)), `missing local asset: ${ref}`);
  }
});
