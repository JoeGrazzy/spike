import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('shared loader exposes operation lifecycle for page, button and background work', () => {
  const source = read('../js/spike-loader-core.js');
  assert.match(source, /async function withOperation\(name, task, options = \{\}\)/);
  assert.match(source, /spike:loading:start/);
  assert.match(source, /spike:loading:end/);
  assert.match(source, /version: 3, begin, register, withOperation/);
});

test('For You feed uses separate freshness, engagement and discussion signals with chronological fallback', () => {
  const source = read('../js/spike-feed-supabase.js');
  assert.match(source, /const freshness=/);
  assert.match(source, /const engagement=/);
  assert.match(source, /const discussion=/);
  assert.match(source, /Using chronological order/);
});

test('creator composer restores and autosaves text drafts per signed-in user', () => {
  const source = read('../js/spike-feed-composer.js');
  assert.match(source, /spike-composer-draft-v1:/);
  assert.match(source, /localStorage\.setItem\(savedDraftKey/);
  assert.match(source, /localStorage\.getItem\(savedDraftKey\)/);
  assert.match(source, /localStorage\.removeItem\(savedDraftKey\)/);
});

test('notifications are grouped into accessible Today, Yesterday and Earlier sections', () => {
  const source = read('../js/spike-notifications.js');
  const html = read('../notifications.html');
  const css = read('../css/spike-notifications-smart.css');
  assert.match(source, /spike-notification-group/);
  assert.match(source, /\['Today','Yesterday','Earlier'\]/);
  assert.match(html, /spike-notifications-smart\.css/);
  assert.match(css, /\.spike-notification-group-title/);
});


test('profile identity experience keeps its dedicated identity, presence, privacy and content surfaces', () => {
  const html = read('../profile.html');
  for (const id of ['spidCard','profileStats','profilePresenceText','profilePrivacyText','postsPanel','mediaPanel','aboutPanel']) assert.match(html, new RegExp(`id=\"${id}\"`));
  assert.match(html, /spike-profile-rebuild-v1/);
});
