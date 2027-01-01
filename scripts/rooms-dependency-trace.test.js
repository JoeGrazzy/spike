import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../rooms.html', import.meta.url), 'utf8');
const controller = readFileSync(new URL('../js/spike-rooms-controller.js', import.meta.url), 'utf8');
const bootstrap = readFileSync(new URL('../js/spike-platform-bootstrap.js', import.meta.url), 'utf8');
const guard = readFileSync(new URL('../js/spike-supabase-guard.js', import.meta.url), 'utf8');
const trace = readFileSync(new URL('../SPIKE_ROOMS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md', import.meta.url), 'utf8');

function position(source, value) {
  const index = source.indexOf(value);
  assert.notEqual(index, -1, `${value} must be present`);
  return index;
}

test('Rooms loads the SDK and shared platform bootstrap before its single page controller', () => {
  assert.ok(position(html, 'js/supabase.min.js') < position(html, 'js/spike-platform-bootstrap.js'));
  assert.ok(position(html, 'js/spike-platform-bootstrap.js') < position(html, 'js/spike-rooms-controller.js'));
  assert.equal((html.match(/js\/spike-rooms-controller\.js/g) || []).length, 1);
  assert.match(controller, /window\.__SPIKE_ROOMS_CONTROLLER__/);
});

test('Rooms keeps its protected-page Supabase guard in the page', () => {
  assert.ok(position(html, 'js/spike-rooms-controller.js') < position(html, 'js/spike-supabase-guard.js'));
  assert.match(guard, /'rooms\.html'/);
  assert.match(controller, /window\.SPIKE_PLATFORM\?\.getClient\?\.\(\)/);
  assert.match(controller, /window\.SPIKE_PLATFORM\.getSession\(\)/);
});

test('Rooms startup watchdog is bounded and offers an explicit reload rather than a blind retry', () => {
  assert.match(html, /setTimeout\(\(\)=>\{/);
  assert.match(html, /},8000\)/);
  assert.match(html, /\['ready','failed'\]\.includes\(window\.__SPIKE_ROOMS_BOOT_STATE__\)/);
  assert.match(html, /btn\.addEventListener\('click',\(\)=>location\.reload\(\)\)/);
  assert.match(controller, /__SPIKE_ROOMS_BOOT_STATE__='ready'/);
  assert.match(controller, /__SPIKE_ROOMS_BOOT_STATE__='failed'/);
});

test('Rooms treats profile and following enrichment as non-fatal optional dependencies', () => {
  assert.match(controller, /if\(!result\.error\)\(result\.data\|\|\[\]\)\.forEach/);
  assert.match(controller, /if\(!following\.error\)state\.following=/);
  assert.match(trace, /Optional enhancement/);
});

test('Room creation validates scheduled time and blocks duplicate submission without automatic retry', () => {
  assert.match(controller, /scheduledAt<=new Date\(\)/);
  assert.match(controller, /button\.disabled=true/);
  assert.match(controller, /\.from\('rooms'\)\.insert\(payload\)/);
  assert.match(controller, /location\.assign\(roomUrl\(data\.id\)\)/);
  assert.match(trace, /Never add automatic retry around this insert/);
});

const roomHtml = readFileSync(new URL('../room.html', import.meta.url), 'utf8');
const roomBootstrap = readFileSync(new URL('../js/spike-room-bootstrap.js', import.meta.url), 'utf8');
const roomChat = readFileSync(new URL('../js/spike-room-chat.js', import.meta.url), 'utf8');
const roomFeatures = readFileSync(new URL('../js/spike-room-features.js', import.meta.url), 'utf8');

test('Opened room installs chat and feature event consumers before the room-ready provider', () => {
  const chat = position(roomHtml, 'js/spike-room-chat.js');
  const features = position(roomHtml, 'js/spike-room-features.js');
  const bootstrap = position(roomHtml, 'js/spike-room-bootstrap.js');
  assert.ok(chat < bootstrap && features < bootstrap);
  assert.match(roomChat, /addEventListener\('spike:room-ready'/);
  assert.match(roomFeatures, /addEventListener\('spike:room-ready'/);
  assert.match(roomBootstrap, /dispatchEvent\(new CustomEvent\('spike:room-ready'/);
});

test('Room bootstrap verifies session and membership before publishing the shared context', () => {
  const session = position(roomBootstrap, 'window.SPIKE_PLATFORM.getSession()');
  const roomLookup = position(roomBootstrap, "client.from('rooms').select(");
  const memberLookup = position(roomBootstrap, "client.from('room_members').select(");
  const publish = position(roomBootstrap, "new CustomEvent('spike:room-ready'");
  assert.ok(session < roomLookup && roomLookup < memberLookup && memberLookup < publish);
  assert.match(roomBootstrap, /row\.visibility!=='public'/);
  assert.match(roomBootstrap, /spike_room_accept_invite/);
});

test('Room feature controls are derived from verified owner and host identity', () => {
  assert.match(roomFeatures, /state\.owner=state\.room\.owner_id===state\.user\.id/);
  assert.match(roomFeatures, /state\.host=state\.room\.active_host_id===state\.user\.id\|\|state\.owner/);
  assert.match(roomFeatures, /data-room-feature=end/);
  assert.match(roomFeatures, /spike_room_update_appearance/);
  assert.match(trace, /backend RPC\/RLS authorization remains authoritative/);
});
