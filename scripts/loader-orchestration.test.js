import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('shared loader core exposes one idempotent lifecycle controller', () => {
  const core = read('../js/spike-loader-core.js');
  assert.match(core, /SPIKE Loader Orchestrator v3/);
  assert.match(core, /version: 3/);
  for (const method of ['begin', 'register', 'show', 'hide', 'fail', 'update', 'dispose']) assert.match(core, new RegExp(`\\b${method}\\b`));
  assert.match(core, /registrations\.get\(element\)/);
  assert.match(core, /controllers\.add\(api\)/);
});


test('feed loader is registered before feed boot and watchdog releases a stalled full-screen overlay', () => {
  const feed = read('../feed.html');
  const coreAt = feed.indexOf('src="js/spike-loader-core.js"');
  const loaderAt = feed.indexOf('src="js/spike-feed-loader.js"');
  const bootAt = feed.indexOf('src="js/spike-feed-supabase.js');
  assert.ok(coreAt >= 0 && loaderAt > coreAt && bootAt > loaderAt,
    'loader core and controller must execute before feed boot');
  assert.match(feed, /spike-feed-startup-error/);
  assert.match(feed, /did not signal completion within 27 seconds/);
  assert.match(feed, /window\.setTimeout\(\(\)=>\{/);
  assert.match(feed, /\},\s*27000\);/);
  assert.match(feed, /loader\.classList\.add\('is-hidden'\)/);
  assert.match(feed, /failedAssets/);
  const controller = read('../js/spike-feed-loader.js');
  assert.match(controller, /SPIKE_FAIL_FEED_LOADER/);
  assert.match(controller, /controller\.fail\(message/);
});

test('launch loader is a dedicated pre-index session check with recovery-safe routing', () => {
  const html = read('../launch.html');
  const js = read('../js/spike-session-launch.js');
  assert.match(html, /launchStage/);
  assert.match(html, /launch-symbol-ring/);
  assert.match(js, /getSession\(\)/);
  assert.match(js, /recovery_password\.html/);
  assert.match(js, /mfa\.html\?next=feed\.html/);
  assert.match(js, /feed\.html/);
});

test('full-screen loaders are limited to intentional first-load contexts', () => {
  const feed = read('../feed.html');
  const profile = read('../profile.html');
  const publicProfile = read('../user-profile.html');
  const notifications = read('../notifications.html');
  assert.match(feed, /data-loader-context="feed"/);
  assert.match(profile, /data-loader-context="profile"/);
  assert.match(publicProfile, /data-loader-context="public-profile"/);
  assert.match(notifications, /data-loader-context="notifications"/);
  assert.match(read('../js/spike-profile-runtime.js'), /profileLoaderController\.hide\(\)/);
  assert.match(read('../js/spike-notifications.js'), /hidePageLoader\(\)/);
  assert.match(publicProfile, /SPIKE_VIEW_PROFILE_LOADER\?\.hide\(\)/);
});

test('shared loader design fits mobile viewports and respects reduced motion', () => {
  const css = read('../css/spike-premium-loader.css');
  assert.match(css, /@media\(max-width:380px\)/);
  assert.match(css, /@media\(max-height:560px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(css, /overflow:auto/);
  assert.match(css, /spikeSignalSpin/);
  assert.match(css, /spikeSignalTravel/);
});

test('operation loading text preserves nested control nodes and restores its accessible label', () => {
  const core = read('../js/spike-loader-core.js');
  assert.match(core, /const originalNodes = element \? Array\.from\(element\.childNodes\) : \[\]/);
  assert.match(core, /element\.replaceChildren\(document\.createTextNode\(String\(options\.loadingText\)\)\)/);
  assert.match(core, /element\.replaceChildren\(\.\.\.originalNodes\)/);
  assert.match(core, /originalAriaLabel === null/);
  assert.doesNotMatch(core, /element\.textContent = options\.loadingText/);
});

test('operation loading restores the exact nested DOM nodes after a failed task', async () => {
  const vm = await import('node:vm');
  const source = read('../js/spike-loader-core.js');
  const attributes = new Map([['aria-label', 'Publish post']]);
  const classes = new Set();
  const childIcon = { nodeName: 'svg', listener: true };
  const childLabel = { nodeName: '#text', textContent: 'Publish post' };
  const element = {
    childNodes: [childIcon, childLabel],
    classList: { add: value => classes.add(value), remove: value => classes.delete(value) },
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: key => attributes.has(key) ? attributes.get(key) : null,
    removeAttribute: key => attributes.delete(key),
    replaceChildren(...nodes) { this.childNodes = nodes; }
  };
  const window = {
    performance: { now: () => 100 },
    addEventListener() {},
    dispatchEvent() {},
    setTimeout,
    clearTimeout
  };
  const context = {
    window,
    document: { createTextNode: textContent => ({ nodeName: '#text', textContent }) },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    console
  };
  vm.runInNewContext(source, context);
  await assert.rejects(window.SpikeLoader.withOperation('publish', async () => {
    assert.equal(element.getAttribute('aria-label'), 'Publishing…');
    assert.equal(element.getAttribute('aria-busy'), 'true');
    assert.equal(element.childNodes[0].textContent, 'Publishing…');
    throw new Error('expected test failure');
  }, { element, loadingText: 'Publishing…' }), /expected test failure/);
  assert.deepEqual(element.childNodes, [childIcon, childLabel]);
  assert.equal(element.getAttribute('aria-label'), 'Publish post');
  assert.equal(element.getAttribute('aria-busy'), null);
  assert.equal(classes.has('spike-is-loading'), false);
  assert.equal(window.SpikeLoader.activeCount(), 0);
});
