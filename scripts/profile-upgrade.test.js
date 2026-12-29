import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Profile content is a single vertical structure with Posts, Media and About tabs', () => {
  const page = read('profile.html');
  assert.match(page, /data-tab="posts"/);
  assert.match(page, /data-tab="media"/);
  assert.match(page, /data-tab="about"/);
  assert.match(page, /id="profilePostsList"/);
  assert.match(page, /id="mediaPosts"/);
  assert.match(page, /id="aboutGrid"/);
  assert.doesNotMatch(page, /live presence is not yet configured/i);
  assert.doesNotMatch(page, /data-stat="add"/);
  assert.doesNotMatch(page, /id="friendCount"/);
});

test('Profile counts use exact post and follow-count sources instead of a capped friend-list length', () => {
  const runtime = read('js/spike-profile-runtime.js');
  assert.match(runtime, /select\('id',\s*\{count:'exact',head:true\}\)/);
  assert.match(runtime, /social\.getCounts\(db\(\),state\.user\.id\)/);
  assert.doesNotMatch(runtime, /listMutualFriends\(db\(\),\{limit:2000/);
  assert.match(runtime, /data-stat="followers"|kind==='followers'/);
});

test('Profile editor has one profile source of truth and protects unsaved edits', () => {
  const page = read('profile.html');
  const editor = read('js/spike-profile-editor.js');
  const runtime = read('js/spike-profile-runtime.js');
  assert.equal((page.match(/js\/spike-profile-editor\.js/g) || []).length, 1);
  assert.match(editor, /spike:profile-loaded/);
  assert.match(editor, /spike:profile-edit-open/);
  assert.match(editor, /Discard profile changes/);
  assert.match(editor, /spike:profile-updated/);
  assert.match(runtime, /spike:profile-updated/);
  assert.doesNotMatch(editor, /auth\.getUser\(/);
});

test('Profile upgrade stylesheet is loaded once as the final head stylesheet', () => {
  const page = read('profile.html');
  assert.equal((page.match(/spike-profile-upgrade\.css/g) || []).length, 1);
  assert.ok(page.indexOf('spike-profile-upgrade.css') < page.indexOf('</head>'));
  assert.match(read('css/spike-profile-upgrade.css'), /prefers-reduced-motion/);
  assert.match(read('css/spike-profile-upgrade.css'), /max-width:600px/);
});

