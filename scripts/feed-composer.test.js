import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const coreSource = read('js/spike-feed-composer-core.js');
const controller = read('js/spike-feed-composer.js');
const media = read('js/spike-feed-composer-media.js');
const view = read('js/spike-feed-composer-view.js');
const publisher = read('js/spike-post-publisher.js');
const feed = read('js/spike-feed-supabase.js');
const html = read('feed.html');
const css = read('css/spike-feed-composer.css');

function loadCore() {
  const window = {};
  vm.runInNewContext(coreSource, { window, Blob, Set, Object, String, Array, Error });
  return window.SPIKE_COMPOSER_CORE;
}

test('composer core validates audience, content, attachment count, MIME and file size', () => {
  const core = loadCore();
  assert.equal(core.validateDraft({ body: ' Hello ', files: [], visibility: 'public' }).body, 'Hello');
  assert.throws(() => core.validateDraft({ body: '', files: [], visibility: 'public' }), /Add a message/);
  assert.throws(() => core.validateDraft({ body: 'x', files: [], visibility: 'friends' }), /valid post audience/);
  assert.throws(() => core.validateDraft({ body: 'x', files: Array(9).fill(new Blob(['x'], { type: 'image/png' })), visibility: 'public' }), /up to 8/);
  assert.throws(() => core.validateDraft({ body: 'x', files: [new Blob(['x'], { type: 'application/pdf' })], visibility: 'public' }), /not a supported/);
  assert.throws(() => core.validateDraft({ body: 'x', files: [new Blob([new Uint8Array(6 * 1024 * 1024 + 1)], { type: 'image/png' })], visibility: 'public' }), /larger than the current 6 MB/);
});

test('composer is separated into core, media, view and lifecycle modules loaded before feed boot', () => {
  for (const file of ['spike-feed-composer-core.js', 'spike-feed-composer-media.js', 'spike-feed-composer-view.js', 'spike-feed-composer.js']) assert.ok(html.includes(`js/${file}`), `${file} is not loaded`);
  assert.ok(html.indexOf('spike-feed-composer-core.js') < html.indexOf('spike-feed-supabase.js'));
  assert.match(controller, /SPIKE_COMPOSER_VIEW\.create/);
  assert.match(controller, /SPIKE_COMPOSER_MEDIA\.createMediaManager/);
  assert.match(controller, /SPIKE_COMPOSER_CORE\.validateDraft/);
  assert.match(media, /URL\.createObjectURL/);
  assert.match(media, /URL\.revokeObjectURL/);
  assert.match(view, /spike-composer-picker-panel/);
});

test('composer has one audience selector and one publish action, with no duplicate legacy composer runtime', () => {
  assert.equal((view.match(/spikeComposerAudience/g) || []).length, 1);
  assert.equal((view.match(/spike-composer-publish/g) || []).length, 1);
  assert.doesNotMatch(feed, /spikeNativeComposer|spikeNativePostBody|spikeNativePostFiles/);
  assert.match(controller, /if \(publishing\) return/);
  assert.match(controller, /window\.SPIKE_POSTS\.publishPost/);
});

test('publisher remains the single Supabase post and private media persistence owner', () => {
  assert.match(publisher, /from\('posts'\)\.insert/);
  assert.match(publisher, /storage\.from\(BUCKET\)/);
  assert.match(publisher, /storage\.upload\(path, file/);
  assert.match(publisher, /async function uploadMediaObject/);
  assert.match(publisher, /from\('post_media'\)\.insert/);
  assert.match(publisher, /Best-effort rollback/);
  assert.equal((publisher.match(/async function publishPost/g) || []).length, 1);
});

test('composer styles define responsive media, keyboard focus, reduced motion and centred picker', () => {
  for (const selector of ['.spike-composer-media-grid', '.spike-composer-picker', ':focus-visible', '@media(max-width:560px)', 'prefers-reduced-motion']) assert.ok(css.includes(selector), `missing ${selector}`);
  assert.match(css, /place-items:center/);
  assert.match(css, /\.spike-composer-form\[hidden\]/);
});

test('composer snapshots location intent and permits successful cleanup while publish lock is active', () => {
  assert.match(controller, /const shareLocation = location\.checked/);
  assert.match(controller, /shareLocation, location: coordinates/);
  assert.match(controller, /publishing && !discard/);
  assert.match(controller, /closeForm\(\{ discard: true \}\)/);
  assert.match(controller, /\[publish, close, opener, body, addMedia, location, audience, audienceButton, fileInput\]/);
});


test('audience selection is one accessible sheet with friendly labels and no mobile resize handle', () => {
  assert.match(view, /spike-audience-sheet/);
  assert.match(view, /Anyone on Spike/);
  assert.match(view, /People who follow you/);
  assert.match(view, /Only visible to you/);
  assert.match(controller, /audienceButton\.addEventListener\('click',openAudience\)/);
  assert.match(css, /resize:none/);
  assert.match(css, /\.spike-audience-sheet\{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px/);
  assert.match(css, /\.spike-audience-panel\{position:relative;z-index:1;width:min\(100%,384px\)/);
  assert.doesNotMatch(css, /\.spike-audience-sheet\{[^}]*align-items:end/);
  assert.doesNotMatch(css, /\.spike-audience-panel\{[^}]*border-radius:25px 25px 0 0/);
  assert.doesNotMatch(view, /spike-audience-drag-handle/);
});

test('composer avatar comes only from the active project profile and never stale Auth metadata', () => {
  assert.match(view, /function create\(user, profile = null\)/);
  assert.match(view, /paintAvatar\(profile\?\.avatar_path\)/);
  assert.doesNotMatch(view, /user_metadata\?\.avatar_url|user_metadata\?\.picture/);
  assert.match(controller, /function mount\(user, profile = null\)/);
  assert.match(feed, /from\('profiles'\)\.select\('id,username,display_name,avatar_path'\)/);
  assert.match(feed, /mount\(user,ownProfile\)/);
  assert.match(view, /spike:profile-media-updated/);
});
