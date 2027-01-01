import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => file.endsWith('.html') ? readSpikePage(file) : fs.readFileSync(path.join(root, file), 'utf8');

test('room feature actions use consistent semantic icons, with emoji reserved for gifting', () => {
  const html = read('room.html');
  const expected = {
    chat: 'fa-comments', people: 'fa-users', invites: 'fa-user-plus',
    info: 'fa-circle-info', share: 'fa-share-nodes', report: 'fa-flag',
    customize: 'fa-palette', settings: 'fa-gear', host: 'fa-shield-halved',
    end: 'fa-power-off', leave: 'fa-door-open'
  };
  for (const [action, icon] of Object.entries(expected)) {
    const button = html.match(new RegExp(`<button[^>]*data-room-feature="${action}"[\\s\\S]*?<\\/button>`));
    assert.ok(button, `room action ${action} exists`);
    assert.match(button[0], new RegExp(`class="[^"]*${icon}[^"]*"`), `${action} uses ${icon}`);
    assert.match(button[0], /aria-hidden="true"/, `${action} icon is decorative to assistive technology`);
  }
  const gift = html.match(/<button[^>]*data-room-feature="gifts"[\s\S]*?<\/button>/);
  assert.ok(gift && gift[0].includes('🎁'), 'gift keeps the expressive gift emoji');
});

test('contact picker close control uses a named accessible button and semantic xmark icon', () => {
  const html = read('messages.html');
  const close = html.match(/<button[^>]*id="closeContactPicker"[^>]*>[\s\S]*?<\/button>/);
  assert.ok(close, 'contact picker close button exists');
  assert.match(close[0], /aria-label="Close contact picker"/);
  assert.match(close[0], /fa-xmark/);
  assert.match(close[0], /aria-hidden="true"/);
});
