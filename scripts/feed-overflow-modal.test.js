import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const actions = fs.readFileSync(path.join(root, 'js/spike-social-actions.js'), 'utf8');
const polish = fs.readFileSync(path.join(root, 'css/spike-feed-final-polish.css'), 'utf8');
const feed = fs.readFileSync(path.join(root, 'feed.html'), 'utf8');

test('post overflow actions are presented in a centered, dismissible modal without replacing action handlers', () => {
  for (const label of ['Edit post', 'Change audience', 'Copy link', 'Delete post', 'Save post', 'Hide post', 'Mute user', 'Block user', 'Report post']) assert.ok(actions.includes(label), `missing ${label}`);
  assert.match(actions, /spike-post-overflow-overlay/);
  assert.match(actions, /aria-modal','true'/);
  assert.match(actions, /event\.key==='Escape'/);
  assert.match(actions, /event\.target===overlay/);
  assert.match(actions, /db\(\)\.from\('posts'\)\.update/);
  assert.match(actions, /db\(\)\.from\('posts'\)\.delete/);
  assert.match(polish, /align-items:center/);
  assert.match(polish, /max-height:min\(82dvh,620px\)/);
});

test('feed spacing accounts for safe areas and leaves room above the bottom navigation', () => {
  assert.match(polish, /env\(safe-area-inset-top/);
  assert.match(polish, /env\(safe-area-inset-bottom/);
  assert.match(polish, /#posts\.posts\{display:grid!important;gap:16px/);
});

test('fifth bottom navigation item is labelled MeYou', () => {
  assert.match(feed, /data-spike-nav="profile"[^>]*>[\s\S]*?<small>MeYou<\/small>/);
  assert.match(feed, /replaceChildren\(document\.createTextNode\("MeYou"\)\)/);
  assert.doesNotMatch(feed, /MeYouYou/);
});
