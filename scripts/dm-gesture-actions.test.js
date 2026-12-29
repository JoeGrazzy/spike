import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const js = fs.readFileSync('js/spike-messages.js', 'utf8');
const css = fs.readFileSync('css/spike-dm-message-polish.css', 'utf8');
const html = fs.readFileSync('message.html', 'utf8');

test('DM message bubbles no longer render a permanent three-dot action button', () => {
  assert.doesNotMatch(js, /className\s*=\s*['"]msg-bubble-action['"]/);
  assert.match(js, /longPressDelay\s*=\s*480/);
  assert.match(js, /openMessageMenu\(row\)/);
});

test('long-press and desktop context menu open the existing message action sheet', () => {
  assert.match(js, /pointerdown/);
  assert.match(js, /setTimeout\(\(\) => \{[\s\S]*?openMessageMenu\(row\)/);
  assert.match(js, /addEventListener\('contextmenu'/);
  assert.match(html, /data-msg-action="reply"/);
  assert.match(html, /data-msg-action="copy"/);
  assert.match(html, /data-msg-action="like"/);
  assert.match(html, /data-msg-action="report"/);
});

test('swipe right replies to the selected message and swipe left uses permission-checked soft delete', () => {
  assert.match(js, /gestureThreshold\s*=\s*72/);
  assert.match(js, /if \(dx > 0\)\s*\{\s*setReply\(row\)/);
  assert.match(js, /else if \(row\.sender_id === user\.id\)\s*\{[\s\S]*?deleteMessage\(row\)/);
  assert.match(js, /You can only delete messages you sent/);
  assert.match(js, /async function deleteMessage\(row\)[\s\S]*?SPIKEPremiumDialog\.confirm/);
});

test('gesture feedback is directional, centered, accessible to reduced-motion users, and preserves vertical scrolling', () => {
  assert.match(css, /touch-action:pan-y/);
  assert.match(css, /msg-swipe-replying/);
  assert.match(css, /msg-swipe-deleting/);
  assert.match(css, /align-items:center; justify-content:center/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
