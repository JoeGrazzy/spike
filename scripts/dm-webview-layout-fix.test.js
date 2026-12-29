import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('.');
const css = fs.readFileSync(path.join(root, 'css/spike-messages.css'), 'utf8');
const dmCss = fs.readFileSync(path.join(root, 'css/spike-dm-message-polish.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/spike-messages.js'), 'utf8');
test('Messages inbox constrains WebView width and keeps conversation rows inside the gutter', () => {
  assert.match(css, /body\[data-spike-page="messages"\][\s\S]*?overflow-x:hidden/);
  assert.match(css, /\.msg-app:not\(\.msg-thread-app\) \.msg-main \{ padding-inline:16px/);
  assert.match(css, /\.msg-app:not\(\.msg-thread-app\) \.msg-item \{[\s\S]*?display:flex[\s\S]*?overflow:hidden/);
  assert.match(css, /\.msg-item-body \{ flex:1 1 0%/);
});
test('DM bubbles stay within safe horizontal bounds and the list clears the composer', () => {
  assert.match(dmCss, /\.msg-thread-app \.msg-thread-main[\s\S]*?padding:12px 16px calc\(28px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(dmCss, /\.msg-thread-app \.bubble \{[\s\S]*?max-width:80%[\s\S]*?overflow-wrap:anywhere/);
  assert.match(dmCss, /\.msg-thread-app \.msg-composer textarea[\s\S]*?min-height:40px[\s\S]*?max-height:120px/);
});
test('1-on-1 chats hide repeated sender labels and connected status pill', () => {
  assert.match(js, /!mine && currentConversationIsGroup && showSender/);
  assert.match(js, /renderMessageRow\(row, people\[row\.sender_id\], null, replyInfo, currentConversationIsGroup\)/);
  assert.match(js, /node\.hidden = true;[\s\S]*?node\.dataset\.state = 'connected'/);
});
test('DM composer autosizes and latest messages remain visible after load and send', () => {
  assert.match(js, /const resizeComposer = \(\) =>/);
  assert.match(js, /else if \(!older && !notificationTargetMessageId\) scroll\.scrollTo\(\{ top: scroll\.scrollHeight, behavior: 'auto' \}\)/);
  assert.match(js, /scrollTo\(\{ top: \$\('scroll'\)\.scrollHeight, behavior: 'smooth' \}\)/);
});


test('DM bubbles are content-sized, use a non-clipping row wrapper and keep the footer in flow', () => {
  const finalCss = fs.readFileSync(path.join(root, 'css/spike-dm-message-meta-flow-fix.css'), 'utf8');
  assert.match(js, /text\.className = 'msg-body'/);
  assert.match(js, /function renderMessageRow[\s\S]*?wrapper\.append\(renderBubble/);
  assert.match(finalCss, /\.msg-message-row\.is-mine \{ justify-content:flex-end/);
  assert.match(finalCss, /\.msg-message-row\.is-theirs \{ justify-content:flex-start/);
  assert.match(finalCss, /height:auto !important/);
  assert.match(finalCss, /max-height:none !important/);
  assert.match(finalCss, /overflow:visible !important/);
  assert.match(js, /meta\.className = 'msg-bubble-meta'[\s\S]*?bubble\.append\(meta\)/);
});

test('Android long-press clears selection and disables native selection/context menus on the custom action modal', () => {
  const finalCss = fs.readFileSync(path.join(root, 'css/spike-dm-message-meta-flow-fix.css'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'message.html'), 'utf8');
  assert.match(js, /window\.getSelection\?\.\(\)\?\.removeAllRanges\(\)/);
  assert.match(js, /bubble\.addEventListener\('contextmenu', event => event\.preventDefault\(\)\)/);
  assert.match(js, /messageMenuShade\.addEventListener\('contextmenu', event => event\.preventDefault\(\)\)/);
  assert.match(finalCss, /#messageMenuShade[\s\S]*?-webkit-user-select:none/);
  assert.match(finalCss, /justify-content:center !important/);
  assert.match(html, /id="messageMenuShade"/);
  assert.match(html, /fa-solid fa-reply[\s\S]*?fa-regular fa-copy[\s\S]*?fa-solid fa-share-nodes[\s\S]*?fa-regular fa-heart[\s\S]*?fa-solid fa-flag[\s\S]*?fa-regular fa-trash-can/);
});
