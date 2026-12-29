import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const friends = readFileSync(new URL('../js/spike-friends-controller.js', import.meta.url), 'utf8');

test('friend removal and blocking use SPIKE in-app confirmation dialogs', () => {
  assert.match(friends, /SPIKEPremiumDialog\.confirm\(\{ title: 'Remove this friend\?'/);
  assert.match(friends, /SPIKEPremiumDialog\.confirm\(\{ title: 'Block this member\?'/);
  assert.doesNotMatch(friends, /window\.confirm\s*\(/);
});

test('first-party application source contains no native alert, confirm or prompt calls', () => {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(?:js|html)$/.test(entry.name)) files.push(path);
    }
  }
  walk(new URL('../', import.meta.url).pathname);
  const nativeCall = /\bwindow\.(?:alert|confirm|prompt)\s*\(/;
  const matches = files.filter(file => nativeCall.test(readFileSync(file, 'utf8')));
  assert.deepEqual(matches, [], `native browser dialog calls found in: ${matches.join(', ')}`);
});


test('shared SPIKE feedback is centred, animated, accessible and queues one message at a time', () => {
  const dialog = readFileSync(new URL('../js/spike-dialog.js', import.meta.url), 'utf8');
  assert.match(dialog, /version:7/);
  assert.match(dialog, /inset:0!important;bottom:0!important;left:0!important;right:0!important;top:0!important;display:grid;place-items:center/);
  assert.match(dialog, /const queue=\[\]/);
  assert.match(dialog, /showNext\(\)/);
  assert.match(dialog, /role',type==='error'\?'alert':'status'/);
  assert.match(dialog, /spikeToastOut/);
  assert.match(dialog, /prefers-reduced-motion:reduce/);
  assert.match(dialog, /pointerenter/);
  assert.match(dialog, /requestedKind==='caution'\?'warning'/);
});

test('all pages that invoke shared dialogs load the single shared dialog engine', () => {
  const files = readdirSync(new URL('../', import.meta.url)).filter(name => name.endsWith('.html'));
  const root = new URL('../', import.meta.url);
  const missing = files.filter(name => {
    const html = readFileSync(new URL(name, root), 'utf8');
    return /(?:SPIKEPremiumDialog|spikeDialog|spikePremiumToast|spikeFeedbackPreview)/.test(html) && !html.includes('js/spike-dialog.js');
  });
  assert.deepEqual(missing, []);
});


test('every SPIKE HTML page loads the current shared feedback engine exactly once', () => {
  const files = readdirSync(new URL('../', import.meta.url)).filter(name => name.endsWith('.html'));
  const root = new URL('../', import.meta.url);
  const issues = files.flatMap(name => {
    const html = readFileSync(new URL(name, root), 'utf8');
    const count = (html.match(/js\/spike-dialog\.js\?v=20261229-feedback-v7/g) || []).length;
    return count === 1 ? [] : [`${name}: expected one v7 engine include, found ${count}`];
  });
  assert.deepEqual(issues, []);
});

test('legacy page-local profile and friends toast engines are removed', () => {
  for (const name of ['profile.html', 'friends.html']) {
    const html = readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /spike-premium-notices|spike-premium-notice-js/);
    assert.doesNotMatch(html, /<div[^>]+class=[\"']toast[\"'][^>]+id=[\"']toast[\"']/);
  }
});

test('global feedback stack overrides safe-area bottom offsets and stays centred', () => {
  const dialog = readFileSync(new URL('../js/spike-dialog.js', import.meta.url), 'utf8');
  assert.match(dialog, /\.spike-premium-stack\{position:fixed;inset:0!important;bottom:0!important;left:0!important;right:0!important;top:0!important;display:grid;place-items:center/);
  assert.match(dialog, /version:7/);
  assert.match(dialog, /__spikeVersion\',\{value:3\}/);
});

test('page-specific notification surfaces delegate to the shared centre engine', () => {
  const notifications = readFileSync(new URL('../js/spike-notifications.js', import.meta.url), 'utf8');
  const connections = readFileSync(new URL('../js/spike-social-connections.js', import.meta.url), 'utf8');
  const header = readFileSync(new URL('../js/spike-header-menu.js', import.meta.url), 'utf8');
  const profile = readFileSync(new URL('../user-profile.html', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../js/spike-dialog.js', import.meta.url), 'utf8');
  assert.match(notifications, /window\.spikePremiumToast\(message,type,3200\)/);
  assert.match(connections, /window\.spikePremiumToast\(message, type, 3500\)/);
  assert.match(header, /spikePremiumToast\?\.\(`Theme changed/);
  assert.match(profile, /window\.spikePremiumToast\(String\(msg\|\|''\),type,3500\)/);
  assert.match(runtime, /reportGlobal\(network\?/);
  assert.doesNotMatch(profile, /function toast\(msg\)\{const t=\$\('toast'\)/);
});


test('post, comment, like and room reaction outcomes use central SPIKE feedback', () => {
  const feed = readFileSync(new URL('../js/spike-feed-composer.js', import.meta.url), 'utf8');
  const social = readFileSync(new URL('../js/spike-social-actions.js', import.meta.url), 'utf8');
  const room = readFileSync(new URL('../js/spike-room-chat.js', import.meta.url), 'utf8');
  const messages = readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');
  assert.match(feed, /Your post has been published\.'\s*,\s*'success'/);
  assert.match(feed, /Could not publish this post\.'\s*,\s*'error'/);
  assert.match(social, /Comment posted successfully\.'\s*,\s*'success'/);
  assert.match(social, /Your reaction was removed\.'\s*,\s*'success'/);
  assert.match(social, /state\.saved\?'Post saved\.':'Post removed from saved items\.','success'/);
  assert.match(room, /Reaction \$\{reaction\} added\.`,'success'/);
  assert.match(messages, /window\.spikePremiumToast\(message, kind/);
});


test('uncaught errors and unhandled rejections are routed through the global centred engine', () => {
  const dialog = readFileSync(new URL('../js/spike-dialog.js', import.meta.url), 'utf8');
  const uiFix = readFileSync(new URL('../js/ui-fix.js', import.meta.url), 'utf8');
  assert.match(dialog, /__SPIKE_GLOBAL_FEEDBACK_GUARD__/);
  assert.match(dialog, /addEventListener\('error'/);
  assert.match(dialog, /addEventListener\('unhandledrejection'/);
  assert.match(dialog, /if\(event\.defaultPrevented\)return/);
  assert.doesNotMatch(uiFix, /spike-error-boundary|addEventListener\('error'/);
});


test('notification enum labels and icons are human-readable and shared by list and toast', () => {
  const formatter = readFileSync(new URL('../js/spike-display-formatters.js', import.meta.url), 'utf8');
  const notifications = readFileSync(new URL('../js/spike-notifications.js', import.meta.url), 'utf8');
  assert.match(formatter, /message:\s*'Message'/);
  assert.match(formatter, /follow_accepted:\s*'New follower'/);
  assert.match(formatter, /friend_request:\s*'Friend request'/);
  assert.match(notifications, /displayTitle\(row\)/);
  assert.match(notifications, /displayType\(row\)/);
  assert.match(notifications, /showNotificationToast\(incoming\)/);
  assert.doesNotMatch(notifications, /String\(row\.type\|\|'activity'\)\.replace/);
});
