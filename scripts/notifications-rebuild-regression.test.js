import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const html = read('notifications.html');
const js = read('js/spike-notifications.js');

test('Notifications exposes every supported category exactly once with accessible live status', () => {
  for (const category of ['all','unread','mentions','social','important']) {
    assert.equal((html.match(new RegExp(`data-filter="${category}"`, 'g')) || []).length, 1, `${category} filter exists once`);
  }
  assert.match(html, /id="statusSub" role="status" aria-live="polite"/);
  assert.match(html, /id="notificationList" aria-label="Your notifications"/);
});

test('Realtime notification changes reconcile inserts, updates and deletes without a full-page reload', () => {
  assert.match(js, /event:'\*',schema:'public',table:'notifications'/);
  assert.match(js, /eventType==='INSERT'/);
  assert.match(js, /eventType==='UPDATE'/);
  assert.match(js, /eventType==='DELETE'/);
  assert.match(js, /rows\[index\]=\{\.\.\.rows\[index\],\.\.\.incoming\}/);
  assert.match(js, /rows=next;render\(\)/);
});

test('Notification data access remains scoped to the authenticated user', () => {
  assert.match(js, /\.eq\('user_id',user\.id\)/);
  assert.match(js, /filter:`user_id=eq\.\$\{user\.id\}`/);
  assert.match(js, /client\.auth\.getUser\(\)/);
});


test('friend and follow requests route directly to the highlighted Requests tab without exposing raw IDs', () => {
  assert.match(js, /function requestDestination\(row\)/);
  assert.match(js, /new URLSearchParams\(\{tab:'requests'\}\)/);
  assert.match(js, /params\.set\('highlight',actorId\)/);
  assert.match(js, /location\.assign\(destination\)/);
  assert.doesNotMatch(js, /details\.push\(`Reference: \${row\.entity_id}`\)/);
});


test('Friends Requests deep links highlight and focus the matching incoming request', () => {
  const friends = read('js/spike-friends-controller.js');
  assert.match(friends, /state\.highlightUserId = String\(params\.get\('highlight'\)/);
  assert.match(friends, /mode === 'incoming'.*notification-request-highlight/);
  assert.match(friends, /node\.dataset\.personId === state\.highlightUserId/);
  assert.match(friends, /target\.scrollIntoView\(\{ block: 'center', behavior: 'smooth' \}\)/);
  assert.match(read('css/friends-page-polish.css'), /\.friend-card\.notification-request-highlight/);
});


test('DM notification destinations carry the conversation and exact message ID', () => {
  assert.match(js, /async function requestDestination\(row\)/);
  assert.match(js, /entityType==='message'/);
  assert.match(js, /params\.set\('message_id',messageId\)/);
  assert.match(js, /message\.html\?\$\{params\.toString\(\)\}/);
});

test('DM notification deep links render around the target without first jumping to latest', () => {
  const dm = read('js/spike-messages.js');
  assert.match(dm, /notificationTargetMessageId/);
  assert.match(dm, /eq\('id', notificationTargetMessageId\)\.eq\('conversation_id', conversationId\)/);
  assert.match(dm, /target\.scrollIntoView\(\{ behavior: 'auto', block: 'center' \}\)/);
  assert.match(dm, /if \(!notificationTargetMessageId\) scroll\.scrollTo/);
});

test('Push notification clicks navigate an existing SPIKE window to the supplied destination', () => {
  const sw = read('spike-push-sw.js');
  assert.match(sw, /sameOrigin\.navigate\(target\)/);
  assert.match(sw, /sameOrigin\.focus\(\)/);
});
