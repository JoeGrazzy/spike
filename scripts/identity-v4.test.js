import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => name.endsWith('.html') ? readSpikePage(name) : readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');

test('Profile Identity v4 loads after the existing profile runtime skin and preserves core interaction hooks', () => {
  const html = read('profile.html');
  const css = read('css/spike-profile-identity-v4.css');
  assert.equal((html.match(/spike-profile-identity-v4\.css/g) || []).length, 1);
  assert.ok(html.indexOf('spike-profile-upgrade.css') < html.indexOf('spike-profile-identity-v4.css'));
  for (const id of ['coverArea','coverImg','coverFile','coverAdjust','avatar','displayName','profileStats','profilePresenceText','profilePrivacyText','profilePostsList','mediaPanel','aboutPanel']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /:focus-visible/);
});

test('Messages Identity v4 loads once on inbox and thread without replacing existing search, filters or thread controls', () => {
  for (const file of ['messages.html','message.html']) {
    const html = read(file);
    assert.equal((html.match(/spike-messages-identity-v4\.css/g) || []).length, 1);
    assert.match(html, /data-spike-page="(?:messages|message)"/);
  }
  const inbox = read('messages.html');
  const thread = read('message.html');
  for (const id of ['search','list','unreadTotalBadge','openContactPicker','contactPicker']) assert.match(inbox, new RegExp(`id="${id}"`));
  for (const id of ['scroll','loadOlder','conversationSearchInput','messageMenuShade']) assert.match(thread, new RegExp(`id="${id}"`));
  const css = read('css/spike-messages-identity-v4.css');
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /:focus-visible/);
});
