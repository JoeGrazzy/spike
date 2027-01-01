import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('backend notification event keys always receive the approved display labels and semantic icons', () => {
  const window = {};
  vm.runInNewContext(read('js/spike-display-formatters.js'), { window, Object, String });
  const formatter = window.SPIKE_DISPLAY;
  assert.equal(formatter.formatEventLabel('message'), 'Message');
  assert.equal(formatter.formatEventLabel('follow_accepted'), 'New follower');
  assert.equal(formatter.formatEventLabel('friend_request'), 'Friend request');
  assert.equal(formatter.formatEventIcon('message'), '💬');
  assert.equal(formatter.formatEventIcon('follow_accepted'), '👤+');
  assert.equal(formatter.formatEventIcon('friend_request'), '🤝');
  assert.equal(formatter.formatEventTitle('friend_request', 'friend_request'), 'Friend request');
});

test('feed reactions use Like/Liked, and the card action row keeps Share left and Save right', () => {
  const social = read('js/spike-social-actions.js');
  const css = read('css/spike-ui-consistency.css');
  assert.match(social, /s\.liked\?'♥ Liked ':'♡ Like '/);
  assert.match(social, /state\.liked\?'♥ Liked ':'♡ Like '/);
  assert.doesNotMatch(social, /Unlike/);
  assert.match(social, /left\.append\(like,comment,share\);right\.append\(save\)/);
  assert.match(css, /spike-social-actions-primary/);
});

test('the primary dock uses the same five semantic destinations across app surfaces', () => {
  for (const file of ['feed.html','notifications.html','rooms.html','messages.html','friends.html','room.html']) {
    const html = read(file);
    for (const label of ['Home','Discover','Rooms','Messages','MeYou']) assert.ok(html.includes(label), `${file} is missing ${label}`);
  }
  const notifications = read('notifications.html');
  assert.match(notifications, /repeat\(5,minmax\(0,1fr\)\)/);
});

test('composer keeps one audience trigger and one described sheet, with no automatic textarea focus', () => {
  const view = read('js/spike-feed-composer-view.js');
  const controller = read('js/spike-feed-composer.js');
  assert.match(view, /data-native-select/);
  assert.match(view, /data-spike-surface-skip/);
  assert.match(view, /h3','','Post audience'/);
  assert.doesNotMatch(view, /spike-audience-drag-handle/);
  assert.match(view, /Anyone on Spike/);
  assert.match(view, /People who follow you/);
  assert.match(view, /Only visible to you/);
  assert.doesNotMatch(view, /autoFocus|autofocus/);
  assert.doesNotMatch(controller, /body\.focus\(|body\.autofocus/);
  assert.match(view, /Add media/);
  assert.match(view, /Add location/);
});

test('shared audience mapping exposes all supported backend values with human labels and icons', () => {
  const window = {};
  vm.runInNewContext(read('js/spike-display-formatters.js'), { window, Object, String });
  const audiences = window.SPIKE_DISPLAY.audiences;
  assert.deepEqual(JSON.parse(JSON.stringify(audiences.public)), {icon:'🌐',label:'Public',description:'Anyone on Spike'});
  assert.deepEqual(JSON.parse(JSON.stringify(audiences.followers)), {icon:'👥',label:'Followers',description:'People who follow you'});
  assert.deepEqual(JSON.parse(JSON.stringify(audiences.private)), {icon:'🔒',label:'Only me',description:'Only visible to you'});
  assert.equal(audiences.only_me.label, 'Only me');
});

test('notification filter counts and compact header retain safe-area and shared display formatting', () => {
  const notifications = read('js/spike-notifications.js');
  const html = read('notifications.html');
  const css = read('css/spike-notifications-header-fix.css');
  const mobileCss = read('css/spike-notifications-mobile-refactor.css');
  assert.match(notifications, /const counts=\{all:rows\.length,unread:unreadCount/);
  assert.match(notifications, /category\(row\)==='important'/);
  assert.match(html, /spike-notifications-header-fix\.css/);
  assert.match(html, /spike-notifications-mobile-refactor\.css/);
  assert.match(css, /safe-area-inset-top/);
  assert.match(mobileCss, /grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);
  assert.match(notifications, /formatEventLabel/);
  assert.match(notifications, /formatEventIcon/);
});

test('composer hidden audience state select is excluded from both global select enhancers', () => {
  const view = read('js/spike-feed-composer-view.js');
  const selectEnhancer = read('js/spike-select-experience.js');
  const surfaceEnhancer = read('js/spike-surface-controls.js');
  assert.match(view, /data-native-select/);
  assert.match(view, /data-spike-surface-skip/);
  assert.match(selectEnhancer, /:not\(\[data-native-select\]\)/);
  assert.match(surfaceEnhancer, /data-spike-surface-skip/);
});

test('Muted and Blocked account manager has separate tabs, live account actions, and safe unblock confirmation', () => {
  const profile = read('profile.html');
  const runtime = read('js/spike-profile-runtime.js');
  const actions = read('js/spike-social-actions.js');
  const feed = read('js/spike-feed-supabase.js');
  assert.match(profile, /Muted &amp; blocked accounts/);
  assert.match(profile, /id="manageMutedBlocked"/);
  assert.match(profile, /data-safety-tab="muted"/);
  assert.match(profile, /data-safety-tab="blocked"/);
  assert.match(runtime, /from\('spike_muted_users'\)/);
  assert.match(runtime, /from\('blocks'\)/);
  assert.match(runtime, /Unmute/);
  assert.match(runtime, /Unblock/);
  assert.match(runtime, /Unblocking will not automatically follow them/);
  assert.match(runtime, /Unblock account/);
  assert.match(runtime, /migrateLocalMutes/);
  assert.match(actions, /from\('spike_muted_users'\)\.insert/);
  assert.match(feed, /from\('spike_muted_users'\)/);

  const settings = read('settings.html');
  const settingsRuntime = read('js/spike-settings-restrictions.js');
  assert.match(settings, /data-settings-panel="privacy"[\s\S]*id="spikeSettingsRestrictions"/);
  assert.match(settings, /id="spikeMutedTab"[\s\S]*id="spikeBlockedTab"/);
  assert.match(settings, /css\/spike-settings-restrictions\.css/);
  assert.match(settings, /js\/spike-settings-restrictions\.js/);
  assert.match(settingsRuntime, /from\('spike_muted_users'\)/);
  assert.match(settingsRuntime, /from\('blocks'\)/);
  assert.match(settingsRuntime, /Unmute/);
  assert.match(settingsRuntime, /Unblock/);
  assert.match(settingsRuntime, /SPIKEPremiumDialog\.confirm/);
  assert.match(settingsRuntime, /spikeRestrictionsSearch/);
});

test('Settings command center loads its responsive accessible visual layer and explains sync scope', () => {
  const settings = read('settings.html');
  const css = read('css/spike-settings-command-center.css');
  const runtime = read('js/spike-settings-controller.js');
  assert.match(settings, /css\/spike-settings-command-center\.css/);
  assert.match(settings, /settings-welcome/);
  assert.match(settings, /settings-category-grid/);
  assert.match(settings, /settings-search-results/);
  assert.match(css, /body\[data-spike-page="settings"\]/);
  assert.match(css, /@media \(max-width:640px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  assert.match(css, /:focus-visible/);
  assert.match(settings, /Alert choices sync to your SPIKE account; push delivery is enabled separately on each device\./);
  assert.match(runtime, /Account privacy and notification choices sync to SPIKE; appearance, sound and Feed preferences stay on this device\./);
});
