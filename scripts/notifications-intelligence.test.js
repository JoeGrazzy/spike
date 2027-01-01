import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => path.endsWith('.html') ? readSpikePage(path) : readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const html = read('notifications.html');
const js = read('js/spike-notifications.js');
const css = read('css/spike-notifications-mobile-refactor.css');

test('Notifications mobile layout removes redundant summary cards and puts live counts in filter chips', () => {
  assert.doesNotMatch(html, /id="notificationInsights"|YOUR ACTIVITY SNAPSHOT|class="status-strip"/);
  for (const category of ['all','unread','mentions','social','important']) {
    assert.equal((html.match(new RegExp(`data-filter="${category}"`, 'g')) || []).length, 1, `${category} filter exists once`);
    assert.equal((html.match(new RegExp(`data-filter-count="${category}"`, 'g')) || []).length, 1, `${category} count exists once`);
  }
  assert.equal((html.match(/id="markAll"/g) || []).length, 1);
  assert.equal((html.match(/id="notificationSearch"/g) || []).length, 1);
  assert.match(html, /id="clearNotificationSearch"/);
  assert.doesNotMatch(html, /CONNECT • SHARE • DISCOVER/);
});

test('Notification filter counts derive from loaded rows and empty-state reset controls work', () => {
  assert.match(js, /const counts=\{all:rows\.length,unread:unreadCount/);
  assert.match(js, /category\(row\)==='mentions'/);
  assert.match(js, /category\(row\)==='social'/);
  assert.match(js, /category\(row\)==='important'/);
  assert.match(js, /data-filter-count/);
  assert.match(js, /Clear search & filters/);
  assert.match(js, /clearNotificationSearch/);
  assert.match(js, /rows\.unshift\(incoming\)/, 'realtime inserts continue to refresh the rendered counts');
});

test('Notifications mobile layout keeps filters scrollable, search contained and dock clearance safe', () => {
  for (const selector of ['overflow-x:auto','white-space:nowrap','scrollbar-width:none','width:100%','box-sizing:border-box','env(safe-area-inset-bottom','empty-reset','search-clear']) assert.ok(css.includes(selector), `missing ${selector}`);
  assert.match(css, /overflow-x:hidden/);
  assert.match(css, /max-width:380px/);
});
