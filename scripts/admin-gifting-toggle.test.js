import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');

test('Admin gift sending control supports both pause and re-enable states', () => {
  assert.match(source, /let phase14GiftsEnabled = false/);
  assert.match(source, /phase14GiftsEnabled = data\.gifts_enabled === true/);
  assert.match(source, /toggle\.textContent=phase14GiftsEnabled\?'Pause gifting':'Enable gifting'/);
  assert.match(source, /const enabling=!phase14GiftsEnabled/);
  assert.match(source, /setPhase14Gifts\(enabling\)/);
  assert.match(source, /spike_admin_set_gifts_enabled',\{p_enabled:enabled\}/);
  assert.match(source, /if\(data!==enabled\)throw new Error\('The server did not confirm the requested gifting state\.'\)/);
  assert.match(source, /finally\{if\(button\)button\.disabled=false;\}/);
});

test('Re-enabling gift sending requires an explicit owner confirmation', () => {
  assert.match(source, /if\(enabling\)\{/);
  assert.match(source, /window\.spikeDialog\.confirm\('Enable gift sending for eligible SPIKE members\?/);
  assert.match(source, /if\(!confirmed\)return/);
  assert.match(html, /id="phase14DisableGifts"/);
});
