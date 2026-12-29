import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const js = fs.readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../css/spike-dm-message-meta-flow-fix.css', import.meta.url), 'utf8');
const baseCss = fs.readFileSync(new URL('../css/spike-messages.css', import.meta.url), 'utf8');
const polishCss = fs.readFileSync(new URL('../css/spike-dm-message-polish.css', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../message.html', import.meta.url), 'utf8');

test('message timestamps render inside a normal-flow metadata footer', () => {
  assert.match(js, /meta\.className\s*=\s*'msg-bubble-meta'/);
  assert.match(js, /meta\.append\(stamp\)/);
  assert.match(js, /bubble\.append\(meta\)/);
});

test('Seen receipt is placed in the same footer without absolute positioning', () => {
  assert.match(js, /last\.querySelector\('\.msg-bubble-meta'\)/);
  assert.match(js, /meta\.prepend\(seen\)/);
  assert.doesNotMatch(css, /\.msg-bubble-meta[^{}]*\{[^}]*position\s*:\s*absolute/i);
  assert.match(css, /\.msg-bubble-meta\s*\{[^}]*position\s*:\s*static/s);
  assert.doesNotMatch(baseCss, /\.bubble(?:\.mine)?\s+(?:time|\.msg-seen)\s*\{[^}]*position\s*:\s*absolute/i);
  assert.doesNotMatch(baseCss + polishCss, /\.bubble(?:\.mine)?\s+(?:time|\.msg-seen)\s*\{[^}]*\b(?:left|right|top|bottom)\s*:/i);
  assert.match(css, /\.msg-bubble-meta time,[\s\S]*?\.msg-bubble-meta \.msg-seen\s*\{[^}]*position\s*:\s*static/s);
});

test('the metadata fix stylesheet loads after existing DM styles', () => {
  const base = html.indexOf('css/spike-messages.css');
  const polish = html.indexOf('css/spike-dm-message-polish.css');
  const fix = html.indexOf('css/spike-dm-message-meta-flow-fix.css');
  assert.ok(base >= 0 && polish > base && fix > polish);
});
