import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const friends = await readFile(new URL('../friends.html', import.meta.url), 'utf8');
const followers = await readFile(new URL('../followers.html', import.meta.url), 'utf8');
const following = await readFile(new URL('../following.html', import.meta.url), 'utf8');
const mutuals = await readFile(new URL('../mutual-connections.html', import.meta.url), 'utf8');
const oldMutuals = await readFile(new URL('../mutuals.html', import.meta.url), 'utf8');
const controller = await readFile(new URL('../js/spike-social-connections.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../css/spike-connections-hub.css', import.meta.url), 'utf8');

test('Friends and follower lists share a consistent Connections hub without removing legacy pages', () => {
  assert.match(friends, /spike-connections-hub[\s\S]*?Friends[\s\S]*?followers\.html\?kind=followers[\s\S]*?followers\.html\?kind=following/);
  for (const kind of ['friends','followers','following','mutuals']) assert.match(followers, new RegExp(`data-social-kind-link="${kind}"`));
  assert.match(following, /params\.set\('kind', 'following'\)/);
  assert.match(mutuals, /params\.set\('kind','mutuals'\)/);
  assert.match(oldMutuals, /params\.set\('kind','mutuals'\)/);
  assert.match(oldMutuals, /location\.replace\('followers\.html\?'/);
  assert.match(css, /\.spike-connections-hub/);
});

test('Connections hub defaults to the signed-in member and hides invalid self-mutual navigation', () => {
  assert.match(controller, /let ownerId = params\.get\('uid'\) \|\| ''/);
  assert.match(controller, /ownerId = ownerId \|\| state\.me\.id/);
  assert.match(controller, /targetKind === 'friends' \? state\.ownerIsMe : targetKind !== 'mutuals' \|\| !state\.ownerIsMe/);
  assert.match(controller, /link\.classList\.toggle\('is-active', active\)/);
  assert.match(controller, /link\.setAttribute\('aria-current', 'page'\)/);
  assert.match(controller, /if \(kind === 'mutuals' && state\.ownerIsMe\)/);
  assert.match(controller, /Mutual connections are available when viewing another member’s profile/);
});
