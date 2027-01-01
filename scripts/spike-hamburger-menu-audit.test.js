import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readSpikePage('feed.html');
const menu = readFileSync(new URL('../js/spike-header-menu.js', import.meta.url), 'utf8');
const search = readFileSync(new URL('../js/spike-universal-search.js', import.meta.url), 'utf8');
test('hamburger menu removes duplicate search and broken safety/close-friends entries', () => {
  assert.doesNotMatch(html, /id="menuAskSpike"|id="menuSafety"|id="menuAudience"/);
  assert.match(html, /id="feedHeaderSearch"/);
  const drawer = html.slice(html.indexOf('id="menuOverlay"'), html.indexOf('id="spikePremiumOverlay"'));
  assert.doesNotMatch(drawer, /Close Friends|Safety Center|Search SPIKE/);
  assert.match(search, /feedHeaderSearch/);
  assert.match(html, /id=\"spikeAiSearchOverlay\"/);
  assert.doesNotMatch(menu, /menuAskSpike|menuSafety|menuAudience/);
});
test('hamburger menu retains only verified routes/actions and loads signed-in identity', () => {
  for (const id of ['menuProfileHero','menuFriends','menuWallet','menuSaved','menuSettings','menuPolicy','menuTheme','menuHelpCenter','menuSignOut']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(menu, /auth\.getUser\(\)/);
  assert.match(menu, /from\('profiles'\)/);
  assert.match(menu, /SPIKE_IDENTITY/);
  assert.match(menu, /logoutConfirmOverlay/);
});
test('drawer action icons use monochrome line icon markup rather than colored emoji', () => {
  const drawer = html.slice(html.indexOf('id="menuOverlay"'), html.indexOf('id="spikePremiumOverlay"'));
  assert.doesNotMatch(drawer, /[🔖⚙️🛡️📜🎨🫶📖👥]/u);
  assert.match(drawer, /fa-solid fa-user-group/);
  assert.match(drawer, /fa-solid fa-wallet/);
  assert.match(drawer, /fa-regular fa-bookmark/);
});
