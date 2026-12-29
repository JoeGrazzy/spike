import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-room-features.js', import.meta.url), 'utf8');

test('Room cover images accept HTTPS or same-origin HTTP only and reject unsafe URL schemes', () => {
  assert.match(source, /function safeImageUrl\(raw\)/);
  assert.match(source, /url\.protocol==='https:'/);
  assert.match(source, /url\.protocol==='http:'&&url\.origin===location\.origin/);
  assert.match(source, /value\.length>2048/);
  assert.match(source, /!url\.username&&!url\.password/);
  assert.match(source, /if\(rawCover&&!coverUrl\)/);
});

test('Clearing a room cover image removes the previously applied inline background', () => {
  assert.match(source, /if\(cover\)\{hero\.style\.backgroundImage=/);
  assert.match(source, /else\{hero\.style\.removeProperty\('background-image'\)/);
});
