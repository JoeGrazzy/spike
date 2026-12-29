import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../messages.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/spike-messages-overflow-fix.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');

test('Messages page loads the final WebView overflow containment layer once', () => {
  assert.equal((html.match(/spike-messages-overflow-fix\.css/g) || []).length, 1);
  assert.match(css, /\.msg-app[\s\S]*?max-width:\s*100%/);
  assert.match(css, /\.msg-main[\s\S]*?overflow-x:\s*hidden/);
  assert.match(css, /\.msg-search,[\s\S]*?\.msg-filters[\s\S]*?min-width:\s*0/);
});

test('Conversation rows constrain the avatar, text and right metadata independently', () => {
  assert.match(css, /\.msg-item\s*\{[^}]*display:\s*flex/);
  assert.match(css, /\.msg-item-body\s*\{[^}]*min-width:\s*0/);
  assert.match(css, /\.msg-item-meta\s*\{[^}]*flex:\s*0 0 auto/);
  assert.match(js, /titleLine\.append\(name\)/);
  assert.match(js, /meta\.append\(status\)/);
  assert.match(js, /time\.className = 'msg-item-time'/);
});
